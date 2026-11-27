import { z } from "zod";

const emailSchema = z
  .string()
  .trim()
  .email()
  .max(320)
  .transform((email) => email.toLowerCase());

const phoneSchema = z.string().trim().min(7).max(20);

export const signupSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: emailSchema,
  phone: z.string().trim().max(20).optional(),
  password: z.string().min(8).max(128),
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1).max(128),
});

export const profileUpdateSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: emailSchema,
  phone: z
    .string()
    .trim()
    .max(20)
    .transform((value) => value || null),
});

export const addressCreateSchema = z.object({
  label: z.string().trim().min(1).max(40).optional(),
  fullName: z.string().trim().min(2).max(120),
  phone: z.string().trim().max(20).optional(),
  addressLine1: z.string().trim().min(5).max(255),
  addressLine2: z.string().trim().max(255).optional(),
  city: z.string().trim().min(2).max(100),
  state: z.string().trim().min(2).max(100),
  postalCode: z.string().trim().regex(/^[1-9]\d{5}$/),
  country: z.string().trim().min(2).max(100).default("India"),
  isDefault: z.boolean().optional().default(false),
});

export const productQuerySchema = z
  .object({
    q: z.string().trim().max(120).optional(),
    category: z.string().trim().min(1).max(1000).optional(),
    brand: z.string().trim().max(120).optional(),
    features: z.string().trim().max(1000).optional(),
    collection: z.string().trim().max(80).optional(),
    minPrice: z.coerce.number().finite().min(0).optional(),
    maxPrice: z.coerce.number().finite().min(0).optional(),
    minRating: z.coerce.number().finite().min(0).max(5).optional(),
    onSale: z
      .enum(["true", "false"])
      .transform((value) => value === "true")
      .optional(),
    inStock: z
      .enum(["true", "false"])
      .transform((value) => value === "true")
      .optional(),
    sort: z
      .enum(["newest", "price_asc", "price_desc", "popular", "rating"])
      .default("newest"),
    page: z.coerce.number().int().min(1).max(100_000).default(1),
    pageSize: z.coerce.number().int().min(1).max(100).default(20),
  })
  .refine(
    (query) =>
      query.minPrice === undefined ||
      query.maxPrice === undefined ||
      query.minPrice <= query.maxPrice,
    {
      path: ["maxPrice"],
      message: "maxPrice must be greater than or equal to minPrice.",
    },
  );

export const cartItemSchema = z.object({
  productSlug: z.string().trim().min(1).max(180),
  quantity: z.number().int().min(1).max(99).default(1),
  selectedColor: z.string().trim().max(80).optional(),
  selectedVariant: z.string().trim().min(1).max(120).default("Standard Edition"),
});

export const cartItemUpdateSchema = z
  .object({
    quantity: z.number().int().min(1).max(99).optional(),
    savedForLater: z.boolean().optional(),
  })
  .refine(
    (update) =>
      update.quantity !== undefined || update.savedForLater !== undefined,
    { message: "At least one cart item field must be provided." },
  );

export const wishlistItemSchema = z.object({
  productSlug: z.string().trim().min(1).max(180),
});

const addressSchema = z.object({
  addressLine1: z.string().trim().min(5).max(255),
  addressLine2: z.string().trim().max(255).optional(),
  city: z.string().trim().min(2).max(100),
  state: z.string().trim().min(2).max(100),
  postalCode: z.string().trim().regex(/^[1-9]\d{5}$/),
  country: z.string().trim().min(2).max(100).default("India"),
});

export const guestOrderItemSchema = z.object({
  productSlug: z.string().trim().min(1).max(180),
  quantity: z.number().int().min(1).max(99),
  selectedColor: z.string().trim().max(80).optional(),
  selectedVariant: z.string().trim().min(1).max(120).default("Standard Edition"),
});

export const guestOrderCreateSchema = z.object({
  customerName: z.string().trim().min(2).max(120),
  customerEmail: emailSchema,
  contactPhone: phoneSchema,
  address: addressSchema,
  shippingMethod: z.enum(["STANDARD", "EXPRESS"]).default("STANDARD"),
  paymentMethod: z.enum(["COD", "UPI", "CARD"]).default("COD"),
  items: z.array(guestOrderItemSchema).min(1).max(50),
});

export const orderCreateSchema = z
  .object({
    addressId: z.string().trim().min(1).optional(),
    address: addressSchema.optional(),
    contactPhone: phoneSchema,
    shippingMethod: z.enum(["STANDARD", "EXPRESS"]).default("STANDARD"),
    paymentMethod: z.enum(["COD", "UPI", "CARD"]).default("COD"),
  })
  .refine((order) => Boolean(order.addressId) !== Boolean(order.address), {
    message: "Provide either a saved address ID or a delivery address.",
    path: ["address"],
  });

export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).max(100_000).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

const productFields = {
  slug: z.string().trim().min(1).max(180).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  name: z.string().trim().min(2).max(200),
  brand: z.string().trim().min(2).max(120),
  description: z.string().trim().max(10_000).optional(),
  price: z.number().finite().positive().max(99_999_999.99),
  originalPrice: z.number().finite().positive().max(99_999_999.99).optional(),
  categorySlug: z.string().trim().min(1).max(160),
  stock: z.number().int().min(0).max(2_000_000_000),
  collection: z.string().trim().max(80).optional(),
  badge: z.string().trim().max(80).optional(),
  features: z.array(z.string().trim().min(1).max(120)).max(30).default([]),
  imageUrl: z
    .string()
    .trim()
    .url()
    .max(2048)
    .refine((url) => {
      try {
        return ["http:", "https:"].includes(new URL(url).protocol);
      } catch {
        return false;
      }
    }),
  imageAlt: z.string().trim().min(1).max(255),
};

export const adminProductCreateSchema = z
  .object(productFields)
  .refine(
    (product) =>
      product.originalPrice === undefined ||
      product.originalPrice >= product.price,
    {
      path: ["originalPrice"],
      message: "originalPrice must be greater than or equal to price.",
    },
  );

export const adminProductQuerySchema = z.object({
  ...paginationQuerySchema.shape,
  q: z.string().trim().max(120).optional(),
  lowStockOnly: z
    .enum(["true", "false"])
    .transform((value) => value === "true")
    .optional(),
});

export const adminCustomerQuerySchema = z.object({
  ...paginationQuerySchema.shape,
  q: z.string().trim().max(120).optional(),
});

export const adminCustomerIdSchema = z.string().cuid();

export const adminProductUpdateSchema = z
  .object({
    ...productFields,
    description: productFields.description.nullable(),
    originalPrice: productFields.originalPrice.nullable(),
    collection: productFields.collection.nullable(),
    badge: productFields.badge.nullable(),
  })
  .partial()
  .refine((product) => Object.keys(product).length > 0, {
    message: "At least one product field must be provided.",
  })
  .refine(
    (product) =>
      product.originalPrice === undefined ||
      product.originalPrice === null ||
      product.price === undefined ||
      product.originalPrice >= product.price,
    {
      path: ["originalPrice"],
      message: "originalPrice must be greater than or equal to price.",
    },
  );

export const inventoryUpdateSchema = z.object({
  stock: productFields.stock,
});

export const orderStatusUpdateSchema = z.object({
  status: z.enum([
    "ORDER_PLACED",
    "CONFIRMED",
    "PROCESSING",
    "SHIPPED",
    "OUT_FOR_DELIVERY",
    "DELIVERED",
    "CANCELLED",
  ]),
});

export const adminOrderQuerySchema = z.object({
  ...paginationQuerySchema.shape,
  status: z
    .enum([
      "ORDER_PLACED",
      "CONFIRMED",
      "PROCESSING",
      "SHIPPED",
      "OUT_FOR_DELIVERY",
      "DELIVERED",
      "CANCELLED",
    ])
    .optional(),
  q: z.string().trim().max(120).optional(),
});
