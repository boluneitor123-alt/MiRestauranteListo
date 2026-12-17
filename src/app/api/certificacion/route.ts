import { NextResponse } from 'next/server';
import { currentUser } from '@/server/auth';
import { getLicenseService } from '@/server/licensing';
import { CASOS, APROBAR_CON } from '@/content/certificaciones';
import { alcanceDeModulo } from '@/domain/access';
import { json, str } from '@/server/http';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * `GET /api/certificacion?curso=ventas&equipo=…` — los casos prácticos del
 * examen de una Certificación para Restauranteros.
 *
 * Mismo candado que las lecciones: sin sesión 401; curso cerrado para ese
 * nivel o inexistente, el mismo 404 sin decir por qué.
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const curso = str(url.searchParams.get('curso'));
  if (!curso) return json({ ok: false, error: 'faltan-datos' }, 400);

  const user = await currentUser(request);
  if (!user) return json({ ok: false, error: 'sin-sesion' }, 401);

  const service = await getLicenseService();
  const level = await service.nivelParaGuardar({
    deviceId: str(url.searchParams.get('equipo')),
    userId: user.id,
    email: user.email,
  });

  const casos = CASOS[curso];
  if (!casos || alcanceDeModulo(level, curso) === 'cerrado') {
    return NextResponse.json(
      { ok: false, error: 'no-encontrada' },
      { status: 404, headers: { 'Cache-Control': 'private, no-store' } },
    );
  }

  return NextResponse.json(
    { ok: true, casos, aprobarCon: APROBAR_CON },
    { status: 200, headers: { 'Cache-Control': 'private, no-store' } },
  );
}
