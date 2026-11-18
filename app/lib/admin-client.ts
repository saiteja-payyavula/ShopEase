import type { CatalogCategory, ProductListResponse } from "./catalog-client";
import type { UserOrder, UserOrderStatus } from "./orders-client";

export const ADMIN_LOW_STOCK_THRESHOLD = 5;

export type AdminProductList = ProductListResponse;
export type AdminCategoryList = CatalogCategory[];

export type AdminOverview = {
  metrics: {
    revenue: number;
    orders: number;
    customers: number;
    products: number;
    lowStockProducts: number;
  };
  sales: { date: string; revenue: number }[];
  recentOrders: {
    reference: string;
    customerName: string;
    customerEmail: string;
    status: UserOrderStatus;
    placedAt: string;
    total: number;
  }[];
};

export type AdminCustomer = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  createdAt: string;
  orders: number;
  spend: number;
  latestOrderAt: string | null;
};

export type AdminCustomerList = {
  items: AdminCustomer[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
};

export type AdminCustomerDetail = {
  customer: Pick<
    AdminCustomer,
    "id" | "name" | "email" | "phone" | "createdAt"
  >;
  items: UserOrder[];
  pagination: AdminCustomerList["pagination"];
};

export type AdminOrderList = {
  items: UserOrder[];
  pagination: AdminCustomerList["pagination"];
};
