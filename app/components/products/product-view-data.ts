import {
  toListingProduct,
  type CatalogProduct,
} from "../../lib/catalog-client";
import { getProductDetailContent } from "./product-detail-data";

export function getProductViewData(product: CatalogProduct) {
  const listingProduct = toListingProduct(product);
  const baseDetails = getProductDetailContent(listingProduct);

  return {
    product: listingProduct,
    details: {
      ...baseDetails,
      title: product.name,
      description: product.description ?? baseDetails.description,
      gallery: product.images.map((image, index) => ({
        src: image.url,
        alt: image.altText,
        label: index === 0 ? "Product image" : `Product image ${index + 1}`,
      })),
      reviews: (product.reviews ?? []).map((review) => ({
        name: review.reviewerName,
        location: "Verified ShopEase customer",
        title: review.title,
        rating: review.rating,
        body: review.body,
        variant: "Standard Edition",
      })),
    },
  };
}
