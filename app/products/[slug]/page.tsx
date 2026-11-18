import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ApiError } from "../../lib/api/http";
import { getProductBySlug, listProducts } from "../../lib/api/catalog";
import { ProductDetails } from "../../components/products/product-details";
import { toListingProduct } from "../../lib/catalog-client";
import { getProductViewData } from "../../components/products/product-view-data";

type ProductPageProps = PageProps<"/products/[slug]">;

export const instant = false;

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const product = await getProductBySlug(slug);
    return {
      title: `${product.name} | ShopEase`,
      description: product.description ?? `Shop ${product.name} at ShopEase.`,
    };
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return { title: "Product Not Found | ShopEase" };
    }
    throw error;
  }
}

export default async function ProductDetailsPage({
  params,
}: ProductPageProps) {
  const { slug } = await params;
  let product;
  try {
    product = await getProductBySlug(slug);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      notFound();
    }
    throw error;
  }

  const relatedResult = await listProducts({
    category: product.category.slug,
    sort: "popular",
    page: 1,
    pageSize: 5,
  });
  const relatedProducts = relatedResult.items
    .filter((item) => item.slug !== product.slug)
    .slice(0, 4)
    .map(toListingProduct);
  const productView = getProductViewData(product);

  return (
    <ProductDetails
      details={productView.details}
      product={productView.product}
      relatedProducts={relatedProducts}
    />
  );
}
