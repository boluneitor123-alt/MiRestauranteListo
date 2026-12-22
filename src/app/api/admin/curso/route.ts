import { isAdmin, json, unauthorized } from '@/server/http';
import { getLicenseService } from '@/server/licensing';
import { leerActividad, leerActivacion, leerEmbudo, leerResumen } from '@/server/admin/embudoCurso';
import { leerMonitorWhatsapp, leerVentasWhatsapp } from '@/server/admin/ventasWhatsapp';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** `GET /api/admin/curso?vista=embudo|activacion|actividad|resumen|whatsapp&dias=7` — lo que hace la gente en el curso. */
export async function GET(request: Request) {
  if (!(await isAdmin(request))) return unauthorized();
  const url = new URL(request.url);
  const vista = url.searchParams.get('vista');
  const dias = [1, 7, 30, 90].includes(Number(url.searchParams.get('dias'))) ? Number(url.searchParams.get('dias')) : 7;
  try {
    if (vista === 'embudo') {
      const desde = Date.parse(url.searchParams.get('desde') ?? '');
      const hasta = Date.parse(url.searchParams.get('hasta') ?? '');
      const ahora = Date.now();
      const conRango = Number.isFinite(desde) && Number.isFinite(hasta) && hasta > desde;
      return json({ ok: true, embudo: await (conRango ? leerEmbudo(desde, hasta) : leerEmbudo(ahora - dias * 86_400_000, ahora + 60_000)) });
    }
    if (vista === 'activacion') {
      const settings = await (await getLicenseService()).settings();
      return json({ ok: true, filas: await leerActivacion(settings.trialDays) });
    }
    if (vista === 'resumen') {
      const desde = Date.parse(url.searchParams.get('desde') ?? '');
      const hasta = Date.parse(url.searchParams.get('hasta') ?? '');
      if (!Number.isFinite(desde) || !Number.isFinite(hasta) || hasta <= desde) return json({ ok: false, error: 'periodo' }, 400);
      return json({ ok: true, resumen: await leerResumen(desde, hasta) });
    }
    if (vista === 'actividad') return json({ ok: true, filas: await leerActividad() });
    if (vista === 'monitor') {
      const horas = [24, 48, 168].includes(Number(url.searchParams.get('horas'))) ? Number(url.searchParams.get('horas')) : 48;
      return json({ ok: true, monitor: await leerMonitorWhatsapp(horas) });
    }
    if (vista === 'whatsapp') return json({ ok: true, ventas: await leerVentasWhatsapp(dias) });
    return json({ ok: false, error: 'vista-desconocida' }, 400);
  } catch (error) {
    console.error('[admin/curso]', error);
    return json({ ok: false, error: 'no-se-pudo-leer' }, 500);
  }
}
