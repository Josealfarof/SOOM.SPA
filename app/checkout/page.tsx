"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageHeader from "@/components/PageHeader";
import { useCatalog } from "@/lib/catalog";
import { useCart } from "@/context/CartContext";
import {
  CHILE_REGIONS,
  createOrder,
  friendlyOrderError,
  OrderApiError,
  type DeliveryMethod,
} from "@/lib/orders";

const FORM_STORAGE_KEY = "soom_checkout_form_v1";
const PAY_URL_PREFIX = "soom_pay_url_";

interface FormState {
  name: string;
  email: string;
  phone: string;
  rut: string;
  method: DeliveryMethod;
  branchId: string;
  street: string;
  comuna: string;
  notes: string;
  region: string;
  starkenAddress: string;
  accepted: boolean;
}

const DEFAULT_FORM: FormState = {
  name: "",
  email: "",
  phone: "",
  rut: "",
  method: "pickup",
  branchId: "",
  street: "",
  comuna: "Antofagasta",
  notes: "",
  region: "Antofagasta",
  starkenAddress: "",
  accepted: false,
};

function clp(value: number): string {
  return `$${Math.round(value).toLocaleString("es-CL")}`;
}

function paymentButtonLabel(payments: "mercadopago" | "tuu" | "test" | null | undefined): string {
  switch (payments) {
    case "tuu":
      return "Pagar con Webpay";
    case "test":
      return "Confirmar pedido (pago de prueba)";
    case "mercadopago":
    default:
      return "Pagar con Mercado Pago";
  }
}

function loadForm(): FormState {
  if (typeof window === "undefined") return DEFAULT_FORM;
  try {
    const raw = window.sessionStorage.getItem(FORM_STORAGE_KEY);
    if (!raw) return DEFAULT_FORM;
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_FORM, ...parsed };
  } catch {
    return DEFAULT_FORM;
  }
}

export default function CheckoutPage() {
  const router = useRouter();
  const { items, total, setQty, removeItem } = useCart();
  const { products, checkout, loading: catalogLoading } = useCatalog();

  const [form, setForm] = useState<FormState>(DEFAULT_FORM);
  const [hydrated, setHydrated] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [stockIssue, setStockIssue] = useState<{
    sku: string;
    available: number;
  } | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    setForm(loadForm());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.sessionStorage.setItem(FORM_STORAGE_KEY, JSON.stringify(form));
    } catch {
      // ignore
    }
  }, [form, hydrated]);

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const hasPickup = (checkout?.pickup?.length ?? 0) > 0;
  const localEnabled = !!checkout?.local_delivery?.enabled;
  const starkenEnabled = !!checkout?.starken?.enabled;
  const isTuuPayments = checkout?.payments === "tuu";
  const isTuuTestMode = isTuuPayments && !!checkout?.payments_test;

  const shippingCost = useMemo(() => {
    if (form.method === "pickup") return 0;
    if (form.method === "local") return checkout?.local_delivery?.fee ?? 0;
    return 0; // starken: por pagar
  }, [form.method, checkout]);

  const grandTotal = total + shippingCost;

  function validate(): boolean {
    const errs: Record<string, string> = {};
    if (!form.name.trim()) errs.name = "Ingresa tu nombre.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
      errs.email = "Correo no válido.";
    const digits = form.phone.replace(/\D/g, "");
    if (digits.length < 8) errs.phone = "Teléfono no válido.";

    if (form.method === "pickup" && hasPickup && !form.branchId) {
      errs.branchId = "Elige una tienda para retirar.";
    }
    if (form.method === "local") {
      if (!form.street.trim()) errs.street = "Ingresa calle y número.";
      if (!form.comuna.trim()) errs.comuna = "Ingresa la comuna.";
    }
    if (form.method === "starken") {
      if (!form.region.trim()) errs.region = "Elige una región.";
      if (!form.comuna.trim()) errs.comuna = "Ingresa la comuna o ciudad.";
      if (!form.starkenAddress.trim())
        errs.starkenAddress = "Ingresa la dirección o sucursal Starken.";
    }
    if (!form.accepted) errs.accepted = "Debes aceptar el uso de tus datos.";

    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleSubmit() {
    setErrorMsg(null);
    setStockIssue(null);
    if (!validate()) return;
    if (items.length === 0) return;

    setSubmitting(true);
    try {
      const delivery =
        form.method === "pickup"
          ? { method: "pickup" as const, branch_id: form.branchId || undefined }
          : form.method === "local"
          ? {
              method: "local" as const,
              street: form.street.trim(),
              comuna: form.comuna.trim(),
              notes: form.notes.trim() || undefined,
            }
          : {
              method: "starken" as const,
              region: form.region.trim(),
              comuna: form.comuna.trim(),
              street: form.starkenAddress.trim(),
              notes: form.notes.trim() || undefined,
            };

      const orderItems = items.map((item) => {
        const product = products.find((p) => p.sku === item.sku);
        return {
          product_id: item.productId ?? product?.erpId ?? "",
          variant_id: item.variantId,
          quantity: item.qty,
        };
      });

      const result = await createOrder({
        customer: {
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          rut: form.rut.trim() || undefined,
        },
        delivery,
        items: orderItems,
        return_url: `${window.location.origin}/pedido/`,
      });

      if (result.pay_url) {
        try {
          window.sessionStorage.setItem(
            `${PAY_URL_PREFIX}${result.order.token}`,
            result.pay_url
          );
        } catch {
          // ignore
        }
        window.location.href = result.pay_url;
        return;
      }

      if (result.payments === "test") {
        router.push(`/pedido/?t=${encodeURIComponent(result.order.token)}`);
        return;
      }

      router.push(`/pedido/?t=${encodeURIComponent(result.order.token)}`);
    } catch (err) {
      if (err instanceof OrderApiError && err.code === "insufficient_stock") {
        setStockIssue({ sku: err.detail ?? "", available: err.available ?? 0 });
      }
      setErrorMsg(friendlyOrderError(err));
    } finally {
      setSubmitting(false);
    }
  }

  const stockIssueProduct = stockIssue
    ? items.find((i) => i.sku === stockIssue.sku)
    : null;

  if (items.length === 0) {
    return (
      <>
        <Navbar />
        <PageHeader eyebrow="Checkout" title="Finalizar compra" />
        <main style={{ background: "var(--cream)", minHeight: "40vh" }}>
          <div
            style={{
              maxWidth: "640px",
              margin: "0 auto",
              padding: "60px 40px 110px",
              textAlign: "center",
            }}
          >
            <p style={{ color: "var(--warm-gray)", fontSize: "0.9rem", marginBottom: "24px" }}>
              Tu carrito está vacío.
            </p>
            <Link
              href="/catalogo"
              className="btn-primary"
              style={{ background: "var(--sage-dark)", borderColor: "var(--sage-dark)", color: "white" }}
            >
              Ir a la tienda
            </Link>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />
      <PageHeader eyebrow="Checkout" title="Finalizar compra" />

      <main style={{ background: "var(--cream)", minHeight: "60vh" }}>
        <div
          style={{
            maxWidth: "760px",
            margin: "0 auto",
            padding: "60px 40px 110px",
            display: "flex",
            flexDirection: "column",
            gap: "40px",
          }}
        >
          {/* ── Tus datos ─────────────────────────────────────────── */}
          <Section title="Tus datos">
            <div className="flex flex-col gap-4">
              <Field label="Nombre completo" error={fieldErrors.name}>
                <input
                  value={form.name}
                  onChange={(e) => update("name", e.target.value)}
                  style={inputStyle}
                  placeholder="Nombre y apellido"
                />
              </Field>
              <div className="flex gap-4 flex-wrap">
                <div style={{ flex: "1 1 240px" }}>
                  <Field label="Correo" error={fieldErrors.email}>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => update("email", e.target.value)}
                      style={inputStyle}
                      placeholder="tucorreo@ejemplo.com"
                    />
                  </Field>
                </div>
                <div style={{ flex: "1 1 200px" }}>
                  <Field label="Teléfono" error={fieldErrors.phone}>
                    <input
                      type="tel"
                      value={form.phone}
                      onChange={(e) => update("phone", e.target.value)}
                      style={inputStyle}
                      placeholder="+56 9 1234 5678"
                    />
                  </Field>
                </div>
              </div>
              <Field label="RUT (opcional)">
                <input
                  value={form.rut}
                  onChange={(e) => update("rut", e.target.value)}
                  style={inputStyle}
                  placeholder="12.345.678-9"
                />
              </Field>
            </div>
          </Section>

          {/* ── Entrega ───────────────────────────────────────────── */}
          <Section title="Entrega">
            <div className="flex flex-col gap-3">
              {hasPickup && (
                <RadioCard
                  checked={form.method === "pickup"}
                  onSelect={() => update("method", "pickup")}
                  title="Retiro en tienda"
                  price="Gratis"
                >
                  {form.method === "pickup" && (
                    <div style={{ marginTop: "14px" }}>
                      <Field label="Elige tienda" error={fieldErrors.branchId}>
                        <select
                          value={form.branchId}
                          onChange={(e) => update("branchId", e.target.value)}
                          style={inputStyle}
                        >
                          <option value="">Selecciona...</option>
                          {checkout?.pickup.map((b) => (
                            <option key={b.id} value={b.id}>
                              {b.name}
                            </option>
                          ))}
                        </select>
                      </Field>
                    </div>
                  )}
                </RadioCard>
              )}

              {localEnabled && (
                <RadioCard
                  checked={form.method === "local"}
                  onSelect={() => update("method", "local")}
                  title={checkout!.local_delivery.label}
                  price={clp(checkout!.local_delivery.fee)}
                >
                  {form.method === "local" && (
                    <div className="flex flex-col gap-3" style={{ marginTop: "14px" }}>
                      <Field label="Calle y número" error={fieldErrors.street}>
                        <input
                          value={form.street}
                          onChange={(e) => update("street", e.target.value)}
                          style={inputStyle}
                        />
                      </Field>
                      <Field label="Comuna" error={fieldErrors.comuna}>
                        <input
                          value={form.comuna}
                          onChange={(e) => update("comuna", e.target.value)}
                          style={inputStyle}
                        />
                      </Field>
                      <Field label="Indicaciones (opcional)">
                        <input
                          value={form.notes}
                          onChange={(e) => update("notes", e.target.value)}
                          style={inputStyle}
                        />
                      </Field>
                    </div>
                  )}
                </RadioCard>
              )}

              {starkenEnabled && (
                <RadioCard
                  checked={form.method === "starken"}
                  onSelect={() => update("method", "starken")}
                  title="Envío a regiones por Starken"
                  price="Pagas el envío al recibir (por pagar)"
                >
                  {form.method === "starken" && (
                    <div className="flex flex-col gap-3" style={{ marginTop: "14px" }}>
                      <Field label="Región" error={fieldErrors.region}>
                        <select
                          value={form.region}
                          onChange={(e) => update("region", e.target.value)}
                          style={inputStyle}
                        >
                          {CHILE_REGIONS.map((r) => (
                            <option key={r} value={r}>
                              {r}
                            </option>
                          ))}
                        </select>
                      </Field>
                      <Field label="Comuna / ciudad" error={fieldErrors.comuna}>
                        <input
                          value={form.comuna}
                          onChange={(e) => update("comuna", e.target.value)}
                          style={inputStyle}
                        />
                      </Field>
                      <Field label="Dirección o sucursal Starken" error={fieldErrors.starkenAddress}>
                        <input
                          value={form.starkenAddress}
                          onChange={(e) => update("starkenAddress", e.target.value)}
                          style={inputStyle}
                        />
                      </Field>
                      <Field label="Indicaciones (opcional)">
                        <input
                          value={form.notes}
                          onChange={(e) => update("notes", e.target.value)}
                          style={inputStyle}
                        />
                      </Field>
                    </div>
                  )}
                </RadioCard>
              )}

              {!hasPickup && !localEnabled && !starkenEnabled && !catalogLoading && (
                <p style={{ fontSize: "0.78rem", color: "var(--warm-gray)" }}>
                  No hay opciones de entrega configuradas en este momento.
                </p>
              )}
            </div>
          </Section>

          {/* ── Resumen ───────────────────────────────────────────── */}
          <Section title="Resumen">
            <div style={{ border: "1px solid var(--parchment)", background: "var(--linen)" }}>
              {items.map((item) => (
                <div
                  key={`${item.sku}::${item.variantId ?? ""}`}
                  className="flex items-center justify-between gap-3"
                  style={{
                    padding: "12px 16px",
                    borderBottom: "1px solid var(--parchment)",
                    background:
                      stockIssue && item.sku === stockIssue.sku ? "rgba(188,140,116,0.12)" : "var(--cream)",
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <p style={{ fontSize: "0.82rem", color: "var(--bark)", fontWeight: 500 }}>
                      {item.name}
                      {item.variantName ? ` · ${item.variantName}` : ""}
                    </p>
                    <p style={{ fontSize: "0.7rem", color: "var(--warm-gray)" }}>
                      x{item.qty} · {clp(item.price)} c/u
                    </p>
                    {stockIssue && item.sku === stockIssue.sku && (
                      <div style={{ marginTop: "6px" }}>
                        <p style={{ fontSize: "0.7rem", color: "var(--rose)" }}>
                          Solo quedan {stockIssue.available} unidades disponibles.
                        </p>
                        {stockIssue.available > 0 ? (
                          <button
                            onClick={() =>
                              setQty(item.sku, stockIssue.available, item.variantId)
                            }
                            style={{ fontSize: "0.68rem", color: "var(--sage-dark)", fontWeight: 600, background: "none", border: "none", cursor: "pointer", textDecoration: "underline" }}
                          >
                            Ajustar cantidad a {stockIssue.available}
                          </button>
                        ) : (
                          <button
                            onClick={() => removeItem(item.sku, item.variantId)}
                            style={{ fontSize: "0.68rem", color: "var(--sage-dark)", fontWeight: 600, background: "none", border: "none", cursor: "pointer", textDecoration: "underline" }}
                          >
                            Quitar del carrito
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                  <span style={{ fontSize: "0.82rem", fontWeight: 600, color: "var(--bark)", flexShrink: 0 }}>
                    {clp(item.price * item.qty)}
                  </span>
                </div>
              ))}
            </div>

            <div style={{ marginTop: "16px", display: "flex", flexDirection: "column", gap: "8px" }}>
              <div className="flex items-center justify-between">
                <span style={{ fontSize: "0.8rem", color: "var(--warm-gray)" }}>Subtotal</span>
                <span style={{ fontSize: "0.85rem", color: "var(--bark)" }}>{clp(total)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span style={{ fontSize: "0.8rem", color: "var(--warm-gray)" }}>Envío</span>
                <span style={{ fontSize: "0.85rem", color: "var(--bark)" }}>
                  {form.method === "pickup"
                    ? "Gratis"
                    : form.method === "starken"
                    ? "Por pagar"
                    : clp(shippingCost)}
                </span>
              </div>
              <div className="flex items-center justify-between" style={{ paddingTop: "8px", borderTop: "1px solid var(--parchment)" }}>
                <span style={{ fontSize: "0.9rem", color: "var(--bark)", fontWeight: 500 }}>Total</span>
                <span style={{ fontFamily: "var(--font-display), serif", fontSize: "1.6rem", color: "var(--bark)" }}>
                  {clp(grandTotal)}
                  {form.method === "starken" && (
                    <span style={{ fontSize: "0.6rem", color: "var(--warm-gray)", fontFamily: "var(--font-body)", marginLeft: "6px" }}>
                      + envío por pagar
                    </span>
                  )}
                </span>
              </div>
            </div>

            <label className="flex items-start gap-3" style={{ marginTop: "20px", cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={form.accepted}
                onChange={(e) => update("accepted", e.target.checked)}
                style={{ marginTop: "3px" }}
              />
              <span style={{ fontSize: "0.76rem", color: "var(--warm-gray)" }}>
                Acepto que mis datos se usen para gestionar este pedido.
              </span>
            </label>
            {fieldErrors.accepted && (
              <p style={{ fontSize: "0.72rem", color: "var(--rose)", marginTop: "4px" }}>
                {fieldErrors.accepted}
              </p>
            )}

            {errorMsg && (
              <div
                style={{
                  marginTop: "16px",
                  background: "rgba(188,140,116,0.12)",
                  border: "1px solid var(--rose)",
                  padding: "12px 16px",
                  fontSize: "0.78rem",
                  color: "var(--bark)",
                }}
              >
                {errorMsg}
              </div>
            )}

            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="btn-primary block text-center"
              style={{
                width: "100%",
                marginTop: "20px",
                background: "var(--sage-dark)",
                borderColor: "var(--sage-dark)",
                color: "white",
                padding: "16px",
                fontSize: "0.75rem",
                letterSpacing: "0.12em",
                textTransform: "uppercase",
                fontWeight: 600,
                opacity: submitting ? 0.6 : 1,
                cursor: submitting ? "not-allowed" : "pointer",
              }}
            >
              {submitting ? "Procesando..." : paymentButtonLabel(checkout?.payments)}
            </button>
            {isTuuPayments && (
              <p style={{ fontSize: "0.72rem", color: "var(--warm-gray)", textAlign: "center", marginTop: "10px" }}>
                Pagas con débito, crédito o prepago en Webpay (Transbank).
              </p>
            )}
            {isTuuTestMode && (
              <div
                style={{
                  marginTop: "12px",
                  background: "rgba(217,164,65,0.12)",
                  border: "1px solid #d9a441",
                  padding: "10px 14px",
                  fontSize: "0.72rem",
                  color: "var(--bark)",
                }}
              >
                Modo de prueba: usa la tarjeta VISA 4051 8856 0044 6623, CVV 123,
                cualquier fecha futura; en el banco de prueba RUT 11.111.111-1 y
                clave 123. No se cobra dinero real.
              </div>
            )}
          </Section>
        </div>
      </main>

      <Footer />
    </>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2
        style={{
          fontFamily: "var(--font-display), serif",
          fontSize: "1.5rem",
          color: "var(--bark)",
          marginBottom: "18px",
        }}
      >
        {title}
      </h2>
      {children}
    </section>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <span style={{ fontSize: "0.65rem", letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--warm-gray)", fontWeight: 600 }}>
        {label}
      </span>
      {children}
      {error && <span style={{ fontSize: "0.7rem", color: "var(--rose)" }}>{error}</span>}
    </label>
  );
}

function RadioCard({
  checked,
  onSelect,
  title,
  price,
  children,
}: {
  checked: boolean;
  onSelect: () => void;
  title: string;
  price: string;
  children?: React.ReactNode;
}) {
  return (
    <div
      onClick={onSelect}
      style={{
        border: `1.5px solid ${checked ? "var(--sage-dark)" : "var(--parchment)"}`,
        background: checked ? "var(--linen)" : "var(--cream)",
        padding: "16px 18px",
        cursor: "pointer",
        transition: "all 0.2s ease",
      }}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span
            style={{
              width: "16px",
              height: "16px",
              borderRadius: "50%",
              border: `1.5px solid ${checked ? "var(--sage-dark)" : "var(--warm-gray-light)"}`,
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            {checked && (
              <span
                style={{ width: "8px", height: "8px", borderRadius: "50%", background: "var(--sage-dark)" }}
              />
            )}
          </span>
          <span style={{ fontSize: "0.85rem", color: "var(--bark)", fontWeight: 500 }}>{title}</span>
        </div>
        <span style={{ fontSize: "0.75rem", color: "var(--sage-dark)", fontWeight: 600 }}>{price}</span>
      </div>
      {children}
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "11px 14px",
  background: "var(--cream)",
  border: "1px solid var(--parchment)",
  color: "var(--bark)",
  fontSize: "0.82rem",
  outline: "none",
};
