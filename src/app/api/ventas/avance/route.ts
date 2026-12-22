import { createHmac, timingSafeEqual } from 'node:crypto';
import { EVENTOS } from '@/content/medicion';
import { correoDeWhatsapp } from '@/server/auth/whatsapp';
import { json, readJson } from '@/server/http';
import { getLicenseService } from '@/server/licensing';
import { getPrisma } from '@/server/licensing/prismaStore';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const DIA = 86_400_000;

/** HMAC-SHA256(CURSO_ENLACE_SECRETO, "avance:" + minuto + ":" + teléfonos separados por coma). Vale 5 minutos. */
function firmaValida(f: unknown, m: unknown, telefonos: string[]): boolean {
  const secreto = process.env.CURSO_ENLACE_SECRETO;
  const minuto = Number(m);
  if (!secreto || secreto.length < 16 || typeof f !== 'string' || !/^[0-9a-f]{64}$/.test(f) || !Number.isFinite(minuto)) return false;
  if (Math.abs(Math.floor(Date.now() / 60_000) - minuto) > 5) return false;
  const esperada = createHmac('sha256', secreto).update(`avance:${minuto}:${telefonos.join(',')}`).digest();
  return timingSafeEqual(esperada, Buffer.from(f, 'hex'));
}

/**
 * `POST /api/ventas/avance` — cómo va cada teléfono en su prueba, para que el vendedor de WhatsApp
 * (proyecto del Club) sepa a quién le toca recordatorio. Sólo contesta con la firma del secreto compartido.
 */
export async function POST(request: Request) {
  const b = await readJson(request);
  const telefonos = (Array.isArray(b.telefonos) ? b.telefonos : []).filter((t): t is string => typeof t === 'string' && /^\d{10,15}$/.test(t)).slice(0, 300);
  if (!firmaValida(b.f, b.m, telefonos)) return json({ ok: false }, 401);
  const { trialDays } = await (await getLicenseService()).settings();
  const usuarios: Array<{
    id: string;
    email: string;
    createdAt: Date;
    project: { _count: { completedTasks: number } } | null;
    licenses: Array<{ status: string }>;
  }> = await getPrisma().user.findMany({
    where: { email: { in: telefonos.map(correoDeWhatsapp) } },
    select: {
      id: true,
      email: true,
      createdAt: true,
      project: { select: { _count: { select: { completedTasks: true } } } },
      licenses: { select: { status: true } },
    },
  });
  const eventos: Array<{ userId: string | null; deviceId: string | null; name: string; createdAt: Date }> = await getPrisma().appEvent.findMany({
    where: { userId: { in: usuarios.map((u) => u.id) } },
    orderBy: { createdAt: 'desc' },
    take: 20_000,
    select: { userId: true, deviceId: true, name: true, createdAt: true },
  });
  // La prueba corre por aparato: cuenta la del que usó al último, que es la que ve al abrir la app.
  const aparato = new Map<string, string>();
  for (const e of eventos) if (e.userId && e.deviceId && !aparato.has(e.userId)) aparato.set(e.userId, e.deviceId);
  const pruebas: Array<{ deviceId: string; startedAt: Date }> = await getPrisma().trial.findMany({
    where: { deviceId: { in: [...aparato.values()] } },
    select: { deviceId: true, startedAt: true },
  });
  const inicio = new Map(pruebas.map((t) => [t.deviceId, t.startedAt.getTime()]));
  const porCorreo = new Map(usuarios.map((u) => [u.email, u]));
  const avance = telefonos.flatMap((telefono) => {
    const u = porCorreo.get(correoDeWhatsapp(telefono));
    if (!u) return [];
    const suyos = eventos.filter((e) => e.userId === u.id);
    return [
      {
        telefono,
        lecciones: u.project?._count.completedTasks ?? 0,
        videoVisto: suyos.some((e) => e.name === EVENTOS.videoTerminado),
        ultima: suyos[0]?.createdAt.getTime() ?? u.createdAt.getTime(),
        vence: (inicio.get(aparato.get(u.id) ?? '') ?? u.createdAt.getTime()) + trialDays * DIA,
        conAcceso: u.licenses.some((l) => l.status === 'activada' || l.status === 'nueva'),
      },
    ];
  });
  return json({ ok: true, avance });
}
