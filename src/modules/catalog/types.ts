export type SellerKind = "COOPERATIVE" | "ARTISAN";

export interface Category {
  slug: string;
  nameAr: string;
  nameFr: string;
  description: string;
}

export interface Store {
  slug: string;
  name: string;
  kind: SellerKind;
  city: string;
  region: string;
  foundedNote: string;
  story: string;
  craftMethod: string;
  isDemo: boolean;
}

export interface Product {
  id: string;
  slug: string;
  title: string;
  shortSubtitle: string;
  description: string;
  originNote: string;
  priceMad: number;
  unitLabel: string;
  stock: number;
  categorySlug: string;
  storeSlug: string;
  imageUrl: string;
  imageAlt: string;
  featured: boolean;
  isDemo: boolean;
}
