"use client";

import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageHeader from "@/components/PageHeader";
import { CatalogSkeletonGrid, CatalogError } from "@/components/CatalogState";
import { imgSrc } from "@/lib/products";
import { useCatalog } from "@/lib/catalog";
import { ingredients, productsForIngredient } from "@/lib/ingredients";
import ImagePlaceholder from "@/components/ImagePlaceholder";

export default function IngredientesPage() {
  const { products, loading, error, reload } = useCatalog();
  return (
    <>
      <Navbar />

      <PageHeader
        eyebrow="Guía K-Beauty"
        title={
          <>
            Ingredientes
            <br />
            <em style={{ fontStyle: "italic", color: "var(--blush)" }}>Clave</em>
          </>
        }
        description="El skincare coreano está lleno de ingredientes fascinantes que no solo embellecen la piel, sino que también la cuidan en profundidad. Conoce sus beneficios, cómo actúan y qué productos SOOM los contienen."
      />

      <main style={{ background: "var(--cream)" }}>
        <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "70px 40px 110px" }}>
          {loading ? (
            <CatalogSkeletonGrid count={4} />
          ) : error ? (
            <CatalogError message={error} onRetry={reload} />
          ) : (
          <div className="flex flex-col" style={{ gap: "90px" }}>
            {ingredients.map((ingredient, i) => {
              const related = productsForIngredient(products, ingredient, 4);
              const heroImage = related[0]?.images[0];
              const reversed = i % 2 === 1;

              return (
                <section
                  key={ingredient.slug}
                  className={`flex flex-col items-center lg:flex-row ${reversed ? "lg:flex-row-reverse" : ""}`}
                  style={{ gap: "48px" }}
                >
                  {/* Image */}
                  <div
                    className="flex-shrink-0"
                    style={{
                      width: "100%",
                      maxWidth: "340px",
                      aspectRatio: "1 / 1",
                      borderRadius: "50%",
                      background: "var(--linen)",
                      border: "1px solid var(--parchment)",
                      overflow: "hidden",
                      position: "relative",
                      boxShadow: "0 24px 48px rgba(28,25,22,0.08)",
                    }}
                  >
                    {heroImage ? (
                      <img
                        src={imgSrc(heroImage)}
                        alt={ingredient.name}
                        loading="lazy"
                        decoding="async"
                        style={{
                          position: "absolute",
                          inset: 0,
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                        }}
                      />
                    ) : (
                      <span
                        style={{
                          position: "absolute",
                          inset: 0,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontFamily: "var(--font-display), serif",
                          fontSize: "72px",
                          color: "var(--parchment)",
                        }}
                      >
                        숨
                      </span>
                    )}
                    <span
                      style={{
                        position: "absolute",
                        top: "16px",
                        left: "16px",
                        width: "36px",
                        height: "36px",
                        borderRadius: "50%",
                        background: "var(--cream)",
                        border: "1px solid var(--parchment)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontFamily: "var(--font-display), serif",
                        fontSize: "0.95rem",
                        fontWeight: 600,
                        color: "var(--sage-dark)",
                      }}
                    >
                      {i + 1}
                    </span>
                  </div>

                  {/* Text */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p
                      style={{
                        fontSize: "0.6rem",
                        letterSpacing: "0.26em",
                        textTransform: "uppercase",
                        color: "var(--rose)",
                        fontWeight: 600,
                        marginBottom: "6px",
                      }}
                    >
                      {ingredient.subtitle}
                    </p>
                    <h2
                      style={{
                        fontFamily: "var(--font-display), 'Cormorant Garamond', serif",
                        fontSize: "clamp(26px, 3.4vw, 36px)",
                        fontWeight: 400,
                        color: "var(--bark)",
                        marginBottom: "16px",
                      }}
                    >
                      {ingredient.name}
                    </h2>

                    <p style={{ fontSize: "0.9rem", color: "var(--bark)", lineHeight: 1.8, fontWeight: 300, marginBottom: "18px" }}>
                      {ingredient.benefits}
                    </p>

                    <div style={{ marginBottom: "18px" }}>
                      <p style={{ fontSize: "0.62rem", letterSpacing: "0.18em", textTransform: "uppercase", color: "var(--sage-dark)", fontWeight: 700, marginBottom: "6px" }}>
                        ¿Cómo lo logra?
                      </p>
                      <p style={{ fontSize: "0.85rem", color: "var(--warm-gray)", lineHeight: 1.75, fontWeight: 300 }}>
                        {ingredient.howItWorks}
                      </p>
                    </div>

                    <div style={{ marginBottom: related.length > 0 ? "22px" : 0 }}>
                      <p style={{ fontSize: "0.62rem", letterSpacing: "0.18em", textTransform: "uppercase", color: "var(--sage-dark)", fontWeight: 700, marginBottom: "6px" }}>
                        Origen
                      </p>
                      <p style={{ fontSize: "0.85rem", color: "var(--warm-gray)", lineHeight: 1.75, fontWeight: 300 }}>
                        {ingredient.origin}
                      </p>
                    </div>

                    {related.length > 0 && (
                      <div style={{ borderTop: "1px solid var(--parchment)", paddingTop: "16px" }}>
                        <p style={{ fontSize: "0.58rem", letterSpacing: "0.18em", textTransform: "uppercase", color: "var(--warm-gray-light)", fontWeight: 600, marginBottom: "10px" }}>
                          Productos SOOM con {ingredient.name.toLowerCase()}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {related.map((product) => (
                            <Link
                              key={product.sku}
                              href={`/catalogo?producto=${product.sku}`}
                              className="flex items-center gap-2"
                              style={{
                                border: "1px solid var(--parchment)",
                                background: "var(--linen)",
                                padding: "5px 10px 5px 5px",
                                textDecoration: "none",
                              }}
                            >
                              <span style={{ width: "26px", height: "26px", flexShrink: 0, overflow: "hidden", background: "var(--cream)" }}>
                                {product.images[0] ? (
                                  <img
                                    src={imgSrc(product.images[0])}
                                    alt=""
                                    loading="lazy"
                                    decoding="async"
                                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                                  />
                                ) : (
                                  <ImagePlaceholder compact aspectRatio="1/1" />
                                )}
                              </span>
                              <span style={{ fontSize: "0.68rem", color: "var(--bark)", maxWidth: "160px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                {product.brand} · {product.name}
                              </span>
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </section>
              );
            })}
          </div>
          )}

          {/* Bottom note */}
          <div className="text-center mt-24 flex flex-col items-center gap-4">
            <span style={{ width: "1px", height: "48px", background: "var(--parchment)", display: "block" }} />
            <p style={{ fontSize: "0.8rem", color: "var(--warm-gray)", fontStyle: "italic", letterSpacing: "0.06em", maxWidth: "460px" }}>
              ¿Quieres armar tu rutina según estos ingredientes?{" "}
              <Link href="/guia-rutina" style={{ color: "var(--rose)", fontStyle: "normal", fontWeight: 600 }}>
                Mira la guía de rutina
              </Link>
              .
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
