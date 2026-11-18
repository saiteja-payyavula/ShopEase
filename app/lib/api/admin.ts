import type { Prisma } from "../../generated/prisma/client";
import { ADMIN_LOW_STOCK_THRESHOLD } from "../admin-client";
import { prisma } from "../prisma";
import { productInclude, serializeProduct } from "./catalog";
import { ApiError } from "./http";
import type {
  adminCustomerQuerySchema,
  adminProductQuerySchema,
  adminProductCreateSchema,
  adminProductUpdateSchema,
} from "./schemas";
import type { z } from "zod";

type CreateProductInput = z.output<typeof adminProductCreateSchema>;
type UpdateProductInput = z.output<typeof adminProductUpdateSchema>;
type ProductQuery = z.output<typeof adminProductQuerySchema>;
type CustomerQuery = z.output<typeof adminCustomerQuerySchema>;

export async function listAdminProducts(query: ProductQuery) {
  const where: Prisma.ProductWhereInput = {
    isActive: true,
    ...(query.lowStockOnly
      ? { stock: { lte: ADMIN_LOW_STOCK_THRESHOLD } }
      : {}),
    ...(query.q
      ? {
          OR: [
            { name: { contains: query.q, mode: "insensitive" } },
            { brand: { contains: query.q, mode: "insensitive" } },
            { slug: { contains: query.q, mode: "insensitive" } },
            {
              category: {
                is: {
                  name: { contains: query.q, mode: "insensitive" },
                  isActive: true,
                },
              },
            },
            {
              category: {
                is: {
                  parent: {
                    is: {
                      name: { contains: query.q, mode: "insensitive" },
                      isActive: true,
                    },
                  },
                },
              },
            },
          ],
        }
      : {}),
  };
  const [products, total] = await prisma.$transaction([
    prisma.product.findMany({
      where,
      include: productInclude,
      orderBy: { createdAt: "desc" },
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

function getIndiaDateKey(value: Date) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
  }).format(value);
}

export async function getAdminOverview() {
  const todayKey = getIndiaDateKey(new Date());
  const startDate = new Date(`${todayKey}T00:00:00+05:30`);
  startDate.setUTCDate(startDate.getUTCDate() - 6);

  const [
    revenue,
    orderCount,
    customerCount,
    productCount,
    lowStockCount,
    recentOrders,
    dailySalesRows,
  ] = await Promise.all([
    prisma.order.aggregate({
      where: { status: { not: "CANCELLED" } },
      _sum: { total: true },
    }),
    prisma.order.count(),
    prisma.user.count({ where: { role: "CUSTOMER" } }),
    prisma.product.count({ where: { isActive: true } }),
    prisma.product.count({
      where: {
        isActive: true,
        stock: { lte: ADMIN_LOW_STOCK_THRESHOLD },
      },
    }),
    prisma.order.findMany({
      orderBy: { placedAt: "desc" },
      take: 6,
      select: {
        reference: true,
        customerName: true,
        customerEmail: true,
        status: true,
        placedAt: true,
        total: true,
      },
    }),
    prisma.$queryRaw<{ day: string; revenue: number }[]>`
      SELECT
        TO_CHAR(DATE_TRUNC('day', "placedAt" AT TIME ZONE 'Asia/Kolkata'), 'YYYY-MM-DD') AS "day",
        COALESCE(SUM("total") FILTER (WHERE "status" <> 'CANCELLED'), 0)::float8 AS "revenue"
      FROM "Order"
      WHERE "placedAt" >= ${startDate}
      GROUP BY 1
      ORDER BY 1
    `,
  ]);
  const salesByDay = new Map(
    dailySalesRows.map((row) => [row.day, row.revenue]),
  );
  const sales = Array.from({ length: 7 }, (_, index) => {
    const day = new Date(startDate);
    day.setUTCDate(day.getUTCDate() + index);
    const date = getIndiaDateKey(day);
    return { date, revenue: salesByDay.get(date) ?? 0 };
  });

  return {
    metrics: {
      revenue: revenue._sum.total?.toNumber() ?? 0,
      orders: orderCount,
      customers: customerCount,
      products: productCount,
      lowStockProducts: lowStockCount,
    },
    sales,
    recentOrders: recentOrders.map((order) => ({
      ...order,
      total: order.total.toNumber(),
    })),
  };
}

export async function listAdminCustomers(query: CustomerQuery) {
  const where: Prisma.UserWhereInput = {
    role: "CUSTOMER",
    ...(query.q
      ? {
          OR: [
            { name: { contains: query.q, mode: "insensitive" } },
            { email: { contains: query.q, mode: "insensitive" } },
            { phone: { contains: query.q, mode: "insensitive" } },
          ],
        }
      : {}),
  };
  const [customers, total] = await prisma.$transaction([
    prisma.user.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize,
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        createdAt: true,
      },
    }),
    prisma.user.count({ where }),
  ]);
  const customerIds = customers.map((customer) => customer.id);
  const [orderCounts, orderSpend] = customerIds.length
    ? await Promise.all([
        prisma.order.groupBy({
          by: ["userId"],
          where: { userId: { in: customerIds } },
          _count: { _all: true },
          _max: { placedAt: true },
        }),
        prisma.order.groupBy({
          by: ["userId"],
          where: {
            userId: { in: customerIds },
            status: { not: "CANCELLED" },
          },
          _sum: { total: true },
        }),
      ])
    : [[], []];
  const orderCountByUser = new Map(
    orderCounts.flatMap((row) =>
      row.userId
        ? [
            [
              row.userId,
              {
                orders: row._count._all,
                latestOrderAt: row._max.placedAt,
              },
            ] as const,
          ]
        : [],
    ),
  );
  const spendByUser = new Map(
    orderSpend.flatMap((row) =>
      row.userId
        ? [[row.userId, row._sum.total?.toNumber() ?? 0] as const]
        : [],
    ),
  );

  return {
    items: customers.map((customer) => {
      const orderStats = orderCountByUser.get(customer.id);
      return {
        ...customer,
        orders: orderStats?.orders ?? 0,
        spend: spendByUser.get(customer.id) ?? 0,
        latestOrderAt: orderStats?.latestOrderAt ?? null,
      };
    }),
    pagination: {
      page: query.page,
      pageSize: query.pageSize,
      total,
      totalPages: Math.ceil(total / query.pageSize),
    },
  };
}

export async function getAdminCustomer(userId: string) {
  const customer = await prisma.user.findFirst({
    where: { id: userId, role: "CUSTOMER" },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      createdAt: true,
    },
  });
  if (!customer) {
    throw new ApiError("Customer was not found.", 404, "NOT_FOUND");
  }
  return customer;
}

async function findActiveCategory(categorySlug: string) {
  const category = await prisma.category.findFirst({
    where: { slug: categorySlug, isActive: true },
    select: { id: true },
  });
  if (!category) {
    throw new ApiError("Category was not found.", 404, "CATEGORY_NOT_FOUND");
  }
  return category;
}

export async function createAdminProduct(input: CreateProductInput) {
  const category = await findActiveCategory(input.categorySlug);
  const product = await prisma.product.create({
    data: {
      slug: input.slug,
      name: input.name,
      brand: input.brand,
      description: input.description,
      price: input.price,
      originalPrice: input.originalPrice,
      stock: input.stock,
      collection: input.collection,
      badge: input.badge,
      features: input.features,
      categoryId: category.id,
      images: {
        create: {
          url: input.imageUrl,
          altText: input.imageAlt,
          isPrimary: true,
        },
      },
    },
    include: productInclude,
  });
  return serializeProduct(product);
}

export async function getAdminProduct(id: string) {
  const product = await prisma.product.findUnique({
    where: { id },
    include: productInclude,
  });
  if (!product) {
    throw new ApiError("Product was not found.", 404, "NOT_FOUND");
  }
  return serializeProduct(product);
}

export async function updateAdminProduct(
  id: string,
  input: UpdateProductInput,
) {
  return prisma.$transaction(async (transaction) => {
    const existing = await transaction.product.findUnique({
      where: { id },
      include: { images: { where: { isPrimary: true }, take: 1 } },
    });
    if (!existing) {
      throw new ApiError("Product was not found.", 404, "NOT_FOUND");
    }

    const category = input.categorySlug
      ? await transaction.category.findFirst({
          where: { slug: input.categorySlug, isActive: true },
          select: { id: true },
        })
      : null;
    if (input.categorySlug && !category) {
      throw new ApiError("Category was not found.", 404, "CATEGORY_NOT_FOUND");
    }

    const nextPrice = input.price ?? existing.price.toNumber();
    const nextOriginalPrice =
      input.originalPrice === undefined
        ? existing.originalPrice?.toNumber()
        : input.originalPrice ?? undefined;
    if (nextOriginalPrice !== undefined && nextOriginalPrice < nextPrice) {
      throw new ApiError(
        "Original price must be greater than or equal to price.",
        400,
        "VALIDATION_ERROR",
      );
    }

    const updateData: Prisma.ProductUncheckedUpdateInput = {};
    if (input.slug !== undefined) updateData.slug = input.slug;
    if (input.name !== undefined) updateData.name = input.name;
    if (input.brand !== undefined) updateData.brand = input.brand;
    if (input.description !== undefined) updateData.description = input.description;
    if (input.price !== undefined) updateData.price = input.price;
    if (input.originalPrice !== undefined) {
      updateData.originalPrice = input.originalPrice;
    }
    if (input.stock !== undefined) updateData.stock = input.stock;
    if (input.collection !== undefined) updateData.collection = input.collection;
    if (input.badge !== undefined) updateData.badge = input.badge;
    if (input.features !== undefined) updateData.features = input.features;
    if (category) updateData.categoryId = category.id;
    await transaction.product.update({
      where: { id },
      data: updateData,
    });

    if (input.imageUrl || input.imageAlt) {
      const currentImage = existing.images[0];
      if (currentImage) {
        await transaction.productImage.update({
          where: { id: currentImage.id },
          data: {
            ...(input.imageUrl ? { url: input.imageUrl } : {}),
            ...(input.imageAlt ? { altText: input.imageAlt } : {}),
          },
        });
      } else if (input.imageUrl) {
        await transaction.productImage.create({
          data: {
            productId: id,
            url: input.imageUrl,
            altText: input.imageAlt ?? existing.name,
            isPrimary: true,
          },
        });
      }
    }

    const updated = await transaction.product.findUniqueOrThrow({
      where: { id },
      include: productInclude,
    });
    return serializeProduct(updated);
  });
}

export async function deleteAdminProduct(id: string) {
  const result = await prisma.product.updateMany({
    where: { id, isActive: true },
    data: { isActive: false },
  });
  if (result.count === 0) {
    throw new ApiError("Product was not found.", 404, "NOT_FOUND");
  }
  return getAdminProduct(id);
}

export async function updateInventory(id: string, stock: number) {
  const result = await prisma.product.updateMany({
    where: { id },
    data: { stock },
  });
  if (result.count === 0) {
    throw new ApiError("Product was not found.", 404, "NOT_FOUND");
  }
  return getAdminProduct(id);
}

