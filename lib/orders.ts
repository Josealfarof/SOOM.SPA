// Order / checkout API client for the ERP "pedidos" endpoints.

const ERP_API =
  process.env.NEXT_PUBLIC_ERP_API ?? "https://erp1.josealfarof96.workers.dev";
const STORE_SLUG = "soom";
const BASE_URL = `${ERP_API}/api/tienda/${STORE_SLUG}`;

export const CHILE_REGIONS = [
  "Arica y Parinacota",
  "Tarapacá",
  "Antofagasta",
  "Atacama",
  "Coquimbo",
  "Valparaíso",
  "Metropolitana de Santiago",
  "Libertador General Bernardo O'Higgins",
  "Maule",
  "Ñuble",
  "Biobío",
  "La Araucanía",
  "Los Ríos",
  "Los Lagos",
  "Aysén",
  "Magallanes y de la Antártica Chilena",
] as const;

// ── types ────────────────────────────────────────────────────────────────

export type DeliveryMethod = "pickup" | "local" | "starken";
export type PaymentsMode = "mercadopago" | "tuu" | "test" | null;

export interface OrderCustomer {
  name: string;
  email: string;
  phone: string;
  rut?: string;
}

export interface OrderDelivery {
  method: DeliveryMethod;
  branch_id?: string;
  region?: string;
  comuna?: string;
  street?: string;
  notes?: string;
}

export interface OrderItemInput {
  product_id: string;
  variant_id?: string;
  quantity: number;
}

export interface CreateOrderPayload {
  customer: OrderCustomer;
  delivery: OrderDelivery;
  items: OrderItemInput[];
  notes?: string;
  return_url: string;
}

export type OrderStatus =
  | "pending_payment"
  | "paid"
  | "ready"
  | "delivered"
  | "cancelled"
  | "expired";

export interface OrderLineItem {
  sku: string;
  name: string;
  variant?: string | null;
  quantity: number;
  unit_price: number;
  list_price: number;
}

export interface Order {
  id: string;
  number: string;
  token: string;
  status: OrderStatus;
  customer: { name: string; email: string; phone: string };
  delivery_method: DeliveryMethod;
  pickup_branch: string | null;
  address: {
    region?: string;
    comuna?: string;
    street?: string;
    notes?: string;
  } | null;
  subtotal: number;
  shipping_cost: number;
  total: number;
  reserved_until: string | null;
  paid_at: string | null;
  tracking_code: string | null;
  created_at: string;
  store: { name: string; slug: string };
  items: OrderLineItem[];
}

export interface CreateOrderResponse {
  order: Order;
  pay_url: string | null;
  payments: PaymentsMode;
}

export type ApiErrorCode =
  | "invalid_customer"
  | "invalid_delivery"
  | "product_unavailable"
  | "variant_required"
  | "insufficient_stock"
  | "too_many_pending"
  | "payments_unavailable"
  | "payment_error"
  | string;

export class OrderApiError extends Error {
  code: ApiErrorCode;
  detail?: string;
  available?: number;

  constructor(payload: {
    error: ApiErrorCode;
    message?: string;
    detail?: string;
    available?: number;
  }) {
    super(payload.message || payload.error);
    this.name = "OrderApiError";
    this.code = payload.error;
    this.detail = payload.detail;
    this.available = payload.available;
  }
}

async function parseJsonSafe(res: Response): Promise<any> {
  try {
    return await res.json();
  } catch {
    return null;
  }
}

export async function createOrder(
  payload: CreateOrderPayload
): Promise<CreateOrderResponse> {
  const res = await fetch(`${BASE_URL}/pedidos`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await parseJsonSafe(res);
  if (!res.ok) {
    if (data && data.error) throw new OrderApiError(data);
    throw new Error(`No se pudo crear el pedido (HTTP ${res.status})`);
  }
  return data as CreateOrderResponse;
}

export async function getOrder(
  token: string,
  paymentId?: string | null
): Promise<Order> {
  const url = new URL(`${BASE_URL}/pedidos/${token}`);
  if (paymentId) url.searchParams.set("payment_id", paymentId);
  const res = await fetch(url.toString(), { cache: "no-store" });
  const data = await parseJsonSafe(res);
  if (!res.ok) {
    if (data && data.error) throw new OrderApiError(data);
    throw new Error(`No se pudo obtener el pedido (HTTP ${res.status})`);
  }
  return (data as { order: Order }).order;
}

export async function simulateTestPayment(token: string): Promise<Order> {
  const res = await fetch(`${BASE_URL}/pedidos/${token}/pago-prueba`, {
    method: "POST",
  });
  const data = await parseJsonSafe(res);
  if (!res.ok) {
    if (data && data.error) throw new OrderApiError(data);
    throw new Error(`No se pudo simular el pago (HTTP ${res.status})`);
  }
  return (data as { order: Order }).order;
}

// ── friendly error mapping ──────────────────────────────────────────────

export function friendlyOrderError(err: unknown): string {
  if (err instanceof OrderApiError) {
    switch (err.code) {
      case "invalid_customer":
        if (err.detail === "name") return "Revisa tu nombre.";
        if (err.detail === "email") return "El correo no es válido.";
        if (err.detail === "phone") return "El teléfono no es válido.";
        return "Revisa tus datos de contacto.";
      case "invalid_delivery":
        if (err.detail === "address")
          return "Completa la dirección de entrega.";
        return "Revisa los datos de entrega.";
      case "product_unavailable":
        return "Uno de los productos ya no está disponible.";
      case "variant_required":
        return "Debes elegir una variante para uno de los productos.";
      case "insufficient_stock":
        return "No hay stock suficiente de uno de los productos.";
      case "too_many_pending":
        return "Tienes pedidos pendientes de pago. Complétalos o espera a que venzan antes de crear uno nuevo.";
      case "payments_unavailable":
        return "El pago en línea no está disponible en este momento.";
      case "payment_error":
        return "No se pudo generar el link de pago. Intenta de nuevo.";
      default:
        return err.message || "Ocurrió un error al procesar tu pedido.";
    }
  }
  if (err instanceof Error) return err.message;
  return "Ocurrió un error inesperado.";
}
