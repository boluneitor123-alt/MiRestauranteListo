import { createHmac, timingSafeEqual } from 'node:crypto';

/**
 * Mercado Pago (Checkout Pro), la segunda pasarela del curso.
 *
 * La persona paga en la página de Mercado Pago (tarjeta, saldo o efectivo en
 * OXXO): ni la tarjeta ni nada de eso pasa por nuestro servidor. Aquí sólo se
 * abre la preferencia con el precio del panel y se lee el pago cuando Mercado
 * Pago avisa. La licencia se emite hasta que el pago queda `approved`: en OXXO
 * eso pasa cuando cae el efectivo, no al generar la ficha.
 *
 * Variables (las pega Alexis en Vercel):
 * - MERCADOPAGO_ACCESS_TOKEN: «Access Token» de producción de su aplicación.
 * - MERCADOPAGO_WEBHOOK_SECRET: «Clave secreta» de las notificaciones Webhooks.
 */

const API = 'https://api.mercadopago.com';

export function mercadoPagoConfigurado(): boolean {
  return !!process.env.MERCADOPAGO_ACCESS_TOKEN;
}

async function llamar<T>(ruta: string, init?: RequestInit): Promise<T> {
  const r = await fetch(`${API}${ruta}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${process.env.MERCADOPAGO_ACCESS_TOKEN}`,
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    cache: 'no-store',
  });
  if (!r.ok) throw new Error(`Mercado Pago ${ruta}: ${r.status} ${(await r.text()).slice(0, 300)}`);
  return (await r.json()) as T;
}

/** Lo que viaja en `external_reference` para saber a quién darle el acceso. */
export interface ReferenciaMP {
  deviceId: string;
  userId?: string;
}

export function codificarReferencia(ref: ReferenciaMP): string {
  return JSON.stringify({ d: ref.deviceId, u: ref.userId ?? '' });
}

export function decodificarReferencia(txt: string | null | undefined): ReferenciaMP | null {
  if (!txt) return null;
  try {
    const o = JSON.parse(txt) as { d?: string; u?: string };
    return o.d ? { deviceId: o.d, userId: o.u || undefined } : null;
  } catch {
    return null;
  }
}

export interface PreferenciaInput {
  price: number;
  titulo: string;
  email?: string;
  deviceId: string;
  userId?: string;
  origen: string;
  /** Cuándo se acaba la oferta: después de esto la liga ya no cobra ese precio. */
  venceEn?: number;
  /** Atribución de Meta: regresa intacta en el pago. */
  metadata?: Record<string, string>;
}

/** Abre el cobro en Mercado Pago y devuelve la liga a su página de pago. */
export async function crearPreferencia(input: PreferenciaInput): Promise<{ id: string; url: string }> {
  const pref = await llamar<{ id: string; init_point: string }>('/checkout/preferences', {
    method: 'POST',
    body: JSON.stringify({
      items: [{ id: 'mrl-lifetime', title: input.titulo, quantity: 1, currency_id: 'MXN', unit_price: input.price }],
      payer: input.email ? { email: input.email } : undefined,
      external_reference: codificarReferencia({ deviceId: input.deviceId, userId: input.userId }),
      back_urls: {
        success: `${input.origen}/pago?mp=listo`,
        pending: `${input.origen}/pago?mp=pendiente`,
        failure: `${input.origen}/pago?mp=fallo`,
      },
      metadata: input.metadata,
      ...(input.venceEn ? { expires: true, expiration_date_to: new Date(input.venceEn).toISOString() } : {}),
      auto_return: 'approved',
      notification_url: `${input.origen}/api/webhooks/mercadopago`,
      statement_descriptor: 'MIRESTAURANTELISTO',
    }),
  });
  return { id: pref.id, url: pref.init_point };
}

export interface PagoMP {
  id: number;
  status: string;
  status_detail?: string;
  transaction_amount: number;
  payment_type_id?: string;
  external_reference?: string | null;
  date_approved?: string | null;
  metadata?: Record<string, string | undefined> | null;
  payer?: { email?: string | null; first_name?: string | null; last_name?: string | null };
}

export async function leerPago(id: string): Promise<PagoMP> {
  return llamar<PagoMP>(`/v1/payments/${encodeURIComponent(id)}`);
}

/**
 * Comprueba la firma `x-signature` de la notificación.
 * Manifiesto oficial: `id:{data.id};request-id:{x-request-id};ts:{ts};`.
 */
export function firmaValida(firma: string | null, requestId: string | null, dataId: string, secreto: string): boolean {
  if (!firma) return false;
  const partes = Object.fromEntries(
    firma.split(',').map((p) => {
      const [k, ...v] = p.trim().split('=');
      return [k, v.join('=')];
    }),
  );
  const ts = partes.ts;
  const v1 = partes.v1;
  if (!ts || !v1) return false;
  let manifiesto = `id:${dataId.toLowerCase()};`;
  if (requestId) manifiesto += `request-id:${requestId};`;
  manifiesto += `ts:${ts};`;
  const esperado = createHmac('sha256', secreto).update(manifiesto).digest('hex');
  const a = Buffer.from(esperado);
  const b = Buffer.from(v1);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Qué hacer con un pago leído de Mercado Pago. */
export function interpretarPago(p: PagoMP): 'pago' | 'reembolso' | 'ignorar' {
  if (p.status === 'approved') return 'pago';
  if (p.status === 'refunded' || p.status === 'charged_back') return 'reembolso';
  return 'ignorar';
}

/** La referencia con la que queda la licencia, para no mezclarla con Stripe. */
export const refMP = (id: number | string) => `mp_${id}`;
