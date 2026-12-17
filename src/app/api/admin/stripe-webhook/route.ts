import { getStripe, stripeConfigured } from '@/server/payments/stripe';
import { isAdmin, json, unauthorized } from '@/server/http';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const DESC = 'MiRestauranteListo curso';
const EVENTS = ['payment_intent.succeeded', 'charge.refunded'] as const;

/**
 * `POST /api/admin/stripe-webhook` — crea el webhook del curso en Stripe apuntando a
 * APP_URL. Devuelve el secreto (whsec_) una sola vez para pegarlo en Vercel.
 * Borra solo webhooks del curso (misma descripción); nunca toca los del club.
 */
export async function POST(request: Request) {
  if (!(await isAdmin(request))) return unauthorized();
  if (!stripeConfigured()) return json({ ok: false, error: 'Stripe no está configurado.' }, 400);
  const base = (process.env.APP_URL ?? '').replace(/\/$/, '');
  if (!base.startsWith('https://')) return json({ ok: false, error: 'APP_URL no está configurada.' }, 400);
  const url = `${base}/api/webhooks/stripe`;
  const s = getStripe();
  const hooks = (await s.webhookEndpoints.list({ limit: 100 })).data;
  const created = await s.webhookEndpoints.create({ url, enabled_events: [...EVENTS], description: DESC });
  const borrados: string[] = [];
  for (const h of hooks) {
    if (h.description === DESC) { await s.webhookEndpoints.del(h.id); borrados.push(h.url); }
  }
  return json({ ok: true, url, secret: created.secret, borrados });
}
