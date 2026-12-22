import { currentUser } from '@/server/auth';
import { json, readJson, str } from '@/server/http';
import { correoReal } from '@/server/auth/whatsapp';
import { medirUnaVezPorCuenta } from '@/server/medicion/registro';
import { registrarEvento } from '@/server/medicion/eventos';
import { EVENTOS } from '@/content/medicion';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Estos los guarda sólo el servidor cuando de verdad ocurren: el navegador no puede inventarlos. */
const DEL_SERVIDOR: ReadonlySet<string> = new Set([
  EVENTOS.completeRegistration,
  EVENTOS.marketingAutorizado,
  EVENTOS.primeraLeccionTerminada,
  EVENTOS.purchase,
]);
const CONOCIDOS: ReadonlySet<string> = new Set(Object.values(EVENTOS).filter((n) => !DEL_SERVIDOR.has(n)));

/**
 * `POST /api/eventos` — lo que hizo la persona (visita, lección, video, pago…).
 * Llega con `sendBeacon`, así que nunca bloquea la pantalla. Nombres fuera de
 * `EVENTOS` se ignoran: nadie puede llenar la bitácora con lo que quiera.
 */
export async function POST(request: Request) {
  const body = await readJson(request);
  const name = str(body.name);
  if (!name || !CONOCIDOS.has(name)) return json({ ok: true, ignorado: true });
  try {
    const user = await currentUser(request);
    await registrarEvento({
      name,
      userId: user?.id,
      deviceId: str(body.deviceId),
      path: str(body.path),
      source: str(body.source),
      props: body.props as Record<string, unknown>,
    });
    // Primera lección de la cuenta: una vez en su vida, aunque la desmarque y la vuelva a marcar.
    if (user && name === EVENTOS.leccionTerminada && (body.props as { hechas?: unknown } | undefined)?.hechas === 1) {
      await medirUnaVezPorCuenta({
        evento: EVENTOS.primeraLeccionTerminada, request, userId: user.id, email: correoReal(user.email),
        bitacora: { deviceId: str(body.deviceId), path: str(body.path), source: str(body.source) },
      });
    }
  } catch (error) {
    // La medición nunca rompe nada.
    console.warn('[eventos] no se guardó', error);
  }
  return json({ ok: true });
}
