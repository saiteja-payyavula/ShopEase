import type { Prisma } from "../../generated/prisma/client";
import { prisma } from "../prisma";
import { productInclude, serializeProduct } from "./catalog";
import { ApiError } from "./http";

const wishlistInclude = {
  items: {
    orderBy: { createdAt: "desc" },
    include: { product: { include: productInclude } },
  },
} satisfies Prisma.WishlistInclude;

type WishlistWithItems = Prisma.WishlistGetPayload<{
  include: typeof wishlistInclude;
}>;

function serializeWishlist(wishlist: WishlistWithItems) {
  return {
    id: wishlist.id,
    updatedAt: wishlist.updatedAt,
    items: wishlist.items.map((item) => ({
      id: item.id,
      addedAt: item.createdAt,
      product: {
        ...serializeProduct(item.product),
        inStock: item.product.isActive && item.product.stock > 0,
      },
    })),
  };
}

async function findOrCreateWishlist(userId: string) {
  return prisma.wishlist.upsert({
    where: { userId },
    create: { userId },
    update: {},
  });
}

export async function getWishlist(userId: string) {
  const wishlist = await findOrCreateWishlist(userId);
  const completeWishlist = await prisma.wishlist.findUniqueOrThrow({
    where: { id: wishlist.id },
    include: wishlistInclude,
  });
  return serializeWishlist(completeWishlist);
}

export async function addWishlistItem(userId: string, productSlug: string) {
  const product = await prisma.product.findFirst({
    where: { slug: productSlug, isActive: true },
    select: { id: true },
  });
  if (!product) {
    throw new ApiError("Product was not found.", 404, "NOT_FOUND");
  }
  const wishlist = await findOrCreateWishlist(userId);
  await prisma.wishlistItem.upsert({
    where: {
      wishlistId_productId: {
        wishlistId: wishlist.id,
        productId: product.id,
      },
    },
    create: { wishlistId: wishlist.id, productId: product.id },
    update: {},
  });
  return getWishlist(userId);
}

export async function removeWishlistItem(userId: string, productSlug: string) {
  const wishlist = await findOrCreateWishlist(userId);
  const result = await prisma.wishlistItem.deleteMany({
    where: {
      wishlistId: wishlist.id,
      product: { slug: productSlug },
    },
  });
  if (result.count === 0) {
    throw new ApiError("Wishlist item was not found.", 404, "NOT_FOUND");
  }
  return getWishlist(userId);
}
