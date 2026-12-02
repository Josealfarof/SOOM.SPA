"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageHeader from "@/components/PageHeader";
import { useCart } from "@/context/CartContext";
import { useCatalog } from "@/lib/catalog";
import {
  getOrder,
  simulateTestPayment,
  friendlyOrderError,
  type Order,
} from "@/lib/orders";

const PAY_URL_PREFIX = "soom_pay_url_";
const POLL_INTERVAL_MS = 5000;
const POLL_TOTAL_MS = 2 * 60 * 1000;

function clp(value: number): string {
  return `$${Math.round(value).toLocaleString("es-CL")}`;
}

function storedPayUrl(token: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.sessionStorage.getItem(`${PAY_URL_PREFIX}${token}`);
  } catch {
    return null;
  }
}

function useCountdown(target: string | null) {
  const [label, setLabel] = useState<string | null>(null);
  const [expired, setExpired] = useState(false);

  useEffect(() => {
    if (!target) return;
    const tick = () => {
      const diffMs = new Date(target).getTime() - Date.now();
      if (diffMs <= 0) {
        setLabel("00:00");
        setExpired(true);
        return;
      }
      const totalSec = Math.floor(diffMs / 1000);
      const m = Math.floor(totalSec / 60);
      const s = totalSec % 60;
      setLabel(`${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [target]);

  return { label, expired };
}

function formatReservedUntil(iso: string | null): string {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleTimeString("es-CL", {
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

export default function PedidoPage() {
  const { clear } = useCart();
  const { checkout } = useCatalog();
  const [token, setToken] = useState<string | null>(null);
  const [paymentId, setPaymentId] = useState<string | null>(null);
  const [returnStatus, setReturnStatus] = useState<
    "approved" | "rejected" | "cancelled" | "pending" | null
  >(null);
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [simulating, setSimulating] = useState(false);
  const [currentUrl, setCurrentUrl] = useState("");
  const clearedRef = useRef(false);
  const pollDeadlineRef = useRef<number | null>(null);

  // Parse query params from location.search (static export: no dynamic routes).
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const t = params.get("t");
    const pid = params.get("payment_id") ?? params.get("collection_id");
    const statusParam = params.get("status") ?? params.get("collection_status");
    const normalizedStatus =
      statusParam === "approved" ||
      statusParam === "rejected" ||
      statusParam === "cancelled" ||
      statusParam === "pending"
        ? statusParam
        : null;
    setToken(t);
    setPaymentId(pid);
    setReturnStatus(normalizedStatus);
    setCurrentUrl(window.location.href);
    if (pid || normalizedStatus === "approved" || normalizedStatus === "pending") {
      pollDeadlineRef.current = Date.now() + POLL_TOTAL_MS;
    }
  }, []);

  const load = useCallback(
    async (withPaymentId: string | null) => {
      if (!token) return;
      try {
        const fetched = await getOrder(token, withPaymentId);
        setOrder(fetched);
        setError(null);
      } catch (err) {
        setError(friendlyOrderError(err));
      } finally {
        setLoading(false);
      }
    },
    [token]
  );

  useEffect(() => {
    if (!token) {
      if (token === null) setLoading(false);
      return;
    }
    load(paymentId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  // Poll while pending and we just came back from a payment gateway redirect.
  useEffect(() => {
    if (!token) return;
    if (!paymentId && returnStatus !== "approved" && returnStatus !== "pending") return;
    if (!order || order.status !== "pending_payment") return;
    if (!pollDeadlineRef.current || Date.now() > pollDeadlineRef.current) return;

    const id = setTimeout(() => {
      load(paymentId);
    }, POLL_INTERVAL_MS);
    return () => clearTimeout(id);
  }, [token, paymentId, returnStatus, order, load]);

  // Clear the cart once the order is confirmed paid.
  useEffect(() => {
    if (!order) return;
    if (!clearedRef.current && ["paid", "ready", "delivered"].includes(order.status)) {
      clearedRef.current = true;
      clear();
    }
  }, [order, clear]);

  const countdown = useCountdown(
    order?.status === "pending_payment" ? order.reserved_until : null
  );

  async function handleSimulatePayment() {
    if (!token) return;
    setSimulating(true);
    try {
      const updated = await simulateTestPayment(token);
      setOrder(updated);
      setError(null);
    } catch (err) {
      setError(friendlyOrderError(err));
    } finally {
      setSimulating(false);
    }
  }

  const payUrl = token ? storedPayUrl(token) : null;

  if (!token) {
    return (
      <Shell>
        <p style={{ color: "var(--warm-gray)", fontSize: "0.9rem" }}>
          No encontramos información de pedido en este enlace.
        </p>
        <Link href="/catalogo" className="btn-primary" style={linkBtn}>
          Ir a la tienda
        </Link>
      </Shell>
    );
  }

  if (loading) {
    return (
      <Shell>
        <p style={{ color: "var(--warm-gray)", fontSize: "0.9rem" }}>Cargando tu pedido…</p>
      </Shell>
    );
  }

  if (error && !order) {
    return (
      <Shell>
        <p style={{ color: "var(--rose)", fontSize: "0.9rem", marginBottom: "16px" }}>{error}</p>
        <Link href="/carrito" className="btn-primary" style={linkBtn}>
          Volver al carrito
        </Link>
      </Shell>
    );
  }

  if (!order) return null;

  return (
    <Shell>
      {order.status === "pending_payment" ? (
        <>
          {returnStatus === "rejected" ? (
            <StatusBlock
              emoji="⚠️"
              title="Tu pago fue rechazado"
              description="Puedes intentar de nuevo con otro medio de pago."
            >
              {payUrl && (
                <a href={payUrl} className="btn-primary" style={linkBtn}>
                  Ir a pagar
                </a>
              )}
            </StatusBlock>
          ) : returnStatus === "cancelled" ? (
            <StatusBlock
              emoji="✕"
              title="Cancelaste el pago"
              description={`Tu pedido sigue reservado hasta ${formatReservedUntil(
                order.reserved_until
              )}.`}
            >
              {payUrl && (
                <a href={payUrl} className="btn-primary" style={linkBtn}>
                  Ir a pagar
                </a>
              )}
            </StatusBlock>
          ) : returnStatus === "pending" ? (
            <StatusBlock
              emoji="⏳"
              title="Estamos confirmando tu pago…"
              description={orderDeliverySummary(order)}
            >
              {countdown.label && !countdown.expired && (
                <p style={{ fontSize: "0.85rem", color: "var(--bark)", marginBottom: "8px" }}>
                  Tiempo restante para pagar: <strong>{countdown.label}</strong>
                </p>
              )}
            </StatusBlock>
          ) : (
            <StatusBlock emoji="⏳" title="Esperando tu pago" description={orderDeliverySummary(order)}>
              {countdown.label && !countdown.expired && (
                <p style={{ fontSize: "0.85rem", color: "var(--bark)", marginBottom: "18px" }}>
                  Tiempo restante para pagar: <strong>{countdown.label}</strong>
                </p>
              )}
              <div className="flex gap-3 flex-wrap justify-center">
                {payUrl && (
                  <a href={payUrl} className="btn-primary" style={linkBtn}>
                    Ir a pagar
                  </a>
                )}
                {checkout?.payments === "test" && (
                  <button
                    onClick={handleSimulatePayment}
                    disabled={simulating}
                    className="btn-sage"
                    style={{ ...linkBtn, opacity: simulating ? 0.6 : 1 }}
                  >
                    {simulating ? "Procesando..." : "Simular pago aprobado (modo prueba)"}
                  </button>
                )}
              </div>
            </StatusBlock>
          )}
          <p
            style={{
              textAlign: "center",
              fontSize: "0.8rem",
              color: "var(--warm-gray)",
              marginTop: "24px",
            }}
          >
            Pedido #{order.number}
          </p>
          <OrderSummary order={order} />
        </>
      ) : order.status === "expired" ? (
        <StatusBlock
          emoji="⌛"
          title="El tiempo para pagar venció y liberamos los productos"
          description="Puedes volver al carrito y generar un nuevo pedido."
        >
          <Link href="/carrito" className="btn-primary" style={linkBtn}>
            Volver al carrito
          </Link>
        </StatusBlock>
      ) : order.status === "cancelled" ? (
        <StatusBlock emoji="✕" title="Pedido cancelado" description="Si tienes dudas, contáctanos.">
          <Link href="/catalogo" className="btn-primary" style={linkBtn}>
            Ir a la tienda
          </Link>
        </StatusBlock>
      ) : (
        <StatusBlock
          emoji="✓"
          title="¡Gracias! Recibimos tu pago"
          description={`Pedido #${order.number}`}
        >
          <OrderSummary order={order} />
        </StatusBlock>
      )}

      {error && order && (
        <p style={{ fontSize: "0.72rem", color: "var(--rose)", marginTop: "16px" }}>{error}</p>
      )}

      <div
        style={{
          marginTop: "36px",
          paddingTop: "20px",
          borderTop: "1px solid var(--parchment)",
          fontSize: "0.72rem",
          color: "var(--warm-gray)",
        }}
      >
        <p>Guarda este enlace para revisar tu pedido:</p>
        <p style={{ wordBreak: "break-all", color: "var(--sage-dark)", marginTop: "4px" }}>
          {currentUrl}
        </p>
      </div>
    </Shell>
  );
}

function orderDeliverySummary(order: Order): string {
  if (order.delivery_method === "pickup") {
    return order.pickup_branch
      ? `Retiras en ${order.pickup_branch}.`
      : "Retiro en tienda.";
  }
  if (order.delivery_method === "starken") {
    return "Envío a regiones por Starken (pagas el envío al recibir).";
  }
  return "Despacho a domicilio.";
}

function OrderSummary({ order }: { order: Order }) {
  return (
    <div style={{ textAlign: "left", marginTop: "8px" }}>
      <div style={{ border: "1px solid var(--parchment)", background: "var(--linen)", marginBottom: "20px" }}>
        {order.items.map((item, idx) => (
          <div
            key={`${item.sku}-${idx}`}
            className="flex items-center justify-between gap-3"
            style={{ padding: "10px 16px", borderBottom: "1px solid var(--parchment)", background: "var(--cream)" }}
          >
            <div style={{ minWidth: 0 }}>
              <p style={{ fontSize: "0.8rem", color: "var(--bark)" }}>
                {item.name}
                {item.variant ? ` · ${item.variant}` : ""}
              </p>
              <p style={{ fontSize: "0.68rem", color: "var(--warm-gray)" }}>x{item.quantity}</p>
            </div>
            <span style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--bark)" }}>
              {clp(item.unit_price * item.quantity)}
            </span>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-2" style={{ marginBottom: "20px" }}>
        <div className="flex items-center justify-between">
          <span style={{ fontSize: "0.78rem", color: "var(--warm-gray)" }}>Subtotal</span>
          <span style={{ fontSize: "0.82rem", color: "var(--bark)" }}>{clp(order.subtotal)}</span>
        </div>
        <div className="flex items-center justify-between">
          <span style={{ fontSize: "0.78rem", color: "var(--warm-gray)" }}>Envío</span>
          <span style={{ fontSize: "0.82rem", color: "var(--bark)" }}>
            {order.delivery_method === "starken" ? "Por pagar" : clp(order.shipping_cost)}
          </span>
        </div>
        <div className="flex items-center justify-between" style={{ paddingTop: "8px", borderTop: "1px solid var(--parchment)" }}>
          <span style={{ fontSize: "0.85rem", color: "var(--bark)", fontWeight: 500 }}>Total</span>
          <span style={{ fontFamily: "var(--font-display), serif", fontSize: "1.4rem", color: "var(--bark)" }}>
            {clp(order.total)}
          </span>
        </div>
      </div>

      <p style={{ fontSize: "0.82rem", color: "var(--bark)" }}>
        {order.delivery_method === "pickup" &&
          "Te avisaremos cuando esté listo para retirar."}
        {order.delivery_method === "starken" &&
          (order.tracking_code
            ? `Código de seguimiento: ${order.tracking_code}`
            : "Te enviaremos el número de seguimiento.")}
        {order.delivery_method === "local" && "Coordinaremos la entrega a domicilio."}
      </p>
    </div>
  );
}

function StatusBlock({
  emoji,
  title,
  description,
  children,
}: {
  emoji: string;
  title: string;
  description?: string;
  children?: React.ReactNode;
}) {
  return (
    <div style={{ textAlign: "center" }}>
      <span style={{ fontSize: "48px", display: "block", marginBottom: "16px" }}>{emoji}</span>
      <h2
        style={{
          fontFamily: "var(--font-display), serif",
          fontSize: "1.8rem",
          color: "var(--bark)",
          marginBottom: "10px",
        }}
      >
        {title}
      </h2>
      {description && (
        <p style={{ color: "var(--warm-gray)", fontSize: "0.85rem", marginBottom: "20px" }}>
          {description}
        </p>
      )}
      {children}
    </div>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      <PageHeader eyebrow="Pedido" title="Estado de tu pedido" />
      <main style={{ background: "var(--cream)", minHeight: "50vh" }}>
        <div style={{ maxWidth: "640px", margin: "0 auto", padding: "60px 40px 110px" }}>
          {children}
        </div>
      </main>
      <Footer />
    </>
  );
}

const linkBtn: React.CSSProperties = {
  background: "var(--sage-dark)",
  borderColor: "var(--sage-dark)",
  color: "white",
  display: "inline-flex",
};
