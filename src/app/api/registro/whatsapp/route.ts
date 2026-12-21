import { getAuthService, SESSION_COOKIE } from '@/server/auth';
import { sessionCookie } from '@/server/auth/cookie';
import { correoDeWhatsapp } from '@/server/auth/whatsapp';
import { json, readJson, str } from '@/server/http';
import { registrarEvento } from '@/server/medicion/eventos';
import { avisarAlClub } from '@/server/registroWhatsapp';
import { telefonoMx } from '@/domain/telefono';
import { EVENTOS } from '@/content/medicion';
import { PERMISO_WEB_VERSION } from '@/content/empieza';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * `POST /api/registro/whatsapp` — la página /empieza.
 *
 * Su teléfono es su usuario, como en el botón de WhatsApp.
 * - Número nuevo: se crea la cuenta, entra con la sesión abierta y el Club le
 *   manda su acceso por WhatsApp (plantilla) con el permiso que aceptó.
 * - Número que ya tiene cuenta: NO se abre aquí (cualquiera podría escribir
 *   el número de otro). Se le manda su acceso a ese WhatsApp y entra desde ahí.
 */
export async function POST(request: Request) {
  const body = await readJson(request);
  // La casilla es opcional: sin ella solo le mandamos su acceso (sin consejos ni promociones).
  const conPermiso = body.acepta === true;
  const telefono = telefonoMx(str(body.telefono) ?? '');
  if (!telefono) return json({ ok: false, error: 'telefono-invalido' }, 400);
  const origen = (str(body.origen) ?? 'empieza').replace(/[^\w-]/g, '').slice(0, 40) || 'empieza';

  const service = await getAuthService();
  const correo = correoDeWhatsapp(telefono);

  if (await service.tieneCuenta(correo)) {
    const aviso = await avisarAlClub({ telefono, nueva: false, origen, soloAcceso: !conPermiso });
    if (!aviso.ok) console.error('[empieza] el Club no mandó el acceso', aviso.motivo);
    return json({ ok: true, existe: true });
  }

  const r = await service.loginExternal({ email: correo, name: 'Futuro restaurantero', deviceId: str(body.deviceId) });
  if (!r.ok) return json({ ok: false, error: 'no-se-pudo' }, 500);

  await registrarEvento({
    name: EVENTOS.completeRegistration,
    userId: r.user.id,
    path: '/empieza',
    source: origen,
    props: { via: 'whatsapp-web', permiso: conPermiso ? PERMISO_WEB_VERSION : 'sin-permiso' },
  }).catch(() => undefined);

  // Si el Club no contesta, la persona entra igual: su curso no depende del mensaje.
  const aviso = await avisarAlClub({ telefono, nueva: true, origen, soloAcceso: !conPermiso });
  if (!aviso.ok) console.error('[empieza] el Club no mandó el acceso', aviso.motivo);

  const res = json({ ok: true, existe: false, redirectTo: `/app?wa=nueva&utm_source=${encodeURIComponent(origen)}` }, 201);
  res.headers.append('Set-Cookie', sessionCookie(SESSION_COOKIE, r.token, r.expiresAt));
  return res;
}
