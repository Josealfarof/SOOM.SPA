"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { imgSrc } from "@/lib/products";
import { useCatalog } from "@/lib/catalog";
import { searchProducts, SearchResult } from "@/lib/search";
import ImagePlaceholder from "@/components/ImagePlaceholder";

export default function SearchBar() {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const dropRef = useRef<HTMLDivElement>(null);
  // El desplegable se dibuja en <body> para quedar encima de todas las secciones de la página
  const [pos, setPos] = useState<{ left: number; top: number; width: number } | null>(null);
  const router = useRouter();
  const { products } = useCatalog();

  const results: SearchResult[] = searchProducts(products, query);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      const t = e.target as Node;
      if (wrapperRef.current && !wrapperRef.current.contains(t) && !dropRef.current?.contains(t)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const showDrop = open && query.trim().length >= 2;

  useEffect(() => {
    if (!showDrop) return;
    const place = () => {
      const r = wrapperRef.current?.getBoundingClientRect();
      if (r) setPos({ left: r.left + window.scrollX, top: r.bottom + window.scrollY + 10, width: r.width });
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [showDrop]);

  const goToProduct = (id: string) => {
    setOpen(false);
    setQuery("");
    router.push(`/catalogo?producto=${id}`);
  };

  const goToCatalog = () => {
    setOpen(false);
    router.push(`/catalogo?buscar=${encodeURIComponent(query)}`);
  };

  return (
    <div
      ref={wrapperRef}
      className="relative w-full"
      style={{ maxWidth: "460px" }}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (results.length > 0) goToProduct(results[0].product.id);
          else if (query.trim().length >= 2) goToCatalog();
        }}
        className="flex items-center gap-3"
        style={{
          borderBottom: "1px solid var(--parchment)",
          padding: "10px 4px",
          transition: "border-color 0.3s ease",
        }}
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="var(--warm-gray)"
          strokeWidth="1.5"
          style={{ flexShrink: 0 }}
        >
          <circle cx="11" cy="11" r="7" />
          <path d="M21 21l-4.35-4.35" />
        </svg>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setOpen(true)}
          placeholder="Busca productos, kits o cómo usarlos…"
          className="w-full bg-transparent outline-none"
          style={{
            fontSize: "0.85rem",
            fontWeight: 300,
            color: "var(--bark)",
            letterSpacing: "0.01em",
          }}
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Limpiar búsqueda"
            style={{ color: "var(--warm-gray)", fontSize: "0.9rem", lineHeight: 1 }}
          >
            ×
          </button>
        )}
      </form>

      {showDrop && pos && createPortal(
        <div
          ref={dropRef}
          style={{
            position: "absolute",
            left: pos.left,
            width: pos.width,
            top: pos.top,
            background: "var(--cream)",
            border: "1px solid var(--parchment)",
            boxShadow: "0 24px 48px rgba(28, 25, 22, 0.12)",
            zIndex: 45,
            textAlign: "left",
            maxHeight: "420px",
            overflowY: "auto",
          }}
        >
          {results.length > 0 ? (
            <>
              {results.map(({ product }) => (
                <button
                  key={product.id}
                  type="button"
                  onClick={() => goToProduct(product.id)}
                  className="flex items-center gap-3 w-full text-left"
                  style={{
                    padding: "10px 14px",
                    background: "transparent",
                    borderBottom: "1px solid var(--parchment)",
                    cursor: "pointer",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = "var(--linen)")}
                  onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                >
                  {product.images[0] ? (
                    <img
                      src={imgSrc(product.images[0])}
                      alt={product.name}
                      loading="lazy"
                      decoding="async"
                      style={{
                        width: "40px",
                        height: "40px",
                        objectFit: "cover",
                        flexShrink: 0,
                        background: "var(--linen)",
                      }}
                    />
                  ) : (
                    <div style={{ width: "40px", height: "40px", flexShrink: 0 }}>
                      <ImagePlaceholder compact aspectRatio="1/1" />
                    </div>
                  )}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p
                      style={{
                        fontSize: "0.78rem",
                        color: "var(--bark)",
                        fontWeight: 500,
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {product.name}
                    </p>
                    <p
                      style={{
                        fontSize: "0.65rem",
                        color: "var(--warm-gray)",
                        letterSpacing: "0.08em",
                        textTransform: "uppercase",
                      }}
                    >
                      {product.brand} · {product.category}
                    </p>
                  </div>
                  {product.price != null && (
                    <span style={{ fontSize: "0.72rem", color: "var(--bark)", flexShrink: 0 }}>
                      ${product.price.toLocaleString("es-CL")}
                    </span>
                  )}
                </button>
              ))}
              <button
                type="button"
                onClick={goToCatalog}
                className="w-full text-center"
                style={{
                  padding: "10px",
                  fontSize: "0.65rem",
                  letterSpacing: "0.15em",
                  textTransform: "uppercase",
                  color: "var(--sage-dark)",
                  fontWeight: 600,
                  cursor: "pointer",
                  background: "transparent",
                }}
              >
                Ver todos los resultados
              </button>
            </>
          ) : (
            <div style={{ padding: "20px 16px", textAlign: "center" }}>
              <p style={{ fontSize: "0.8rem", color: "var(--warm-gray)", marginBottom: "10px" }}>
                No encontramos nada para &ldquo;{query}&rdquo;.
              </p>
              <a
                href="https://wa.me/56933160759"
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  fontSize: "0.68rem",
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  color: "var(--sage-dark)",
                  fontWeight: 600,
                }}
              >
                Resuelve tu duda por WhatsApp →
              </a>
            </div>
          )}
        </div>,
        document.body,
      )}
    </div>
  );
}
