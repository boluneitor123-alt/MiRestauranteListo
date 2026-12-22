import { getLicenseService, getLicenseStore } from '@/server/licensing';
import {
  decodificarReferencia,
  firmaValida,
  interpretarPago,
  leerPago,
  mercadoPagoConfigurado,
  refMP,
} from '@/server/payments/mercadopago';
import { mandarCompra } from '@/server/medicion/compra';
import { json, readJson } from '@/server/http';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * `POST /api/webhooks/mercadopago` — Mercado Pago avisa que un pago cambió.
 *
 * El aviso sólo trae el id: el pago se vuelve a leer con nuestra llave, así
 * que nadie puede inventar uno. La licencia se emite hasta que queda
 * `approved` (en OXXO, cuando cae el efectivo) y se quita si se reembolsa.
 */
export async function POST(request: Request) {
  const secreto = process.env.MERCADOPAGO_WEBHOOK_SECRET;
  if (!mercadoPagoConfigurado() || !secreto) return json({ ok: false, error: 'webhook-no-configurado' }, 503);

  const url = new URL(request.url);
  const body = await readJson(request);
  const data = (body.data ?? {}) as { id?: string | number };
  const tipo = String(body.type ?? url.searchParams.get('type') ?? '');
  const dataId = String(url.searchParams.get('data.id') ?? data.id ?? '');
  if (tipo !== 'payment' || !dataId) return json({ ok: true, ignorado: tipo || 'sin-tipo' });

  if (!firmaValida(request.headers.get('x-signature'), request.headers.get('x-request-id'), dataId, secreto)) {
    return json({ ok: false, error: 'firma-invalida' }, 401);
  }

  let pago;
  try {
    pago = await leerPago(dataId);
  } catch (error) {
    console.error('[mercadopago] no se pudo leer el pago', error);
    // 500 para que Mercado Pago reintente.
    return json({ ok: false, error: 'pago-no-leido' }, 500);
  }

  const que = interpretarPago(pago);
  if (que === 'ignorar') return json({ ok: true, ignorado: pago.status });

  const service = await getLicenseService();
  const paymentRef = refMP(pago.id);

  if (que === 'reembolso') {
    const license = await (await getLicenseStore()).findLicenseByPaymentRef(paymentRef);
    if (license) await service.refund(license.code, pago.transaction_amount);
    return json({ ok: true, reembolsado: license?.code ?? null });
  }

  const email = pago.payer?.email;
  if (!email) return json({ ok: false, error: 'pago-sin-correo' }, 400);
  const ref = decodificarReferencia(pago.external_reference);
  const nombre = [pago.payer?.first_name, pago.payer?.last_name].filter(Boolean).join(' ') || undefined;

  const { code, alreadyIssued } = await service.issue({
    email,
    name: nombre,
    userId: ref?.userId,
    originDeviceId: ref?.deviceId,
    source: 'mercadopago',
    amount: pago.transaction_amount,
    paymentRef,
  });

  let activated = false;
  if (ref?.deviceId && !alreadyIssued) activated = (await service.activate({ code, deviceId: ref.deviceId })).ok;

  // Igual que con Stripe: al final, una vez por pago, y sin poder tumbar el webhook.
  const m = pago.metadata ?? {};
  const medicion = await mandarCompra({
    reserva: paymentRef,
    pagoId: paymentRef,
    cuando: Date.parse(pago.date_approved ?? '') || Date.now(),
    monto: pago.transaction_amount,
    moneda: 'MXN',
    email,
    nombre,
    atribucion: {
      fbp: m.fbp, fbc: m.fbc, ip: m.client_ip, userAgent: m.client_ua,
      urlDeOrigen: m.event_source_url, userId: ref?.userId, prueba: m.prueba_meta,
    },
  });

  return json({ ok: true, code, alreadyIssued, activated, medicion });
}

export async function GET() {
  return json({
    ok: true,
    destino: 'webhook de Mercado Pago',
    escucha: ['payment'],
    configurado: mercadoPagoConfigurado() && !!process.env.MERCADOPAGO_WEBHOOK_SECRET,
  });
}
