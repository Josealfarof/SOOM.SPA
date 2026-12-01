"use client";

import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageHeader from "@/components/PageHeader";
import { imgSrc } from "@/lib/products";
import { useCart } from "@/context/CartContext";

const WHATSAPP_NUMBER = "56933160759";

export default function CarritoPage() {
  const { items, removeItem, setQty, total, clear } = useCart();

  const checkoutMessage = () => {
    const lines = items.map(
      (i) => `• ${i.name} (x${i.qty}) — $${(i.price * i.qty).toLocaleString("es-CL")}`
    );
    lines.push("", `Total: $${total.toLocaleString("es-CL")}`);
    return encodeURIComponent(
      `¡Hola SOOM! Quiero comprar estos productos:\n\n${lines.join("\n")}`
    );
  };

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
              <div style={{ border: "1px solid var(--parchment)", background: "var(--linen)" }}>
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-4"
                    style={{
                      padding: "16px 18px",
                      borderBottom: "1px solid var(--parchment)",
                      background: "var(--cream)",
                    }}
                  >
                    <div style={{ width: "64px", height: "64px", background: "var(--linen)", flexShrink: 0, overflow: "hidden" }}>
                      <img
                        src={imgSrc(item.image)}
                        alt={item.name}
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      />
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
                      </p>
                      <p style={{ fontSize: "0.72rem", color: "var(--warm-gray)", marginTop: "3px" }}>
                        ${item.price.toLocaleString("es-CL")} c/u
                      </p>
                    </div>

                    {/* Qty stepper */}
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <button
                        onClick={() => setQty(item.id, item.qty - 1)}
                        aria-label="Restar"
                        style={stepperBtnStyle}
                      >
                        −
                      </button>
                      <span style={{ fontSize: "0.8rem", color: "var(--bark)", minWidth: "18px", textAlign: "center" }}>
                        {item.qty}
                      </span>
                      <button
                        onClick={() => setQty(item.id, item.qty + 1)}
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
                      onClick={() => removeItem(item.id)}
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

                <a
                  href={`https://wa.me/${WHATSAPP_NUMBER}?text=${checkoutMessage()}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary block text-center"
                  style={{ background: "var(--sage-dark)", borderColor: "var(--sage-dark)", color: "white", padding: "16px", fontSize: "0.75rem", letterSpacing: "0.12em", textTransform: "uppercase", fontWeight: 600 }}
                >
                  Finalizar compra por WhatsApp
                </a>
                <p style={{ fontSize: "0.68rem", color: "var(--warm-gray)", textAlign: "center", marginTop: "12px", fontStyle: "italic" }}>
                  Muy pronto: pago en línea directo con link de pago.
                </p>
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
