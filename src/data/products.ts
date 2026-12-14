import type {
  ProductDefinition,
  ProductDirectoryFilter,
} from "./types";
import { ecommerceProduct } from "./products/ecommerce";
import { crmProduct } from "./products/crm";
import { lmsProduct } from "./products/lms";
import { resumeProduct } from "./products/resume";

export type {
  ProductCategory,
  ProductDefinition,
  ProductDirectoryFilter,
  ProductFeature,
  ProductGalleryAsset,
  ProductGroup,
  ProductModule,
} from "./types";

/**
 * Scalable Product & Template Registry.
 * Add new modular files under `src/data/products/` and register them here
 * to automatically populate `/product` and `/product/[slug]`.
 */
export const PRODUCTS_REGISTRY: ProductDefinition[] = [
  ecommerceProduct,
  crmProduct,
  lmsProduct,
  resumeProduct,
];

export const PRODUCT_DIRECTORY_FILTERS: ProductDirectoryFilter[] = [
  "All",
  "Products",
  "Templates",
  "Commerce & Ops",
  "AI & Productivity",
];

export function getProductBySlug(slug: string): ProductDefinition | undefined {
  return PRODUCTS_REGISTRY.find((product) => product.slug === slug);
}
