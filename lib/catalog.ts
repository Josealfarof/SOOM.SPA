"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Product, ProductVariant } from "./products";
import skuMapRaw from "./erp-sku-map.json";

const ERP_API =
  process.env.NEXT_PUBLIC_ERP_API ?? "https://erp1.josealfarof96.workers.dev";
const CATALOG_URL = `${ERP_API}/api/tienda/soom/catalogo`;
const FETCH_TIMEOUT_MS = 10_000;
const CACHE_KEY = "soom_catalog_cache_v4";
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

// ── API types ────────────────────────────────────────────────────────────

export interface ApiVariant {
  id: string;
  name: string;
  stock: number;
}

export interface ApiAttributes {
  skin_type?: string | string[];
  concern?: string | string[];
  benefit?: string | string[];
  usage_time?: string | string[];
  hair_goal?: string | string[];
  hair_type?: string | string[];
  [key: string]: unknown;
}

export interface ApiProduct {
  id: string;
  sku: string;
  name: string;
  brand: string;
  size?: string;
  line?: string;
  category: string;
  description: string;
  usage?: string | null;
  ingredients?: string | null;
  images: string[];
  tag?: string;
  featured?: boolean;
  attributes?: ApiAttributes;
  price: number;
  discount_percent?: number;
  final_price: number;
  has_variants?: boolean;
  stock: number;
  variants?: ApiVariant[];
}

export interface ApiField {
  key: string;
  label: string;
  type: string;
  options?: string[];
}

export interface ApiStore {
  name: string;
  slug: string;
  logo_url?: string;
}

export interface ApiPickupBranch {
  id: string;
  name: string;
}

export interface ApiLocalDelivery {
  enabled: boolean;
  fee: number;
  label: string;
}

export interface ApiStarken {
  enabled: boolean;
}

export interface CheckoutConfig {
  pickup: ApiPickupBranch[];
  local_delivery: ApiLocalDelivery;
  starken: ApiStarken;
  whatsapp: string | null;
  payments: "mercadopago" | "tuu" | "test" | null;
  payments_test?: boolean;
}

export interface CatalogResponse {
  store: ApiStore;
  fields: ApiField[];
  updated_at: string;
  products: ApiProduct[];
  checkout?: CheckoutConfig;
}

// ── site_id -> sku lookup (legacy numeric ids used by lib/routine.ts etc.) ──

interface SkuMapEntry {
  site_id: number;
  sku: string;
  [key: string]: unknown;
}

const SKU_MAP = skuMapRaw as SkuMapEntry[];

export function siteIdToSku(siteId: number): string | undefined {
  return SKU_MAP.find((e) => e.site_id === siteId)?.sku;
}

// ── mapping API -> site Product shape ───────────────────────────────────

function normalizeAttr(value: unknown): string | undefined {
  if (Array.isArray(value)) return value.filter(Boolean).join(", ");
  if (typeof value === "string" && value.trim()) return value;
  return undefined;
}

export function mapApiProduct(p: ApiProduct): Product {
  const attrs = p.attributes ?? {};
  const variants: ProductVariant[] | undefined = p.variants?.map((v) => ({
    id: v.id,
    name: v.name,
    stock: v.stock,
  }));

  return {
    id: p.sku,
    sku: p.sku,
    erpId: p.id,
    name: p.name,
    brand: p.brand ?? "",
    category: p.category,
    description: p.description ?? "",
    usage: p.usage ?? "",
    ingredients: p.ingredients ?? "",
    images: p.images ?? [],
    tag: p.tag,
    featured: p.featured,
    price: p.final_price,
    listPrice: p.price,
    discountPercent: p.discount_percent ?? 0,
    size: p.size,
    tipoProducto: p.line,
    beneficio: normalizeAttr(attrs.benefit),
    tipoPiel: normalizeAttr(attrs.skin_type),
    concern: normalizeAttr(attrs.concern),
    stock: p.stock,
    hasVariants: p.has_variants,
    variants,
  };
}

// ── fetch ────────────────────────────────────────────────────────────────

export async function fetchCatalog(): Promise<{
  products: Product[];
  raw: CatalogResponse;
  checkout: CheckoutConfig | null;
}> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const res = await fetch(CATALOG_URL, {
      cache: "no-store",
      signal: controller.signal,
    });
    if (!res.ok) {
      throw new Error(`No se pudo cargar el catálogo (HTTP ${res.status})`);
    }
    const data = (await res.json()) as CatalogResponse;
    const products = (data.products ?? []).map(mapApiProduct);
    return { products, raw: data, checkout: data.checkout ?? null };
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      throw new Error("El catálogo tardó demasiado en responder. Intenta de nuevo.");
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

// ── in-memory + sessionStorage cache ────────────────────────────────────

interface CacheEntry {
  timestamp: number;
  products: Product[];
  checkout: CheckoutConfig | null;
}

let memoryCache: CacheEntry | null = null;

function isFresh(entry: CacheEntry | null | undefined): entry is CacheEntry {
  return !!entry && Date.now() - entry.timestamp < CACHE_TTL_MS;
}

function readSessionCache(): CacheEntry | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as CacheEntry;
  } catch {
    return null;
  }
}

function writeSessionCache(entry: CacheEntry) {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(CACHE_KEY, JSON.stringify(entry));
  } catch {
    // ignore quota / privacy-mode errors
  }
}

/** Synchronously returns cached products if still fresh (memory first, then sessionStorage). */
export function getCachedCatalog(): Product[] | null {
  if (isFresh(memoryCache)) return memoryCache.products;
  const cached = readSessionCache();
  if (isFresh(cached)) {
    memoryCache = cached;
    return cached.products;
  }
  return null;
}

/** Synchronously returns the cached checkout config if still fresh. */
export function getCachedCheckout(): CheckoutConfig | null {
  if (isFresh(memoryCache)) return memoryCache.checkout;
  const cached = readSessionCache();
  if (isFresh(cached)) {
    memoryCache = cached;
    return cached.checkout;
  }
  return null;
}

// ── React hook ───────────────────────────────────────────────────────────

export interface UseCatalogResult {
  products: Product[];
  checkout: CheckoutConfig | null;
  loading: boolean;
  error: string | null;
  reload: () => void;
}

export function useCatalog(): UseCatalogResult {
  const initial = getCachedCatalog();
  const [products, setProducts] = useState<Product[]>(initial ?? []);
  const [checkout, setCheckout] = useState<CheckoutConfig | null>(
    getCachedCheckout()
  );
  const [loading, setLoading] = useState(initial === null);
  const [error, setError] = useState<string | null>(null);
  const mountedRef = useRef(true);

  const load = useCallback(async (force = false) => {
    if (!force) {
      const cached = getCachedCatalog();
      if (cached) {
        setProducts(cached);
        setCheckout(getCachedCheckout());
        setLoading(false);
        setError(null);
        return;
      }
    }

    setLoading(true);
    setError(null);
    try {
      const { products: fetched, checkout: fetchedCheckout } = await fetchCatalog();
      const entry: CacheEntry = {
        timestamp: Date.now(),
        products: fetched,
        checkout: fetchedCheckout,
      };
      memoryCache = entry;
      writeSessionCache(entry);
      if (mountedRef.current) {
        setProducts(fetched);
        setCheckout(fetchedCheckout);
        setLoading(false);
      }
    } catch (err) {
      if (mountedRef.current) {
        setError(
          err instanceof Error ? err.message : "No se pudo cargar el catálogo"
        );
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    load();
    return () => {
      mountedRef.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const reload = useCallback(() => {
    load(true);
  }, [load]);

  return { products, checkout, loading, error, reload };
}
