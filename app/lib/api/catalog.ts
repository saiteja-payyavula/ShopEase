import type { Prisma } from "../../generated/prisma/client";
import { prisma } from "../prisma";
import { ApiError } from "./http";

export const productInclude = {
  category: { include: { parent: true } },
  images: {
    orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }],
  },
} satisfies Prisma.ProductInclude;

type CatalogProduct = Prisma.ProductGetPayload<{
  include: typeof productInclude;
}>;

const productDetailInclude = {
  ...productInclude,
  reviews: {
    where: { isPublished: true },
    orderBy: { createdAt: "desc" },
    take: 20,
    select: {
      id: true,
      rating: true,
      title: true,
      body: true,
      createdAt: true,
      user: { select: { name: true } },
    },
  },
} satisfies Prisma.ProductInclude;

export function serializeProduct(product: CatalogProduct) {
  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    brand: product.brand,
    description: product.description,
    price: product.price.toNumber(),
    originalPrice: product.originalPrice?.toNumber() ?? null,
    currency: product.currency.trim(),
    rating: product.rating.toNumber(),
    reviewCount: product.reviewCount,
    popularity: product.popularity,
    collection: product.collection,
    badge: product.badge,
    features: product.features,
    stock: product.stock,
    inStock: product.stock > 0,
    category: {
      id: product.category.id,
      name: product.category.name,
      slug: product.category.slug,
      parent: product.category.parent
        ? {
            id: product.category.parent.id,
            name: product.category.parent.name,
            slug: product.category.parent.slug,
          }
        : null,
    },
    images: product.images.map((image) => ({
      url: image.url,
      altText: image.altText,
      sortOrder: image.sortOrder,
      isPrimary: image.isPrimary,
    })),
    createdAt: product.createdAt,
    updatedAt: product.updatedAt,
  };
}

export async function listProducts(query: {
  q?: string;
  category?: string;
  brand?: string;
  features?: string;
  collection?: string;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  onSale?: boolean;
  inStock?: boolean;
  sort: "newest" | "price_asc" | "price_desc" | "popular" | "rating";
  page: number;
  pageSize: number;
}) {
  const where: Prisma.ProductWhereInput = { isActive: true };

  if (query.q) {
    where.OR = [
      { name: { contains: query.q, mode: "insensitive" } },
      { brand: { contains: query.q, mode: "insensitive" } },
      { description: { contains: query.q, mode: "insensitive" } },
    ];
  }
  if (query.category) {
    const categorySlugs = query.category
      .split(",")
      .map((slug) => slug.trim())
      .filter(Boolean);
    const categories = await prisma.category.findMany({
      where: {
        isActive: true,
        OR: [
          { slug: { in: categorySlugs } },
          {
            parent: {
              is: { slug: { in: categorySlugs }, isActive: true },
            },
          },
        ],
      },
      select: { id: true },
    });
    where.categoryId = { in: categories.map((category) => category.id) };
  }
  if (query.brand) {
    where.brand = { contains: query.brand, mode: "insensitive" };
  }
  if (query.collection) {
    where.collection = query.collection;
  }
  if (query.features) {
    const features = query.features
      .split(",")
      .map((feature) => feature.trim())
      .filter(Boolean);
    if (features.length > 0) {
      where.features = { hasEvery: features };
    }
  }
  if (query.minPrice !== undefined || query.maxPrice !== undefined) {
    where.price = {
      ...(query.minPrice === undefined ? {} : { gte: query.minPrice }),
      ...(query.maxPrice === undefined ? {} : { lte: query.maxPrice }),
    };
  }
  if (query.inStock !== undefined) {
    where.stock = query.inStock ? { gt: 0 } : { equals: 0 };
  }
  if (query.minRating !== undefined) {
    where.rating = { gte: query.minRating };
  }
  if (query.onSale) {
    where.originalPrice = { not: null };
  }

  const orderByOptions = {
    newest: [{ createdAt: "desc" }],
    price_asc: [{ price: "asc" }],
    price_desc: [{ price: "desc" }],
    popular: [{ popularity: "desc" }, { createdAt: "desc" }],
    rating: [{ rating: "desc" }, { reviewCount: "desc" }],
  } satisfies Record<
    typeof query.sort,
    Prisma.ProductOrderByWithRelationInput[]
  >;
  const orderBy = orderByOptions[query.sort];
  const [products, total] = await prisma.$transaction([
    prisma.product.findMany({
      where,
      include: productInclude,
      orderBy,
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize,
    }),
    prisma.product.count({ where }),
  ]);

  return {
    items: products.map(serializeProduct),
    pagination: {
      page: query.page,
      pageSize: query.pageSize,
      total,
      totalPages: Math.ceil(total / query.pageSize),
    },
  };
}

export async function getProductBySlug(slug: string) {
  const product = await prisma.product.findFirst({
    where: { slug, isActive: true },
    include: productDetailInclude,
  });
  if (!product) {
    throw new ApiError("Product was not found.", 404, "NOT_FOUND");
  }

  return {
    ...serializeProduct(product),
    reviews: product.reviews.map(({ user, ...review }) => ({
      ...review,
      reviewerName: user.name,
    })),
  };
}

export async function listCategories() {
  const categories = await prisma.category.findMany({
    where: { isActive: true, parentId: null },
    orderBy: { sortOrder: "asc" },
    include: {
      children: {
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
        include: {
          _count: { select: { products: { where: { isActive: true } } } },
        },
      },
      _count: { select: { products: { where: { isActive: true } } } },
    },
  });
  return categories.map((category) => ({
    id: category.id,
    name: category.name,
    slug: category.slug,
    description: category.description,
    productCount: category._count.products,
    children: category.children.map((child) => ({
      id: child.id,
      name: child.name,
      slug: child.slug,
      description: child.description,
      productCount: child._count.products,
    })),
  }));
}
