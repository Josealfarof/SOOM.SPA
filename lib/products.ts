// Shared Product shape + small helpers. The actual catalog data now comes
// live from the ERP (see lib/catalog.ts) -- this file only holds types and
// presentation helpers that the rest of the app depends on.

export const tipoPielOptions = [
  "Todas",
  "Sensible",
  "Mixta",
  "Grasa",
  "Seca",
  "Madura",
  "Normal",
] as const;
export type TipoPielFilter = (typeof tipoPielOptions)[number];

export const concernOptions = [
  "Todos",
  "Calmante",
  "Manchas",
  "Antiage",
  "Hidratación",
  "Limpieza",
  "Acné",
  "Protector solar",
  "Cabello",
] as const;
export type ConcernFilter = (typeof concernOptions)[number];

export interface ProductVariant {
  id: string;
  name: string;
  stock: number;
}

export interface Product {
  /** Stable, human-friendly identifier -- the ERP SKU. */
  id: string;
  sku: string;
  /** ERP product UUID (needed by the checkout API). */
  erpId?: string;
  name: string;
  brand: string;
  /** Category string as reported by the ERP (no longer a fixed union). */
  category: string;
  description: string;
  images: string[];
  tag?: string;
  featured?: boolean;
  /** Final price (after discount), CLP. */
  price?: number;
  /** Original list price before discount, CLP. */
  listPrice?: number;
  /** Discount percent (0 when none). */
  discountPercent?: number;
  size?: string;
  tipoProducto?: string;
  beneficio?: string;
  tipoPiel?: string;
  concern?: string;
  /** Units available for the web; 0 = agotado. */
  stock?: number;
  hasVariants?: boolean;
  variants?: ProductVariant[];
  /** "Modo de uso" del ERP: un paso por línea (vacío = texto genérico). */
  usage?: string;
  /** "Ingredientes clave" del ERP. */
  ingredients?: string;
}

const DEFAULT_CATEGORY_ORDER = [
  "Limpiadores",
  "Tónicos",
  "Sueros",
  "Hidratantes",
  "Mascarillas & Pads",
  "Protección Solar",
  "Sets & Kits",
  "Cabello",
];

/**
 * Derive the "Todos" + category list from live product data, keeping the
 * familiar order for known categories and appending any new ones
 * alphabetically.
 */
export function getCategoryOptions(products: Product[]): string[] {
  const present = new Set(products.map((p) => p.category).filter(Boolean));
  const known = DEFAULT_CATEGORY_ORDER.filter((c) => present.has(c));
  const extra = [...present]
    .filter((c) => !DEFAULT_CATEGORY_ORDER.includes(c))
    .sort((a, b) => a.localeCompare(b));
  return ["Todos", ...known, ...extra];
}

// Helper: encode path segments with special characters for use in <img src>.
// ERP images are already absolute http(s) URLs and must be returned as-is.
export function imgSrc(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  return (
    "/" +
    path
      .split("/")
      .map((seg) => encodeURIComponent(seg))
      .join("/")
  );
}
