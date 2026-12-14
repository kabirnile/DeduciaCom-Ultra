export type ProductCategory = "Products" | "Templates";

export type ProductGroup = "Commerce & Ops" | "AI & Productivity";

export type ProductDirectoryFilter =
  | "All"
  | ProductCategory
  | ProductGroup;

export interface ProductGalleryAsset {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  badge: string;
}

export interface ProductFeature {
  title: string;
  description: string;
}

export interface ProductModule {
  name: string;
  summary: string;
  tags: string[];
}

export interface ProductDefinition {
  slug: string;
  title: string;
  subtitle: string;
  category: ProductCategory;
  group: ProductGroup;
  tags: string[];
  previewImage: string;
  previewVideo?: string;
  heroHeadline: string;
  heroDescription: string;
  features: ProductFeature[];
  modules: ProductModule[];
  architectureHighlights: string[];
  defaultPrompt: string;
  launchButtonLabel: string;
  gallery?: ProductGalleryAsset[];
}
