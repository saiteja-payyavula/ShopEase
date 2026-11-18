import { randomUUID } from "node:crypto";
import type { OrderStatus, Prisma } from "../../generated/prisma/client";
import { prisma } from "../prisma";
import { ORDER_STATUS_LABELS } from "../orders-client";
import { productInclude } from "./catalog";
import { ApiError } from "./http";

const orderInclude = {
  items: { orderBy: { createdAt: "asc" } },
  payments: {
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      method: true,
      status: true,
      amount: true,
      currency: true,
      paidAt: true,
      createdAt: true,
    },
  },
  notifications: {
    where: { type: "ORDER_UPDATE" },
    orderBy: { createdAt: "asc" },
    select: { title: true, createdAt: true },
  },
} satisfies Prisma.OrderInclude;

type OrderWithDetails = Prisma.OrderGetPayload<{
  include: typeof orderInclude;
}>;

function serializeOrder(order: OrderWithDetails) {
  const statusHistory = order.notifications.flatMap((notification) => {
    const title = notification.title.trim().toLowerCase();
    const status = Object.entries(ORDER_STATUS_LABELS).find(
      ([, label]) =>
        title === label.toLowerCase() ||
        title === `order ${label}`.toLowerCase(),
    )?.[0];
    return status
      ? [{ status, changedAt: notification.createdAt }]
      : [];
  });

  return {
    id: order.id,
    reference: order.reference,
    status: order.status,
    customer: {
      name: order.customerName,
      email: order.customerEmail,
      phone: order.customerPhone,
    },
    shippingAddress: {
      addressLine1: order.addressLine1,
      addressLine2: order.addressLine2,
      city: order.city,
      state: order.state,
      postalCode: order.postalCode,
      country: order.country,
    },
    shippingMethod: order.shippingMethod,
    currency: order.currency.trim(),
    summary: {
      subtotal: order.subtotal.toNumber(),
      discount: order.discount.toNumber(),
      discountedSubtotal: order.discountedSubtotal.toNumber(),
      shipping: order.shipping.toNumber(),
      total: order.total.toNumber(),
    },
    items: order.items.map((item) => ({
      id: item.id,
      productId: item.productId,
      name: item.productName,
      brand: item.brand,
      image: item.imageUrl,
      imageAlt: item.imageAlt,
      quantity: item.quantity,
      selectedColor: item.selectedColor,
      selectedVariant: item.selectedVariant,
      unitPrice: item.unitPrice.toNumber(),
      originalUnitPrice: item.originalUnitPrice?.toNumber() ?? null,
    })),
    payments: order.payments.map((payment) => ({
      id: payment.id,
      method: payment.method,
      status: payment.status,
      amount: payment.amount.toNumber(),
      currency: payment.currency.trim(),
      paidAt: payment.paidAt,
      createdAt: payment.createdAt,
    })),
    statusHistory,
    placedAt: order.placedAt,
    estimatedDelivery: order.estimatedDelivery,
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
  };
}

function addBusinessDays(date: Date, days: number) {
  const result = new Date(date);
  while (days > 0) {
    result.setUTCDate(result.getUTCDate() + 1);
    if (result.getUTCDay() !== 0 && result.getUTCDay() !== 6) {
      days -= 1;
    }
  }
  result.setUTCHours(18, 0, 0, 0);
  return result;
}

export async function createOrder(
  user: { id: string; email: string; name: string },
  input: {
    addressId?: string;
    address?: {
      addressLine1: string;
      addressLine2?: string;
      city: string;
      state: string;
      postalCode: string;
      country: string;
    };
    contactPhone: string;
    shippingMethod: "STANDARD" | "EXPRESS";
    paymentMethod: "COD" | "UPI" | "CARD";
  },
) {
  return prisma.$transaction(async (transaction) => {
    const cart = await transaction.cart.findUnique({
      where: { userId: user.id },
      include: {
        items: {
          where: { savedForLater: false },
          include: { product: { include: productInclude } },
        },
      },
    });
    if (!cart || cart.items.length === 0) {
      throw new ApiError("Your cart has no items to order.", 400, "EMPTY_CART");
    }

    let deliveryAddress:
      | {
          addressLine1: string;
          addressLine2: string | null;
          city: string;
          state: string;
          postalCode: string;
          country: string;
        }
      | undefined;
    let addressId: string | undefined;
    if (input.addressId) {
      const savedAddress = await transaction.address.findFirst({
        where: { id: input.addressId, userId: user.id },
      });
      if (!savedAddress) {
        throw new ApiError(
          "Saved address was not found.",
          404,
          "ADDRESS_NOT_FOUND",
        );
      }
      deliveryAddress = savedAddress;
      addressId = savedAddress.id;
    } else if (input.address) {
      deliveryAddress = {
        ...input.address,
        addressLine2: input.address.addressLine2 || null,
      };
    }
    if (!deliveryAddress) {
      throw new ApiError("A delivery address is required.", 400, "INVALID_ADDRESS");
    }

    const productQuantities = new Map<string, number>();
    let subtotalCents = 0;
    let discountedSubtotalCents = 0;
    let discountCents = 0;
    for (const item of cart.items) {
      if (!item.product.isActive) {
        throw new ApiError(
          "A cart product is no longer available.",
          409,
          "PRODUCT_UNAVAILABLE",
        );
      }
      const quantity = (productQuantities.get(item.productId) ?? 0) + item.quantity;
      productQuantities.set(item.productId, quantity);
      const priceCents = Math.round(item.product.price.toNumber() * 100);
      const originalPriceCents = Math.round(
        (item.product.originalPrice ?? item.product.price).toNumber() * 100,
      );
      subtotalCents += originalPriceCents * item.quantity;
      discountedSubtotalCents += priceCents * item.quantity;
      discountCents += Math.max(0, originalPriceCents - priceCents) * item.quantity;
    }

    const shippingCents =
      input.shippingMethod === "EXPRESS"
        ? 14_900
        : discountedSubtotalCents >= 99_900
          ? 0
          : 7_900;
    const totalCents = discountedSubtotalCents + shippingCents;
    if (totalCents > 999_999_999_999) {
      throw new ApiError("Order total exceeds the supported limit.", 400, "INVALID_TOTAL");
    }

    for (const [productId, quantity] of productQuantities) {
      const result = await transaction.product.updateMany({
        where: { id: productId, isActive: true, stock: { gte: quantity } },
        data: { stock: { decrement: quantity } },
      });
      if (result.count !== 1) {
        throw new ApiError(
          "A product no longer has enough stock.",
          409,
          "INSUFFICIENT_STOCK",
        );
      }
    }

    const placedAt = new Date();
    const reference = `SE-${randomUUID().replaceAll("-", "").toUpperCase()}`;
    const paymentStatus = input.paymentMethod === "COD" ? "COD_DUE" : "PENDING";
    const order = await transaction.order.create({
      data: {
        reference,
        userId: user.id,
        addressId,
        customerName: user.name,
        customerEmail: user.email,
        customerPhone: input.contactPhone,
        addressLine1: deliveryAddress.addressLine1,
        addressLine2: deliveryAddress.addressLine2,
        city: deliveryAddress.city,
        state: deliveryAddress.state,
        postalCode: deliveryAddress.postalCode,
        country: deliveryAddress.country,
        shippingMethod: input.shippingMethod,
        status: "ORDER_PLACED",
        subtotal: (subtotalCents / 100).toFixed(2),
        discount: (discountCents / 100).toFixed(2),
        discountedSubtotal: (discountedSubtotalCents / 100).toFixed(2),
        shipping: (shippingCents / 100).toFixed(2),
        total: (totalCents / 100).toFixed(2),
        currency: "INR",
        placedAt,
        estimatedDelivery: addBusinessDays(
          placedAt,
          input.shippingMethod === "EXPRESS" ? 2 : 5,
        ),
        items: {
          create: cart.items.map((item) => ({
            productId: item.product.id,
            productName: item.product.name,
            brand: item.product.brand,
            imageUrl: item.product.images[0]?.url ?? "",
            imageAlt: item.product.images[0]?.altText ?? item.product.name,
            quantity: item.quantity,
            selectedColor: item.selectedColor,
            selectedVariant: item.selectedVariant,
            unitPrice: item.product.price,
            originalUnitPrice: item.product.originalPrice,
          })),
        },
        payments: {
          create: {
            method: input.paymentMethod,
            status: paymentStatus,
            amount: (totalCents / 100).toFixed(2),
            currency: "INR",
          },
        },
        notifications: {
          create: {
            userId: user.id,
            type: "ORDER_UPDATE",
            title: "Order placed",
            message: `Order #${reference} has been placed.`,
          },
        },
      },
      include: orderInclude,
    });

    await transaction.cartItem.deleteMany({
      where: {
        cartId: cart.id,
        id: { in: cart.items.map((item) => item.id) },
      },
    });
    return serializeOrder(order);
  });
}

export async function listUserOrders(
  userId: string,
  page: number,
  pageSize: number,
) {
  const where = { userId };
  const [orders, total] = await prisma.$transaction([
    prisma.order.findMany({
      where,
      include: orderInclude,
      orderBy: { placedAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.order.count({ where }),
  ]);
  return {
    items: orders.map(serializeOrder),
    pagination: { page, pageSize, total, totalPages: Math.ceil(total / pageSize) },
  };
}

export async function getUserOrder(userId: string, reference: string) {
  const order = await prisma.order.findFirst({
    where: { userId, reference },
    include: orderInclude,
  });
  if (!order) {
    throw new ApiError("Order was not found.", 404, "NOT_FOUND");
  }
  return serializeOrder(order);
}

export async function getAdminOrder(reference: string) {
  const order = await prisma.order.findUnique({
    where: { reference },
    include: orderInclude,
  });
  if (!order) {
    throw new ApiError("Order was not found.", 404, "NOT_FOUND");
  }
  return serializeOrder(order);
}

export async function listAdminOrders(query: {
  page: number;
  pageSize: number;
  status?: OrderStatus;
  q?: string;
}) {
  const where: Prisma.OrderWhereInput = {
    ...(query.status ? { status: query.status } : {}),
    ...(query.q
      ? {
          OR: [
            { reference: { contains: query.q, mode: "insensitive" } },
            { customerName: { contains: query.q, mode: "insensitive" } },
            { customerEmail: { contains: query.q, mode: "insensitive" } },
          ],
        }
      : {}),
  };
  const [orders, total] = await prisma.$transaction([
    prisma.order.findMany({
      where,
      include: orderInclude,
      orderBy: { placedAt: "desc" },
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize,
    }),
    prisma.order.count({ where }),
  ]);
  return {
    items: orders.map(serializeOrder),
    pagination: { page: query.page, pageSize: query.pageSize, total, totalPages: Math.ceil(total / query.pageSize) },
  };
}

export async function listAdminCustomerOrders(
  userId: string,
  page: number,
  pageSize: number,
) {
  const where = { userId };
  const [orders, total] = await prisma.$transaction([
    prisma.order.findMany({
      where,
      include: orderInclude,
      orderBy: { placedAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.order.count({ where }),
  ]);
  return {
    items: orders.map(serializeOrder),
    pagination: { page, pageSize, total, totalPages: Math.ceil(total / pageSize) },
  };
}

const allowedOrderTransitions: Record<OrderStatus, OrderStatus[]> = {
  ORDER_PLACED: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PROCESSING", "CANCELLED"],
  PROCESSING: ["SHIPPED"],
  SHIPPED: ["OUT_FOR_DELIVERY"],
  OUT_FOR_DELIVERY: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
};

export async function updateOrderStatus(reference: string, status: OrderStatus) {
  return prisma.$transaction(async (transaction) => {
    const order = await transaction.order.findUnique({
      where: { reference },
      include: { items: true },
    });
    if (!order) {
      throw new ApiError("Order was not found.", 404, "NOT_FOUND");
    }
    if (order.status === status) {
      const unchanged = await transaction.order.findUniqueOrThrow({
        where: { id: order.id },
        include: orderInclude,
      });
      return serializeOrder(unchanged);
    }
    if (!allowedOrderTransitions[order.status].includes(status)) {
      throw new ApiError(
        `Order cannot transition from ${ORDER_STATUS_LABELS[order.status]} to ${ORDER_STATUS_LABELS[status]}.`,
        409,
        "INVALID_ORDER_TRANSITION",
      );
    }

    if (status === "CANCELLED") {
      const quantities = new Map<string, number>();
      for (const item of order.items) {
        if (item.productId) {
          quantities.set(
            item.productId,
            (quantities.get(item.productId) ?? 0) + item.quantity,
          );
        }
      }
      for (const [productId, quantity] of quantities) {
        await transaction.product.updateMany({
          where: { id: productId },
          data: { stock: { increment: quantity } },
        });
      }
    }

    const updated = await transaction.order.update({
      where: { id: order.id },
      data: {
        status,
        notifications: {
          create: {
            userId: order.userId,
            type: "ORDER_UPDATE",
            title: `Order ${ORDER_STATUS_LABELS[status]}`,
            message: `Order #${reference} is now ${ORDER_STATUS_LABELS[status].toLowerCase()}.`,
          },
        },
      },
      include: orderInclude,
    });
    return serializeOrder(updated);
  });
}
