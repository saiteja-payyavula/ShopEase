import {
  catalogProducts,
  type ListingProduct,
  type ProductDepartment,
} from "../components/products/product-data";
import { getDemoOrderStatus, getDemoOrders } from "./demo-orders";

export const DEMO_PRODUCTS_STORAGE_KEY = "shopease-admin-products";
export const LOW_STOCK_THRESHOLD = 5;

export type DemoAdminProduct = ListingProduct & {
  stock: number;
};

const departments: ProductDepartment[] = [
  "electronics",
  "fashion-apparel",
  "home-living",
  "beauty-personal-care",
  "sports-outdoors",
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function isDemoAdminProduct(value: unknown): value is DemoAdminProduct {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.id === "string" &&
    typeof value.name === "string" &&
    typeof value.brand === "string" &&
    typeof value.image === "string" &&
    typeof value.imageAlt === "string" &&
    typeof value.price === "number" &&
    Number.isFinite(value.price) &&
    value.price >= 0 &&
    (value.originalPrice === undefined ||
      (typeof value.originalPrice === "number" &&
        Number.isFinite(value.originalPrice) &&
        value.originalPrice >= 0)) &&
    typeof value.rating === "number" &&
    Number.isFinite(value.rating) &&
    typeof value.reviewCount === "number" &&
    Number.isFinite(value.reviewCount) &&
    typeof value.popularity === "number" &&
    Number.isFinite(value.popularity) &&
    departments.includes(value.department as ProductDepartment) &&
    typeof value.category === "string" &&
    (value.collection === undefined || value.collection === "audio") &&
    (value.badge === undefined || typeof value.badge === "string") &&
    typeof value.inStock === "boolean" &&
    Array.isArray(value.features) &&
    value.features.every((feature) => typeof feature === "string") &&
    Number.isInteger(value.stock) &&
    Number(value.stock) >= 0
  );
}

function seedDemoProducts(): DemoAdminProduct[] {
  return catalogProducts.map((product, index) => ({
    ...product,
    stock: 3 + ((index * 7) % 29),
  }));
}

export function getDemoAdminProducts(): DemoAdminProduct[] {
  const storedProducts = window.localStorage.getItem(
    DEMO_PRODUCTS_STORAGE_KEY,
  );
  if (!storedProducts) {
    return seedDemoProducts();
  }

  const parsedProducts: unknown = JSON.parse(storedProducts);
  if (
    !Array.isArray(parsedProducts) ||
    !parsedProducts.every(isDemoAdminProduct)
  ) {
    throw new Error("Saved ShopEase product data has an invalid format.");
  }
  return parsedProducts;
}

export function saveDemoAdminProducts(products: DemoAdminProduct[]) {
  window.localStorage.setItem(
    DEMO_PRODUCTS_STORAGE_KEY,
    JSON.stringify(products),
  );
}

export function getDemoAdminCustomers(profile?: {
  name: string;
  email: string;
  phone: string | null;
}): Array<{
  fullName: string;
  email: string;
  phone: string;
  orders: number;
  spend: number;
  latestOrderAt: string | null;
}> {
  const customers = new Map<
    string,
    {
      fullName: string;
      email: string;
      phone: string;
      orders: number;
      spend: number;
      latestOrderAt: string | null;
    }
  >();

  if (profile) {
    customers.set(profile.email.toLowerCase(), {
      fullName: profile.name,
      email: profile.email.toLowerCase(),
      phone: profile.phone ?? "",
      orders: 0,
      spend: 0,
      latestOrderAt: null,
    });
  }

  for (const order of getDemoOrders()) {
    const email = order.contact.email.trim().toLowerCase();
    const customer = customers.get(email) ?? {
      fullName: order.contact.fullName,
      email,
      phone: order.contact.phone,
      orders: 0,
      spend: 0,
      latestOrderAt: null,
    };

    customer.orders += 1;
    if (getDemoOrderStatus(order) !== "Cancelled") {
      customer.spend += order.summary.total;
    }
    if (
      customer.latestOrderAt === null ||
      Date.parse(order.placedAt) > Date.parse(customer.latestOrderAt)
    ) {
      customer.latestOrderAt = order.placedAt;
      customer.fullName = order.contact.fullName;
      customer.phone = order.contact.phone;
    }
    customers.set(email, customer);
  }

  return [...customers.values()].sort((first, second) =>
    first.fullName.localeCompare(second.fullName),
  );
}
