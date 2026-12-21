import { leerHistorialAlumno } from '@/server/admin/historialAlumno';
import { isAdmin, json, unauthorized } from '@/server/http';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** `GET /api/admin/accounts/:id` — todo lo que hizo esa persona, del más reciente al más viejo. */
export async function GET(request: Request, ctx: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin(request))) return unauthorized();
  const { id } = await ctx.params;
  const historial = await leerHistorialAlumno(id);
  return json({ ok: true, historial });
}
