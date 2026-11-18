import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { catalogProducts } from "../app/components/products/product-data";
import {
  departmentTitles,
  type ProductDepartment,
} from "../app/components/products/product-data";
import { PrismaClient } from "../app/generated/prisma/client";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL must be set before seeding ShopEase.");
}

const pool = new Pool({ connectionString });
const prisma = new PrismaClient({ adapter: new PrismaPg(pool) });
const departments: ProductDepartment[] = [
  "electronics",
  "fashion-apparel",
  "home-living",
  "beauty-personal-care",
  "sports-outdoors",
];

function toSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

async function seed() {
  const departmentIds = new Map<ProductDepartment, string>();

  for (const [index, department] of departments.entries()) {
    const category = await prisma.category.upsert({
      where: { slug: department },
      create: {
        name: departmentTitles[department],
        slug: department,
        sortOrder: index,
      },
      update: {
        name: departmentTitles[department],
        sortOrder: index,
      },
    });
    departmentIds.set(department, category.id);
  }

  for (const [index, product] of catalogProducts.entries()) {
    const parentId = departmentIds.get(product.department);
    if (!parentId) {
      throw new Error(`Missing seeded department "${product.department}".`);
    }

    const categorySlug = `${product.department}-${toSlug(product.category)}`;
    const category = await prisma.category.upsert({
      where: { slug: categorySlug },
      create: {
        name: product.category,
        slug: categorySlug,
        parentId,
      },
      update: {
        name: product.category,
        parentId,
      },
    });
    const stock = 3 + ((index * 7) % 29);
    const savedProduct = await prisma.product.upsert({
      where: { slug: product.id },
      create: {
        slug: product.id,
        name: product.name,
        brand: product.brand,
        description: `${product.name} by ${product.brand}, selected for the ShopEase ${product.category} collection.`,
        price: product.price,
        originalPrice: product.originalPrice,
        rating: product.rating,
        reviewCount: product.reviewCount,
        popularity: product.popularity,
        collection: product.collection,
        badge: product.badge,
        features: product.features,
        stock,
        categoryId: category.id,
      },
      update: {
        name: product.name,
        brand: product.brand,
        description: `${product.name} by ${product.brand}, selected for the ShopEase ${product.category} collection.`,
        price: product.price,
        originalPrice: product.originalPrice,
        rating: product.rating,
        reviewCount: product.reviewCount,
        popularity: product.popularity,
        collection: product.collection,
        badge: product.badge,
        features: product.features,
        stock,
        categoryId: category.id,
      },
    });

    await prisma.productImage.upsert({
      where: {
        productId_url: {
          productId: savedProduct.id,
          url: product.image,
        },
      },
      create: {
        productId: savedProduct.id,
        url: product.image,
        altText: product.imageAlt,
        isPrimary: true,
      },
      update: {
        altText: product.imageAlt,
        isPrimary: true,
      },
    });
  }

  console.info(
    `Seeded ${departments.length} departments and ${catalogProducts.length} ShopEase products.`,
  );
}

seed()
  .catch((error: unknown) => {
    console.error("ShopEase database seed failed.", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
