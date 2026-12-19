import { currentUser } from '@/server/auth';
import { json, readJson, str } from '@/server/http';
import { registrarEvento } from '@/server/medicion/eventos';
import { EVENTOS } from '@/content/medicion';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const CONOCIDOS: ReadonlySet<string> = new Set(Object.values(EVENTOS));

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
  } catch (error) {
    // La medición nunca rompe nada.
    console.warn('[eventos] no se guardó', error);
  }
  return json({ ok: true });
}
