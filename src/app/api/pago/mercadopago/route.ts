import { getLicenseService } from '@/server/licensing';
import { currentUser } from '@/server/auth';
import { crearPreferencia, mercadoPagoConfigurado } from '@/server/payments/mercadopago';
import { badRequest, json, readJson, str } from '@/server/http';
import { correoValido } from '@/domain/pago';
import { codigoDePrueba, personaDePeticion } from '@/server/medicion/registro';
import { correoReal } from '@/server/auth/whatsapp';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * `POST /api/pago/mercadopago` — abre el cobro en Mercado Pago y devuelve la
 * liga a su página. El precio sale del panel, nunca del navegador.
 */
export async function POST(request: Request) {
  if (!mercadoPagoConfigurado()) {
    return json({ ok: false, error: 'cobro-no-configurado', message: 'Mercado Pago todavía no está disponible.' }, 503);
  }
  const body = await readJson(request);
  const deviceId = str(body.deviceId);
  if (!deviceId) return badRequest('Falta el identificador del equipo.');

  const precio = await (await getLicenseService()).precioPara(deviceId);
  const user = await currentUser(request);
  const email = correoReal(user?.email) ?? str(body.email);
  const origen = process.env.APP_URL?.replace(/\/$/, '') || new URL(request.url).origin;

  const p = personaDePeticion(request, { userId: user?.id ?? '', fbc: str(body.fbc) });
  const metadata = Object.fromEntries(
    Object.entries({
      fbp: p.fbp,
      fbc: p.fbc,
      client_ip: p.ip,
      client_ua: p.userAgent?.slice(0, 500),
      event_source_url: `${origen}/pago`,
      prueba_meta: codigoDePrueba(request.headers.get('cookie')),
    }).filter((e): e is [string, string] => !!e[1]),
  );

  try {
    const pref = await crearPreferencia({
      price: precio.price,
      venceEn: precio.offerEndsAt ?? undefined,
      titulo: 'Curso MiRestauranteListo · Acceso de por vida',
      email: email && correoValido(email) ? email : undefined,
      deviceId,
      userId: user?.id,
      origen,
      metadata,
    });
    return json({ ok: true, url: pref.url, ...precio });
  } catch (error) {
    console.error('[pago] no se pudo abrir Mercado Pago', error);
    return json({ ok: false, error: 'cobro-fallido', message: 'No pudimos abrir Mercado Pago. Inténtalo otra vez.' }, 502);
  }
}

/** Para que la pantalla sepa si enseñar el botón. */
export async function GET() {
  return json({ ok: true, disponible: mercadoPagoConfigurado() });
}
