import type { Prisma } from "../../generated/prisma/client";
import { prisma } from "../prisma";
import { ApiError } from "./http";

const addressSelect = {
  id: true,
  label: true,
  fullName: true,
  phone: true,
  addressLine1: true,
  addressLine2: true,
  city: true,
  state: true,
  postalCode: true,
  country: true,
  isDefault: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.AddressSelect;

export type AddressInput = {
  label?: string;
  fullName: string;
  phone?: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
};

export async function listUserAddresses(userId: string) {
  return prisma.address.findMany({
    where: { userId },
    orderBy: [{ isDefault: "desc" }, { updatedAt: "desc" }],
    select: addressSelect,
  });
}

export async function createUserAddress(
  userId: string,
  input: AddressInput,
) {
  return prisma.$transaction(async (transaction) => {
    const isDefault =
      input.isDefault ||
      (await transaction.address.count({ where: { userId } })) === 0;
    if (isDefault) {
      await transaction.address.updateMany({
        where: { userId, isDefault: true },
        data: { isDefault: false },
      });
    }

    return transaction.address.create({
      data: {
        ...input,
        userId,
        isDefault,
      },
      select: addressSelect,
    });
  });
}

export async function deleteUserAddress(
  userId: string,
  addressId: string,
) {
  const result = await prisma.address.deleteMany({
    where: { id: addressId, userId },
  });
  if (result.count === 0) {
    throw new ApiError("Saved address was not found.", 404, "NOT_FOUND");
  }
  return { success: true };
}
