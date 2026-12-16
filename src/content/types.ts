export type Lang = "en" | "mn";
export type Localized = { en: string; mn: string };

export type CategoryId = "women" | "men" | "unisex" | "luxury" | "gifts";
export type FamilyId = "floral" | "woody" | "fresh" | "oriental" | "citrus" | "sweet" | "powdery";

export type ProductVariant = {
  id: string;
  label: string; // e.g. "50 ml"
  priceMnt: number;
  /** Original price before discount; present only when the variant is on sale */
  compareAtMnt?: number;
};

export type Product = {
  slug: string;
  name: string;
  brand: string;
  concentration: Localized;
  category: CategoryId;
  families: FamilyId[];
  image: string;
  /** Butterfly colour identity: [primary, secondary] */
  butterfly: [string, string];
  /** Rotation / tilt so every product butterfly is drawn differently */
  butterflyPose: { rotate: number; flap: number };
  short: Localized;
  description: Localized;
  notes: { top: string[]; heart: string[]; base: string[] };
  variants: ProductVariant[];
  /** true = placeholder product; false = real stock supplied by the boutique */
  sample: boolean;
};
