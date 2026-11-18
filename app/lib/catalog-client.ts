import type { ListingProduct } from "../components/products/product-data";

export type CatalogProduct = {
  id: string;
  slug: string;
  name: string;
  brand: string;
  description: string | null;
  price: number;
  originalPrice: number | null;
  currency: string;
  rating: number;
  reviewCount: number;
  popularity: number;
  collection: string | null;
  badge: string | null;
  features: string[];
  stock: number;
  inStock: boolean;
  category: {
    id: string;
    name: string;
    slug: string;
    parent: { id: string; name: string; slug: string } | null;
  };
  images: {
    url: string;
    altText: string;
    sortOrder: number;
    isPrimary: boolean;
  }[];
  reviews?: {
    id: string;
    rating: number;
    title: string;
    body: string;
    reviewerName: string;
  }[];
};

export type CatalogCategory = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  productCount: number;
  children: {
    id: string;
    name: string;
    slug: string;
    description: string | null;
    productCount: number;
  }[];
};

export type ProductListResponse = {
  items: CatalogProduct[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
};

function isProductDepartment(value: string): value is ListingProduct["department"] {
  switch (value) {
    case "electronics":
    case "fashion-apparel":
    case "home-living":
    case "beauty-personal-care":
    case "sports-outdoors":
      return true;
    default:
      return false;
  }
}

type ApiEnvelope<T> = {
  data?: T;
  error?: { message?: string };
};

export async function fetchApiData<T>(
  path: string,
  signal?: AbortSignal,
): Promise<T> {
  const response = await fetch(path, {
    headers: { Accept: "application/json" },
    cache: "no-store",
    signal,
  });

  let payload: ApiEnvelope<T>;
  try {
    payload = (await response.json()) as ApiEnvelope<T>;
  } catch {
    throw new Error("The catalog service returned an invalid response.");
  }

  if (!response.ok) {
    throw new Error(payload.error?.message ?? "The catalog request failed.");
  }
  if (payload.data === undefined) {
    throw new Error("The catalog service returned an incomplete response.");
  }
  return payload.data;
}

export function toListingProduct(product: CatalogProduct): ListingProduct {
  const image =
    product.images.find((item) => item.isPrimary) ?? product.images[0];
  const department = product.category.parent?.slug ?? product.category.slug;

  if (!image) {
    throw new Error(`Product "${product.slug}" has no catalog image.`);
  }
  if (!isProductDepartment(department)) {
    throw new Error(`Product "${product.slug}" has an unsupported department.`);
  }

  return {
    id: product.slug,
    name: product.name,
    brand: product.brand,
    image: image.url,
    imageAlt: image.altText,
    price: product.price,
    originalPrice: product.originalPrice ?? undefined,
    rating: product.rating,
    reviewCount: product.reviewCount,
    popularity: product.popularity,
    department,
    collection: product.collection ?? undefined,
    category: product.category.name,
    categorySlug: product.category.slug,
    badge: product.badge ?? undefined,
    inStock: product.inStock,
    stock: product.stock,
    features: product.features,
  };
}

let categoriesCache: CatalogCategory[] | null = null;
let categoriesRequest: Promise<CatalogCategory[]> | null = null;

export function getCatalogCategories(forceRefresh = false) {
  if (forceRefresh) {
    categoriesCache = null;
    categoriesRequest = null;
  }
  if (categoriesCache) {
    return Promise.resolve(categoriesCache);
  }
  if (!categoriesRequest) {
    categoriesRequest = fetchApiData<CatalogCategory[]>("/api/categories")
      .then((categories) => {
        categoriesCache = categories;
        return categories;
      })
      .catch((error: unknown) => {
        categoriesRequest = null;
        throw error;
      });
  }
  return categoriesRequest;
}
