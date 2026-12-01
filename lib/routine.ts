import { Product } from "./products";

export const routineSkinTypes = ["Seca", "Grasa", "Sensible", "Madura"] as const;
export type RoutineSkinType = (typeof routineSkinTypes)[number];

export interface RoutineStepDef {
  key: "Limpiadores" | "Tónicos" | "Sueros" | "Hidratantes" | "Protección Solar";
  label: string;
}

export const routineSteps: RoutineStepDef[] = [
  { key: "Limpiadores", label: "Limpiador" },
  { key: "Tónicos", label: "Tónico" },
  { key: "Sueros", label: "Suero" },
  { key: "Hidratantes", label: "Crema" },
  { key: "Protección Solar", label: "SPF" },
];

function matchesSkin(product: Product, skin: RoutineSkinType): boolean {
  if (!product.tipoPiel) return false;
  return product.tipoPiel.toLowerCase().includes(skin.toLowerCase());
}

function isUniversal(product: Product): boolean {
  return (product.tipoPiel ?? "").toLowerCase().includes("todo tipo");
}

function pickBest(list: Product[]): Product {
  return list.find((p) => p.featured) ?? list.find((p) => p.tag) ?? list[0];
}

// Best product for a given skin type + routine step, preferring an exact
// skin-type match, then a "Todo tipo" product, then any in-stock product in
// the category (some steps, like Tónicos, only have one item in the
// catalog). Out-of-stock products are skipped so the routine stays usable.
export function pickRoutineProduct(
  products: Product[],
  skin: RoutineSkinType,
  categoryKey: RoutineStepDef["key"]
): Product | null {
  const inCategory = products.filter(
    (p) => p.category === categoryKey && (p.stock ?? 0) > 0
  );
  if (inCategory.length === 0) return null;

  const exact = inCategory.filter(
    (p) => matchesSkin(p, skin) && !isUniversal(p)
  );
  if (exact.length > 0) return pickBest(exact);

  const universal = inCategory.filter(isUniversal);
  if (universal.length > 0) return pickBest(universal);

  return pickBest(inCategory);
}

export interface RoutineRow {
  skin: RoutineSkinType;
  products: (Product | null)[]; // aligned with routineSteps
}

export function buildRoutineTable(products: Product[]): RoutineRow[] {
  return routineSkinTypes.map((skin) => ({
    skin,
    products: routineSteps.map((step) =>
      pickRoutineProduct(products, skin, step.key)
    ),
  }));
}
