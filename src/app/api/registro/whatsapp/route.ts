import { NOMBRE_GENERICO } from '@/server/admin/nombresAlumno';
import { getAuthService, SESSION_COOKIE } from '@/server/auth';
import { sessionCookie } from '@/server/auth/cookie';
import { correoDeWhatsapp } from '@/server/auth/whatsapp';
import { json, readJson, str } from '@/server/http';
import { medirUnaVezPorCuenta } from '@/server/medicion/registro';
import { avisarAlClub } from '@/server/registroWhatsapp';
import { esTelefonoDePrueba, telefonoMx } from '@/domain/telefono';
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

  const deviceId = str(body.deviceId);
  const fuente = str(body.fuente) ?? origen;
  const via = { via: 'whatsapp-web' };
  const autorizo = (userId: string, cuenta: 'nueva' | 'existente') =>
    conPermiso
      ? medirUnaVezPorCuenta({
          evento: EVENTOS.marketingAutorizado, request, userId, fbc: str(body.fbc), datos: { ...via, cuenta },
          bitacora: { deviceId, path: '/empieza', source: fuente, props: { ...via, cuenta, permiso: PERMISO_WEB_VERSION } },
        })
      : Promise.resolve(null);

  /* La cuenta ya existía: no es un registro, así que no se mide `CompleteRegistration`. */
  const yaExistia = async (userId: string) => {
    const marketing = await autorizo(userId, 'existente');
    const aviso = esTelefonoDePrueba(telefono) ? { ok: true } : await avisarAlClub({ telefono, nueva: false, origen, soloAcceso: !conPermiso });
    if (!aviso.ok) console.error('[empieza] el Club no mandó el acceso', aviso);
    return json({ ok: true, existe: true, eventos: { marketing } });
  };

  const existente = await service.idDeCuenta(correo);
  if (existente) return yaExistia(existente);

  const r = await service.loginExternal({ email: correo, name: NOMBRE_GENERICO, deviceId });
  if (!r.ok) return json({ ok: false, error: 'no-se-pudo' }, 500);
  if (!r.created) {
    // Otra petición creó la cuenta un instante antes: aquí no se abre la sesión.
    await service.logout(r.token);
    return yaExistia(r.user.id);
  }

  const registro = await medirUnaVezPorCuenta({
    evento: EVENTOS.completeRegistration, request, userId: r.user.id, fbc: str(body.fbc), datos: { ...via, marketing: conPermiso },
    bitacora: { deviceId, path: '/empieza', source: fuente, props: { ...via, permiso: conPermiso ? PERMISO_WEB_VERSION : 'sin-permiso' } },
  });
  const marketing = await autorizo(r.user.id, 'nueva');

  // Si el Club no contesta, la persona entra igual: su curso no depende del mensaje.
  const aviso = esTelefonoDePrueba(telefono) ? { ok: true } : await avisarAlClub({ telefono, nueva: true, origen, soloAcceso: !conPermiso });
  if (!aviso.ok) console.error('[empieza] el Club no mandó el acceso', aviso);

  const res = json({ ok: true, existe: false, eventos: { registro, marketing }, redirectTo: `/app?wa=nueva&utm_source=${encodeURIComponent(origen)}` }, 201);
  res.headers.append('Set-Cookie', sessionCookie(SESSION_COOKIE, r.token, r.expiresAt));
  return res;
}
