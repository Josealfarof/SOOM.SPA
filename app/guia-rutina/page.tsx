"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageHeader from "@/components/PageHeader";
import ProductModal from "@/components/ProductModal";
import { CatalogSkeletonGrid, CatalogError } from "@/components/CatalogState";
import { imgSrc, Product } from "@/lib/products";
import { useCatalog } from "@/lib/catalog";
import { buildRoutineTable, routineSteps, RoutineSkinType } from "@/lib/routine";
import { useCart } from "@/context/CartContext";
import ImagePlaceholder from "@/components/ImagePlaceholder";

const SKIN_SWATCH: Record<RoutineSkinType, string> = {
  Seca: "linear-gradient(135deg, #B98A5F 0%, #D3A97E 100%)",
  Grasa: "linear-gradient(135deg, #C9A574 0%, #E8C9A0 55%, #F7E7CC 100%)",
  Sensible: "linear-gradient(135deg, #D89C90 0%, #F0C9C0 100%)",
  Madura: "linear-gradient(135deg, #A8794F 0%, #CBA077 100%)",
};

const SKIN_DESCRIPTION: Record<RoutineSkinType, string> = {
  Seca: "Opaca y tirante, con descamación. Prioriza hidratación profunda.",
  Grasa: "Brillante, con poros abiertos. Prioriza control de sebo y ligereza.",
  Sensible: "Rojiza y reactiva. Prioriza fórmulas calmantes, sin fragancia.",
  Madura: "Pérdida de firmeza y líneas de expresión. Prioriza antiage.",
};

export default function GuiaRutinaPage() {
  const { products, loading, error, reload } = useCatalog();
  const routineTable = buildRoutineTable(products);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const { addItem, addItems } = useCart();
  const [justAdded, setJustAdded] = useState<string | null>(null);

  const flash = (key: string) => {
    setJustAdded(key);
    window.setTimeout(() => setJustAdded((cur) => (cur === key ? null : cur)), 1400);
  };

  return (
    <>
      <Navbar />

      <PageHeader
        eyebrow="5 Pasos · Para tu tipo de piel"
        title={
          <>
            Guía de
            <br />
            <em style={{ fontStyle: "italic", color: "var(--blush)" }}>Rutina Básica</em>
          </>
        }
        description="Limpiador, tónico, suero, crema y protector solar — elegidos para cada tipo de piel. Revisa cada producto o agrega la rutina completa a tu carrito con un clic."
      />

      <main style={{ background: "var(--cream)", minHeight: "60vh" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "60px 40px 110px" }}>
          {loading ? (
            <CatalogSkeletonGrid count={5} />
          ) : error ? (
            <CatalogError message={error} onRetry={reload} />
          ) : (
          <>
          {/* ── Desktop table ─────────────────────────────────── */}
          <div className="hidden lg:block">
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "200px repeat(5, 1fr)",
                border: "1px solid var(--parchment)",
                background: "var(--linen)",
              }}
            >
              {/* Header row */}
              <div style={headerCellStyle} />
              {routineSteps.map((step) => (
                <div key={step.key} style={headerCellStyle}>
                  {step.label}
                </div>
              ))}

              {/* Body rows */}
              {routineTable.map((row) => {
                const validProducts = row.products.filter((p): p is Product => !!p);
                const rowTotal = validProducts.reduce((sum, p) => sum + (p.price ?? 0), 0);
                return (
                  <div key={row.skin} style={{ display: "contents" }}>
                    {/* Skin type cell */}
                    <div
                      style={{
                        background: "var(--cream)",
                        padding: "20px 16px",
                        borderTop: "1px solid var(--parchment)",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: "10px",
                        textAlign: "center",
                      }}
                    >
                      <span
                        style={{
                          display: "block",
                          width: "48px",
                          height: "48px",
                          borderRadius: "50%",
                          background: SKIN_SWATCH[row.skin],
                          border: "1px solid rgba(188,140,116,0.3)",
                        }}
                      />
                      <span
                        style={{
                          fontSize: "0.72rem",
                          letterSpacing: "0.14em",
                          textTransform: "uppercase",
                          fontWeight: 700,
                          color: "var(--bark)",
                        }}
                      >
                        {row.skin}
                      </span>
                      <button
                        onClick={() => {
                          addItems(validProducts);
                          flash(row.skin);
                        }}
                        disabled={validProducts.length === 0}
                        style={addRoutineBtnStyle}
                      >
                        {justAdded === row.skin ? "Agregado ✓" : "+ Agregar rutina"}
                      </button>
                      {rowTotal > 0 && (
                        <span style={{ fontSize: "0.65rem", color: "var(--warm-gray)" }}>
                          ${rowTotal.toLocaleString("es-CL")}
                        </span>
                      )}
                    </div>

                    {/* Product cells */}
                    {row.products.map((product, i) => (
                      <RoutineCell
                        key={`${row.skin}-${routineSteps[i].key}`}
                        product={product}
                        onView={() => product && setSelectedProduct(product)}
                        onAdd={() => {
                          if (!product) return;
                          addItem(product);
                          flash(`${row.skin}-${routineSteps[i].key}`);
                        }}
                        added={justAdded === `${row.skin}-${routineSteps[i].key}`}
                      />
                    ))}
                  </div>
                );
              })}
            </div>
          </div>

          {/* ── Mobile / tablet cards ─────────────────────────── */}
          <div className="lg:hidden flex flex-col gap-10">
            {routineTable.map((row) => {
              const validProducts = row.products.filter((p): p is Product => !!p);
              const rowTotal = validProducts.reduce((sum, p) => sum + (p.price ?? 0), 0);
              return (
                <div
                  key={row.skin}
                  style={{
                    border: "1px solid var(--parchment)",
                    background: "var(--linen)",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "12px",
                      padding: "18px 18px",
                      background: "var(--cream)",
                      borderBottom: "1px solid var(--parchment)",
                    }}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        style={{
                          display: "block",
                          width: "40px",
                          height: "40px",
                          borderRadius: "50%",
                          flexShrink: 0,
                          background: SKIN_SWATCH[row.skin],
                          border: "1px solid rgba(188,140,116,0.3)",
                        }}
                      />
                      <div>
                        <p
                          style={{
                            fontSize: "0.78rem",
                            letterSpacing: "0.12em",
                            textTransform: "uppercase",
                            fontWeight: 700,
                            color: "var(--bark)",
                          }}
                        >
                          Piel {row.skin}
                        </p>
                        <p style={{ fontSize: "0.68rem", color: "var(--warm-gray)", maxWidth: "220px" }}>
                          {SKIN_DESCRIPTION[row.skin]}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        addItems(validProducts);
                        flash(row.skin);
                      }}
                      disabled={validProducts.length === 0}
                      style={{ ...addRoutineBtnStyle, flexShrink: 0 }}
                    >
                      {justAdded === row.skin ? "Agregado ✓" : "+ Rutina"}
                    </button>
                  </div>

                  <div>
                    {row.products.map((product, i) => (
                      <MobileRoutineRow
                        key={`${row.skin}-${routineSteps[i].key}`}
                        label={routineSteps[i].label}
                        product={product}
                        onView={() => product && setSelectedProduct(product)}
                        onAdd={() => {
                          if (!product) return;
                          addItem(product);
                          flash(`${row.skin}-${routineSteps[i].key}`);
                        }}
                        added={justAdded === `${row.skin}-${routineSteps[i].key}`}
                      />
                    ))}
                  </div>

                  {rowTotal > 0 && (
                    <div
                      style={{
                        padding: "12px 18px",
                        textAlign: "right",
                        fontSize: "0.7rem",
                        color: "var(--warm-gray)",
                      }}
                    >
                      Total rutina: <strong style={{ color: "var(--bark)" }}>${rowTotal.toLocaleString("es-CL")}</strong>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Bottom note */}
          <div className="text-center mt-20 flex flex-col items-center gap-4">
            <span style={{ width: "1px", height: "48px", background: "var(--parchment)", display: "block" }} />
            <p
              style={{
                fontSize: "0.8rem",
                color: "var(--warm-gray)",
                fontStyle: "italic",
                letterSpacing: "0.06em",
                maxWidth: "460px",
              }}
            >
              ¿No estás segura de tu tipo de piel?{" "}
              <a href="/conoce-tu-piel" style={{ color: "var(--rose)", fontStyle: "normal", fontWeight: 600 }}>
                Descúbrelo aquí
              </a>
              .
            </p>
          </div>
          </>
          )}
        </div>
      </main>

      <Footer />

      {selectedProduct && (
        <ProductModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
      )}
    </>
  );
}

// ── Desktop cell ────────────────────────────────────────────────────────────

function RoutineCell({
  product,
  onView,
  onAdd,
  added,
}: {
  product: Product | null;
  onView: () => void;
  onAdd: () => void;
  added: boolean;
}) {
  return (
    <div
      style={{
        background: "var(--cream)",
        borderTop: "1px solid var(--parchment)",
        borderLeft: "1px solid var(--parchment)",
        padding: "16px 12px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "8px",
        textAlign: "center",
      }}
    >
      {product ? (
        <>
          <div
            style={{
              width: "64px",
              height: "64px",
              background: "var(--linen)",
              overflow: "hidden",
              flexShrink: 0,
            }}
          >
            {product.images[0] ? (
              <img
                src={imgSrc(product.images[0])}
                alt={product.name}
                loading="lazy"
                decoding="async"
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            ) : (
              <ImagePlaceholder compact aspectRatio="1/1" />
            )}
          </div>
          <p
            style={{
              fontSize: "0.68rem",
              color: "var(--bark)",
              lineHeight: 1.35,
              fontWeight: 500,
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}
            title={product.name}
          >
            {product.name}
          </p>
          {product.price != null && (
            <span style={{ fontSize: "0.68rem", color: "var(--warm-gray)" }}>
              ${product.price.toLocaleString("es-CL")}
            </span>
          )}
          <div className="flex gap-2 mt-1">
            <button onClick={onView} style={cellBtnStyle}>
              Ver
            </button>
            <button onClick={onAdd} style={{ ...cellBtnStyle, ...(added ? cellBtnAddedStyle : {}) }}>
              {added ? "✓" : "+ Carrito"}
            </button>
          </div>
        </>
      ) : (
        <span style={{ fontSize: "0.68rem", color: "var(--warm-gray-light)" }}>—</span>
      )}
    </div>
  );
}

// ── Mobile row ──────────────────────────────────────────────────────────────

function MobileRoutineRow({
  label,
  product,
  onView,
  onAdd,
  added,
}: {
  label: string;
  product: Product | null;
  onView: () => void;
  onAdd: () => void;
  added: boolean;
}) {
  return (
    <div
      className="flex items-center gap-3"
      style={{ padding: "12px 18px", borderTop: "1px solid var(--parchment)" }}
    >
      <span
        style={{
          fontSize: "0.6rem",
          letterSpacing: "0.14em",
          textTransform: "uppercase",
          color: "var(--warm-gray)",
          fontWeight: 700,
          width: "62px",
          flexShrink: 0,
        }}
      >
        {label}
      </span>

      {product ? (
        <>
          <div style={{ width: "40px", height: "40px", background: "var(--linen)", flexShrink: 0, overflow: "hidden" }}>
            {product.images[0] ? (
              <img
                src={imgSrc(product.images[0])}
                alt={product.name}
                loading="lazy"
                decoding="async"
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            ) : (
              <ImagePlaceholder compact aspectRatio="1/1" />
            )}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p
              style={{
                fontSize: "0.72rem",
                color: "var(--bark)",
                fontWeight: 500,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {product.name}
            </p>
            {product.price != null && (
              <p style={{ fontSize: "0.65rem", color: "var(--warm-gray)" }}>
                ${product.price.toLocaleString("es-CL")}
              </p>
            )}
          </div>
          <div className="flex gap-2 flex-shrink-0">
            <button onClick={onView} style={cellBtnStyle}>
              Ver
            </button>
            <button onClick={onAdd} style={{ ...cellBtnStyle, ...(added ? cellBtnAddedStyle : {}) }}>
              {added ? "✓" : "+"}
            </button>
          </div>
        </>
      ) : (
        <span style={{ fontSize: "0.68rem", color: "var(--warm-gray-light)" }}>—</span>
      )}
    </div>
  );
}

// ── Shared styles ─────────────────────────────────────────────────────────

const headerCellStyle: React.CSSProperties = {
  padding: "16px 12px",
  fontSize: "0.62rem",
  letterSpacing: "0.18em",
  textTransform: "uppercase",
  fontWeight: 700,
  color: "var(--bark)",
  textAlign: "center",
};

const cellBtnStyle: React.CSSProperties = {
  fontSize: "0.6rem",
  letterSpacing: "0.06em",
  textTransform: "uppercase",
  fontWeight: 600,
  color: "var(--sage-dark)",
  background: "transparent",
  border: "1px solid var(--sage-dark)",
  padding: "5px 9px",
  cursor: "pointer",
  whiteSpace: "nowrap",
};

const cellBtnAddedStyle: React.CSSProperties = {
  background: "var(--sage-dark)",
  color: "white",
};

const addRoutineBtnStyle: React.CSSProperties = {
  fontSize: "0.62rem",
  letterSpacing: "0.08em",
  textTransform: "uppercase",
  fontWeight: 700,
  color: "white",
  background: "var(--sage-dark)",
  border: "none",
  padding: "8px 12px",
  cursor: "pointer",
  whiteSpace: "nowrap",
};
