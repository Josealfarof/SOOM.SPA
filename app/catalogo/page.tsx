"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageHeader from "@/components/PageHeader";
import ProductCard from "@/components/ProductCard";
import { CatalogSkeletonGrid, CatalogError } from "@/components/CatalogState";
import {
  getCategoryOptions,
  tipoPielOptions,
  concernOptions,
  TipoPielFilter,
  ConcernFilter,
  Product,
} from "@/lib/products";
import { useCatalog } from "@/lib/catalog";
import { searchProducts } from "@/lib/search";
import ProductModal from "@/components/ProductModal";

export default function CatalogoPage() {
  return (
    <Suspense fallback={null}>
      <CatalogoContent />
    </Suspense>
  );
}

function CatalogoContent() {
  const searchParams = useSearchParams();
  const { products, loading, error, reload } = useCatalog();
  const [activeCategory, setActiveCategory] = useState<string>("Todos");
  const [activeTipoPiel, setActiveTipoPiel] = useState<TipoPielFilter>("Todas");
  const [activeConcern, setActiveConcern] = useState<ConcernFilter>("Todos");
  const [sortBy, setSortBy] = useState<"default" | "brand-az" | "brand-za" | "price-asc" | "price-desc">("default");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [search, setSearch] = useState("");

  const PAGE_SIZE = 24;
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const categories = getCategoryOptions(products);

  // Open a product directly when arriving from the search bar (?producto=<sku>)
  useEffect(() => {
    const sku = searchParams.get("producto");
    if (!sku || products.length === 0) return;
    const found = products.find((p) => p.sku === sku);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (found) setSelectedProduct(found);
  }, [searchParams, products]);

  // Prefill the search when arriving from "Ver todos los resultados" (?buscar=<texto>)
  useEffect(() => {
    const q = searchParams.get("buscar");
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (q) setSearch(q);
  }, [searchParams]);

  const searching = search.trim().length >= 2;
  const matchIds = searching
    ? new Set(searchProducts(products, search, Infinity).map((r) => r.product.id))
    : null;

  // Apply the skin type filter when arriving from "Conoce tu Piel" (?tipoPiel=<valor>)
  useEffect(() => {
    const tipoPiel = searchParams.get("tipoPiel");
    if (tipoPiel && (tipoPielOptions as readonly string[]).includes(tipoPiel)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setActiveTipoPiel(tipoPiel as TipoPielFilter);
    }
  }, [searchParams]);

  const filtered = products
    .filter((p) => !matchIds || matchIds.has(p.id))
    .filter((p) => activeCategory === "Todos" || p.category === activeCategory)
    .filter((p) => {
      if (activeTipoPiel === "Todas") return true;
      if (!p.tipoPiel) return true;
      if (p.tipoPiel === "Todo tipo") return true;
      return p.tipoPiel.toLowerCase().includes(activeTipoPiel.toLowerCase());
    })
    .filter((p) => {
      if (activeConcern === "Todos") return true;
      if (!p.concern) return true;
      return p.concern.toLowerCase().includes(activeConcern.toLowerCase());
    })
    .sort((a, b) => {
      if (sortBy === "brand-az") return (a.brand ?? "").localeCompare(b.brand ?? "");
      if (sortBy === "brand-za") return (b.brand ?? "").localeCompare(a.brand ?? "");
      if (sortBy === "price-asc") return (a.price ?? 0) - (b.price ?? 0);
      if (sortBy === "price-desc") return (b.price ?? 0) - (a.price ?? 0);
      // Default: products with a photo AND in stock first, then the rest.
      // Stable within each group, sorted by name.
      const rankOf = (p: Product) => ((p.images.length > 0 && (p.stock ?? 0) > 0) ? 0 : 1);
      const rankDiff = rankOf(a) - rankOf(b);
      if (rankDiff !== 0) return rankDiff;
      return a.name.localeCompare(b.name);
    });

  // Reset pagination whenever the visible set changes under the user.
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [activeCategory, activeTipoPiel, activeConcern, sortBy, products.length, search]);

  const visible = filtered.slice(0, visibleCount);
  const hasMore = visibleCount < filtered.length;

  const filterLabelStyle: React.CSSProperties = {
    fontSize: "0.58rem",
    letterSpacing: "0.2em",
    textTransform: "uppercase",
    color: "var(--warm-gray)",
    fontWeight: 600,
    marginBottom: "10px",
    display: "block",
  };

  return (
    <>
      <Navbar />

      <PageHeader
        eyebrow="East Asian Skincare"
        title={
          <>
            Catálogo
            <br />
            <em style={{ fontStyle: "italic", color: "var(--blush)" }}>SOOM 숨</em>
          </>
        }
        description={
          loading
            ? "Cargando catálogo…"
            : `${filtered.length} producto${filtered.length !== 1 ? "s" : ""} de la mejor belleza asiática`
        }
      />

      {/* Filters + products */}
      <main style={{ background: "var(--cream)", minHeight: "60vh" }}>
        <div
          style={{
            maxWidth: "1200px",
            margin: "0 auto",
            padding: "60px 40px 100px",
          }}
        >
          {/* Filter bar */}
          <div
            style={{
              paddingBottom: "32px",
              borderBottom: "1px solid var(--parchment)",
              marginBottom: "48px",
            }}
          >
            {/* Search */}
            <div
              className="flex items-center gap-3"
              style={{
                borderBottom: "1px solid var(--parchment)",
                padding: "10px 4px",
                marginBottom: "28px",
                maxWidth: "520px",
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--warm-gray)" strokeWidth="1.5" style={{ flexShrink: 0 }}>
                <circle cx="11" cy="11" r="7" />
                <path d="M21 21l-4.35-4.35" />
              </svg>
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar por nombre, marca o ingrediente…"
                aria-label="Buscar productos"
                className="w-full bg-transparent outline-none"
                style={{ fontSize: "0.9rem", fontWeight: 300, color: "var(--bark)", letterSpacing: "0.01em" }}
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Limpiar búsqueda"
                  style={{ color: "var(--warm-gray)", fontSize: "1rem", lineHeight: 1 }}
                >
                  ×
                </button>
              )}
            </div>

            {/* Top row: filters + sort */}
            <div className="flex items-start justify-between gap-8 flex-col lg:flex-row">
              {/* All filter groups */}
              <div style={{ flex: 1 }}>
                {/* Categoría */}
                <div style={{ marginBottom: "20px" }}>
                  <span style={filterLabelStyle}>Categoría</span>
                  <div className="flex flex-wrap gap-2">
                    {categories.map((cat) => (
                      <button
                        key={cat}
                        onClick={() => setActiveCategory(cat)}
                        className={`filter-tab${activeCategory === cat ? " active" : ""}`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Tipo de Piel */}
                <div style={{ marginBottom: "20px" }}>
                  <span style={filterLabelStyle}>Tipo de Piel</span>
                  <div className="flex flex-wrap gap-2">
                    {tipoPielOptions.map((opt) => (
                      <button
                        key={opt}
                        onClick={() => setActiveTipoPiel(opt)}
                        className={`filter-tab${activeTipoPiel === opt ? " active" : ""}`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Objetivo */}
                <div>
                  <span style={filterLabelStyle}>Objetivo</span>
                  <div className="flex flex-wrap gap-2">
                    {concernOptions.map((opt) => (
                      <button
                        key={opt}
                        onClick={() => setActiveConcern(opt)}
                        className={`filter-tab${activeConcern === opt ? " active" : ""}`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Sort + reset */}
              <div className="flex flex-col gap-3 flex-shrink-0">
                <span style={filterLabelStyle}>Ordenar</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                  style={{
                    background: "transparent",
                    border: "1px solid var(--parchment)",
                    padding: "7px 28px 7px 12px",
                    fontSize: "0.75rem",
                    color: "var(--bark)",
                    letterSpacing: "0.06em",
                    cursor: "pointer",
                    outline: "none",
                    fontFamily: "var(--font-body)",
                    appearance: "none",
                    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%239A9490' strokeWidth='1.5' fill='none'/%3E%3C/svg%3E")`,
                    backgroundRepeat: "no-repeat",
                    backgroundPosition: "right 10px center",
                  }}
                >
                  <option value="default">Destacados</option>
                  <option value="brand-az">Marca: A → Z</option>
                  <option value="brand-za">Marca: Z → A</option>
                  <option value="price-asc">Precio: menor a mayor</option>
                  <option value="price-desc">Precio: mayor a menor</option>
                </select>

                {/* Reset filters */}
                {(activeCategory !== "Todos" || activeTipoPiel !== "Todas" || activeConcern !== "Todos") && (
                  <button
                    onClick={() => {
                      setActiveCategory("Todos");
                      setActiveTipoPiel("Todas");
                      setActiveConcern("Todos");
                    }}
                    style={{
                      fontSize: "0.65rem",
                      letterSpacing: "0.15em",
                      textTransform: "uppercase",
                      color: "var(--blush)",
                      fontWeight: 500,
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      padding: "4px 0",
                      textAlign: "left",
                    }}
                  >
                    × Limpiar filtros
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Products grid */}
          {loading ? (
            <CatalogSkeletonGrid />
          ) : error ? (
            <CatalogError message={error} onRetry={reload} />
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-4 py-24">
              <span
                style={{
                  fontFamily: "var(--font-display), serif",
                  fontSize: "80px",
                  color: "var(--parchment)",
                  fontWeight: 300,
                }}
              >
                숨
              </span>
              <p style={{ color: "var(--warm-gray)", fontSize: "0.9rem" }}>
                No hay productos con estos filtros.
              </p>
              <button
                onClick={() => {
                  setActiveCategory("Todos");
                  setActiveTipoPiel("Todas");
                  setActiveConcern("Todos");
                }}
                style={{
                  fontSize: "0.7rem",
                  letterSpacing: "0.15em",
                  textTransform: "uppercase",
                  color: "var(--blush)",
                  fontWeight: 500,
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                }}
              >
                Limpiar filtros
              </button>
            </div>
          ) : (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
                gap: "28px",
              }}
            >
              {visible.map((product, i) => (
                <ProductCard
                  key={product.sku}
                  product={product}
                  onClick={() => setSelectedProduct(product)}
                  style={{
                    animation: `revealUp 0.7s cubic-bezier(0.22,1,0.36,1) forwards`,
                    animationDelay: `${(i % PAGE_SIZE) * 0.05}s`,
                    opacity: 0,
                  }}
                />
              ))}
            </div>
          )}

          {/* Ver más productos */}
          {!loading && !error && hasMore && (
            <div className="flex justify-center mt-12">
              <button
                onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                style={{
                  fontSize: "0.7rem",
                  letterSpacing: "0.15em",
                  textTransform: "uppercase",
                  fontWeight: 600,
                  color: "white",
                  background: "var(--sage-dark)",
                  border: "none",
                  padding: "14px 32px",
                  cursor: "pointer",
                }}
              >
                Ver más productos ({filtered.length - visible.length} restantes)
              </button>
            </div>
          )}

          {/* Bottom note */}
          <div className="text-center mt-20 flex flex-col items-center gap-4">
            <span
              style={{
                width: "1px",
                height: "48px",
                background: "var(--parchment)",
                display: "block",
              }}
            />
            <p
              style={{
                fontSize: "0.8rem",
                color: "var(--warm-gray)",
                fontStyle: "italic",
                letterSpacing: "0.06em",
              }}
            >
              Nuevos productos se añaden regularmente. Suscríbete para ser la primera en saberlo.
            </p>
          </div>
        </div>
      </main>

      <Footer />

      {selectedProduct && (
        <ProductModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      )}
    </>
  );
}
