"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageHeader from "@/components/PageHeader";
import { imgSrc } from "@/lib/products";
import { useCatalog } from "@/lib/catalog";
import { useCart } from "@/context/CartContext";
import ImagePlaceholder from "@/components/ImagePlaceholder";

const WHATSAPP_NUMBER = "56933160759";

export default function CarritoPage() {
  const { items, removeItem, setQty, total, clear } = useCart();
  const { products, checkout, loading } = useCatalog();
  const [notice, setNotice] = useState<string | null>(null);

  // Revalidate cart items against the fresh catalog: drop removed
  // products, clamp quantities to live stock, and flag price changes.
  useEffect(() => {
    if (loading || products.length === 0 || items.length === 0) return;
    const changes: string[] = [];

    for (const item of items) {
      const product = products.find((p) => p.sku === item.sku);
      if (!product) {
        changes.push(`"${item.name}" ya no está disponible y fue quitado del carrito.`);
        removeItem(item.sku, item.variantId);
        continue;
      }
      const stock = item.variantId
        ? product.variants?.find((v) => v.id === item.variantId)?.stock ?? 0
        : product.stock ?? Infinity;
      if (stock <= 0) {
        changes.push(`"${item.name}" está agotado y fue quitado del carrito.`);
        removeItem(item.sku, item.variantId);
        continue;
      }
      if (item.qty > stock) {
        changes.push(`Ajustamos la cantidad de "${item.name}" a ${stock} disponibles.`);
        setQty(item.sku, stock, item.variantId);
      }
      if (product.price != null && product.price !== item.price) {
        changes.push(`El precio de "${item.name}" cambió a $${product.price.toLocaleString("es-CL")}.`);
      }
    }

    if (changes.length > 0) setNotice(changes.join(" "));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, products]);

  const checkoutMessage = () => {
    const lines = items.map(
      (i) =>
        `• ${i.name}${i.variantName ? ` (${i.variantName})` : ""} [${i.sku}] (x${i.qty}) — $${(i.price * i.qty).toLocaleString("es-CL")}`
    );
    lines.push("", `Total: $${total.toLocaleString("es-CL")}`);
    return encodeURIComponent(
      `¡Hola SOOM! Quiero comprar estos productos:\n\n${lines.join("\n")}`
    );
  };

  const whatsappNumber = checkout?.whatsapp ?? WHATSAPP_NUMBER;
  const paymentsEnabled = !!checkout?.payments;

  return (
    <>
      <Navbar />

      <PageHeader eyebrow="Tu selección" title="Carrito" />

      <main style={{ background: "var(--cream)", minHeight: "50vh" }}>
        <div style={{ maxWidth: "900px", margin: "0 auto", padding: "60px 40px 110px" }}>
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-5 py-16 text-center">
              <span
                style={{
                  fontFamily: "var(--font-display), serif",
                  fontSize: "72px",
                  color: "var(--parchment)",
                  fontWeight: 300,
                }}
              >
                숨
              </span>
              <p style={{ color: "var(--warm-gray)", fontSize: "0.9rem" }}>
                Tu carrito está vacío.
              </p>
              <div className="flex gap-4">
                <Link href="/catalogo" className="btn-primary text-xs py-3 px-7"
                  style={{ background: "var(--sage-dark)", borderColor: "var(--sage-dark)", color: "white" }}
                >
                  Ir a la tienda
                </Link>
                <Link href="/guia-rutina" className="btn-primary text-xs py-3 px-7"
                  style={{ background: "transparent", border: "1px solid var(--sage-dark)", color: "var(--sage-dark)" }}
                >
                  Ver guía de rutina
                </Link>
              </div>
            </div>
          ) : (
            <>
              {notice && (
                <div
                  style={{
                    background: "var(--linen)",
                    border: "1px solid var(--blush)",
                    padding: "12px 16px",
                    marginBottom: "20px",
                    fontSize: "0.78rem",
                    color: "var(--bark)",
                  }}
                >
                  {notice}
                </div>
              )}
              <div style={{ border: "1px solid var(--parchment)", background: "var(--linen)" }}>
                {items.map((item) => (
                  <div
                    key={`${item.sku}::${item.variantId ?? ""}`}
                    className="flex items-center gap-4"
                    style={{
                      padding: "16px 18px",
                      borderBottom: "1px solid var(--parchment)",
                      background: "var(--cream)",
                    }}
                  >
                    <div style={{ width: "64px", height: "64px", background: "var(--linen)", flexShrink: 0, overflow: "hidden" }}>
                      {item.image ? (
                        <img
                          src={imgSrc(item.image)}
                          alt={item.name}
                          loading="lazy"
                          decoding="async"
                          style={{ width: "100%", height: "100%", objectFit: "cover" }}
                        />
                      ) : (
                        <ImagePlaceholder compact aspectRatio="1/1" />
                      )}
                    </div>

                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontSize: "0.58rem", letterSpacing: "0.18em", textTransform: "uppercase", color: "var(--blush)", fontWeight: 600, marginBottom: "3px" }}>
                        {item.brand}
                      </p>
                      <p
                        style={{
                          fontSize: "0.85rem",
                          color: "var(--bark)",
                          fontWeight: 500,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                        title={item.name}
                      >
                        {item.name}
                        {item.variantName ? ` · ${item.variantName}` : ""}
                      </p>
                      <p style={{ fontSize: "0.72rem", color: "var(--warm-gray)", marginTop: "3px" }}>
                        ${item.price.toLocaleString("es-CL")} c/u
                      </p>
                    </div>

                    {/* Qty stepper */}
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <button
                        onClick={() => setQty(item.sku, item.qty - 1, item.variantId)}
                        aria-label="Restar"
                        style={stepperBtnStyle}
                      >
                        −
                      </button>
                      <span style={{ fontSize: "0.8rem", color: "var(--bark)", minWidth: "18px", textAlign: "center" }}>
                        {item.qty}
                      </span>
                      <button
                        onClick={() => setQty(item.sku, item.qty + 1, item.variantId)}
                        aria-label="Sumar"
                        style={stepperBtnStyle}
                      >
                        +
                      </button>
                    </div>

                    <span style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--bark)", flexShrink: 0, minWidth: "80px", textAlign: "right" }}>
                      ${(item.price * item.qty).toLocaleString("es-CL")}
                    </span>

                    <button
                      onClick={() => removeItem(item.sku, item.variantId)}
                      aria-label={`Quitar ${item.name}`}
                      style={{ color: "var(--warm-gray)", fontSize: "1.1rem", lineHeight: 1, flexShrink: 0, background: "none", border: "none", cursor: "pointer" }}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between mt-4">
                <button
                  onClick={clear}
                  style={{
                    fontSize: "0.65rem",
                    letterSpacing: "0.12em",
                    textTransform: "uppercase",
                    color: "var(--warm-gray)",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                  }}
                >
                  Vaciar carrito
                </button>
                <Link href="/catalogo" style={{ fontSize: "0.65rem", letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--sage-dark)", fontWeight: 600 }}>
                  Seguir comprando
                </Link>
              </div>

              {/* Totals + checkout */}
              <div style={{ marginTop: "40px", paddingTop: "28px", borderTop: "1px solid var(--parchment)" }}>
                <div className="flex items-center justify-between mb-8">
                  <span style={{ fontSize: "0.9rem", color: "var(--bark)", fontWeight: 500 }}>Total</span>
                  <span style={{ fontFamily: "var(--font-display), serif", fontSize: "1.8rem", color: "var(--bark)" }}>
                    ${total.toLocaleString("es-CL")}
                  </span>
                </div>

                {paymentsEnabled ? (
                  <>
                    <Link
                      href="/checkout/"
                      className="btn-primary block text-center"
                      style={{ background: "var(--sage-dark)", borderColor: "var(--sage-dark)", color: "white", padding: "16px", fontSize: "0.75rem", letterSpacing: "0.12em", textTransform: "uppercase", fontWeight: 600 }}
                    >
                      Continuar con la compra
                    </Link>
                    <a
                      href={`https://wa.me/${whatsappNumber.replace(/\D/g, "")}?text=${checkoutMessage()}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ display: "block", textAlign: "center", fontSize: "0.72rem", color: "var(--warm-gray)", marginTop: "14px" }}
                    >
                      ¿Dudas? Escríbenos por WhatsApp
                    </a>
                  </>
                ) : (
                  <>
                    <a
                      href={`https://wa.me/${whatsappNumber.replace(/\D/g, "")}?text=${checkoutMessage()}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-primary block text-center"
                      style={{ background: "var(--sage-dark)", borderColor: "var(--sage-dark)", color: "white", padding: "16px", fontSize: "0.75rem", letterSpacing: "0.12em", textTransform: "uppercase", fontWeight: 600 }}
                    >
                      Finalizar compra por WhatsApp
                    </a>
                    <p style={{ fontSize: "0.68rem", color: "var(--warm-gray)", textAlign: "center", marginTop: "12px", fontStyle: "italic" }}>
                      Muy pronto podrás pagar en línea.
                    </p>
                  </>
                )}
              </div>
            </>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}

const stepperBtnStyle: React.CSSProperties = {
  width: "24px",
  height: "24px",
  border: "1px solid var(--parchment)",
  background: "var(--linen)",
  color: "var(--bark)",
  cursor: "pointer",
  fontSize: "0.85rem",
  lineHeight: 1,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
};
