import { armarRetomar, EVENTOS_DE_AVANCE } from '@/domain/retomar';
import { currentUser } from '@/server/auth';
import { json } from '@/server/http';
import { getPrisma } from '@/server/licensing/prismaStore';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** `GET /api/retomar` — dónde se quedó quien tiene la sesión. Sin datos: `null`, y la app lo recibe como nuevo. */
export async function GET(request: Request) {
  const user = await currentUser(request);
  if (!user) return json({ ok: false, error: 'sin-sesion' }, 401);
  if (!process.env.DATABASE_URL) return json({ ok: true, retomar: null });
  try {
    const eventos = await getPrisma().appEvent.findMany({
      where: { userId: user.id, name: { in: EVENTOS_DE_AVANCE } },
      orderBy: { createdAt: 'desc' },
      take: 300,
      select: { name: true, props: true },
    });
    return json({ ok: true, retomar: eventos.length ? armarRetomar(eventos) : null });
  } catch (error) {
    console.warn('[retomar]', error);
    return json({ ok: true, retomar: null });
  }
}
