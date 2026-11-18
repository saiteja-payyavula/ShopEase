import type { Prisma } from "../../generated/prisma/client";
import { prisma } from "../prisma";
import { productInclude, serializeProduct } from "./catalog";
import { ApiError } from "./http";

const cartInclude = {
  items: {
    orderBy: { createdAt: "asc" },
    include: { product: { include: productInclude } },
  },
} satisfies Prisma.CartInclude;

type CartWithItems = Prisma.CartGetPayload<{ include: typeof cartInclude }>;

function serializeCart(cart: CartWithItems) {
  return {
    id: cart.id,
    updatedAt: cart.updatedAt,
    items: cart.items.map((item) => ({
      id: item.id,
      productSlug: item.product.slug,
      quantity: item.quantity,
      selectedColor: item.selectedColor,
      selectedVariant: item.selectedVariant,
      unitPrice: item.product.price.toNumber(),
      originalUnitPrice: item.product.originalPrice?.toNumber() ?? null,
      savedForLater: item.savedForLater,
      product: serializeProduct(item.product),
    })),
  };
}

async function findOrCreateCart(
  client: Pick<typeof prisma, "cart">,
  userId: string,
) {
  return client.cart.upsert({
    where: { userId },
    create: { userId },
    update: {},
  });
}

export async function getCart(userId: string) {
  const cart = await findOrCreateCart(prisma, userId);
  const completeCart = await prisma.cart.findUniqueOrThrow({
    where: { id: cart.id },
    include: cartInclude,
  });
  return serializeCart(completeCart);
}

export async function addCartItem(
  userId: string,
  input: {
    productSlug: string;
    quantity: number;
    selectedColor?: string;
    selectedVariant: string;
  },
) {
  return prisma.$transaction(async (transaction) => {
    const product = await transaction.product.findFirst({
      where: { slug: input.productSlug, isActive: true },
      select: {
        id: true,
        slug: true,
        price: true,
        originalPrice: true,
        stock: true,
      },
    });
    if (!product) {
      throw new ApiError("Product was not found.", 404, "NOT_FOUND");
    }

    const cart = await findOrCreateCart(transaction, userId);
    const lineKey = JSON.stringify([
      product.id,
      input.selectedColor ?? "",
      input.selectedVariant,
    ]);
    const existing = await transaction.cartItem.findUnique({
      where: { cartId_lineKey: { cartId: cart.id, lineKey } },
      select: { id: true, quantity: true },
    });
    const nextQuantity = (existing?.quantity ?? 0) + input.quantity;
    if (product.stock === 0 || nextQuantity > product.stock || nextQuantity > 99) {
      throw new ApiError(
        "Requested quantity is not available.",
        409,
        "INSUFFICIENT_STOCK",
      );
    }

    if (existing) {
      await transaction.cartItem.update({
        where: { id: existing.id },
        data: {
          quantity: nextQuantity,
          unitPrice: product.price,
          originalUnitPrice: product.originalPrice,
          savedForLater: false,
        },
      });
    } else {
      await transaction.cartItem.create({
        data: {
          cartId: cart.id,
          productId: product.id,
          lineKey,
          quantity: input.quantity,
          selectedColor: input.selectedColor,
          selectedVariant: input.selectedVariant,
          unitPrice: product.price,
          originalUnitPrice: product.originalPrice,
        },
      });
    }

    const completeCart = await transaction.cart.findUniqueOrThrow({
      where: { id: cart.id },
      include: cartInclude,
    });
    return serializeCart(completeCart);
  });
}

export async function updateCartItem(
  userId: string,
  itemId: string,
  update: { quantity?: number; savedForLater?: boolean },
) {
  const cart = await findOrCreateCart(prisma, userId);
  const item = await prisma.cartItem.findFirst({
    where: { id: itemId, cartId: cart.id },
    select: { id: true, product: { select: { stock: true } } },
  });
  if (!item) {
    throw new ApiError("Cart item was not found.", 404, "NOT_FOUND");
  }
  if (update.quantity !== undefined && update.quantity > item.product.stock) {
    throw new ApiError(
      "Requested quantity is not available.",
      409,
      "INSUFFICIENT_STOCK",
    );
  }

  await prisma.cartItem.update({
    where: { id: item.id },
    data: {
      ...(update.quantity === undefined ? {} : { quantity: update.quantity }),
      ...(update.savedForLater === undefined
        ? {}
        : { savedForLater: update.savedForLater }),
    },
  });
  return getCart(userId);
}

export async function removeCartItem(userId: string, itemId: string) {
  const cart = await findOrCreateCart(prisma, userId);
  const result = await prisma.cartItem.deleteMany({
    where: { id: itemId, cartId: cart.id },
  });
  if (result.count === 0) {
    throw new ApiError("Cart item was not found.", 404, "NOT_FOUND");
  }
  return getCart(userId);
}
