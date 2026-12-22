import { INICIO_DATOS } from '@/domain/inicioDatos';
import { nombresDeAlumnos } from './nombresAlumno';
import { recorridoCompleto } from './embudoCurso';
import { createHmac } from 'node:crypto';
import { getPrisma } from '@/server/licensing/prismaStore';
import { EVENTOS } from '@/content/medicion';
import { correoDeWhatsapp } from '@/server/auth/whatsapp';

/**
 * «Ventas por WhatsApp» del panel del curso, igual que la del Club.
 *
 * Las pláticas viven en el proyecto del Club (ahí está el WhatsApp): se piden a
 * `/api/ventas/curso/panel` firmadas con CURSO_ENLACE_SECRETO. Lo que hizo cada
 * persona después de tocar el botón sale de aquí: su cuenta es su teléfono.
 */

const DIA = 86_400_000;
const clubUrl = () => (process.env.CLUB_URL || 'https://www.mirestaurantelisto.com').replace(/\/$/, '');

interface PlaticaClub {
  id: string;
  phone: string;
  who: string;
  source: string;
  started: number;
  lastIn: number;
  toco?: number;
  follow: number;
  baja?: boolean;
  recibo: { entregado?: string; leido?: string; fallo?: string };
  mensajes: { role: string; text: string; at: string }[];
}

export interface PasoCamino {
  label: string;
  hecho: boolean;
  cuando?: string;
}

export interface PlaticaCurso {
  id: string;
  telefono: string;
  /** Su cuenta del curso, si ya la tiene: abre su perfil. */
  userId: string | null;
  nombre: string;
  fuente: string;
  empezo: string;
  estado: string;
  camino: PasoCamino[];
  dentro: string | null;
  fallo: string | null;
  mensajes: { role: string; text: string; at: string }[];
}

export interface VentasWhatsapp {
  conectado: boolean;
  aviso?: string;
  embudo: { label: string; n: number }[];
  platicas: PlaticaCurso[];
  fuentes: { fuente: string; n: number; entraron: number; compraron: number }[];
}

/** Los pasos, en orden. Cada uno cuenta a quien llegó a él o más lejos. */
export const PASOS = [
  'Escribieron',
  'Le llegó el video',
  'Lo leyó',
  'Tocó el botón',
  'Entró a la app',
  'Terminó el recorrido',
  'Primer cálculo',
  '1.ª lección',
  '5 lecciones',
  'Vio el pago único',
  'Compró',
] as const;

export async function leerVentasWhatsapp(dias: number): Promise<VentasWhatsapp> {
  const secreto = process.env.CURSO_ENLACE_SECRETO;
  const vacio = (aviso: string): VentasWhatsapp => ({ conectado: false, aviso, embudo: PASOS.map((label) => ({ label, n: 0 })), platicas: [], fuentes: [] });
  if (!secreto || secreto.length < 16) return vacio('Falta CURSO_ENLACE_SECRETO en este proyecto y en el del Club (la misma clave en los dos).');

  const m = Math.floor(Date.now() / 60_000);
  const f = createHmac('sha256', secreto).update(`panel:${m}`).digest('hex');
  let club: PlaticaClub[];
  try {
    const r = await fetch(`${clubUrl()}/api/ventas/curso/panel?dias=${dias}&m=${m}&f=${f}`, { cache: 'no-store' });
    const body = (await r.json().catch(() => ({}))) as { ok?: boolean; platicas?: PlaticaClub[] };
    if (r.status === 401) return vacio('El Club no aceptó la firma: revisa que CURSO_ENLACE_SECRETO sea igual en los dos proyectos.');
    if (!body.ok) return vacio('No se pudieron leer las pláticas del Club.');
    // Solo pláticas desde el lanzamiento: las pruebas anteriores no cuentan.
    club = (body.platicas ?? []).filter((p) => p.started >= INICIO_DATOS);
  } catch {
    return vacio('No se pudo conectar con el Club para leer las pláticas.');
  }

  const prisma = getPrisma();
  type Usuario = {
    id: string;
    email: string;
    name: string;
    createdAt: Date;
    project: { _count: { completedTasks: number } } | null;
    licenses: { status: string; amount: number; createdAt: Date }[];
  };
  const correos = club.map((p) => correoDeWhatsapp(p.phone));
  const usuarios: Usuario[] = correos.length
    ? await prisma.user.findMany({
        where: { email: { in: correos } },
        select: {
          id: true,
          email: true,
          name: true,
          createdAt: true,
          project: { select: { _count: { select: { completedTasks: true } } } },
          licenses: { select: { status: true, amount: true, createdAt: true } },
        },
      })
    : [];
  const porCorreo = new Map<string, Usuario>(usuarios.map((u) => [u.email, u]));
  const leidos: { userId: string | null; name: string; createdAt: Date; props: unknown }[] = usuarios.length
    ? await prisma.appEvent.findMany({
        where: {
          userId: { in: usuarios.map((u) => u.id) },
          name: { in: [EVENTOS.entroPorWhatsapp, EVENTOS.appAbierta, EVENTOS.recorridoTerminado, EVENTOS.primerCalculoPropio, EVENTOS.leccionTerminada, EVENTOS.pagoUnicoVisto] },
        },
        select: { userId: true, name: true, createdAt: true, props: true },
        orderBy: { createdAt: 'asc' },
      })
    : [];
  // Un recorrido saltado no es un recorrido terminado.
  const eventos = leidos.filter((e) => e.name !== EVENTOS.recorridoTerminado || recorridoCompleto(e));
  const primero = (userId: string, nombre: string) => eventos.find((e) => e.userId === userId && e.name === nombre)?.createdAt;
  const enesimo = (userId: string, nombre: string, n: number) => eventos.filter((e) => e.userId === userId && e.name === nombre)[n - 1]?.createdAt;

  const nombre = await nombresDeAlumnos();
  const platicas: PlaticaCurso[] = club.map((p) => {
    const u = porCorreo.get(correoDeWhatsapp(p.phone));
    const lecciones = u?.project?._count.completedTasks ?? 0;
    const pago = u?.licenses.find((l) => (l.status === 'activada' || l.status === 'nueva') && l.amount > 0);
    const entro = u ? primero(u.id, EVENTOS.entroPorWhatsapp) ?? primero(u.id, EVENTOS.appAbierta) ?? u.createdAt : undefined;
    const iso = (d?: Date | string | number) => (d ? new Date(d).toISOString() : undefined);
    const camino: PasoCamino[] = [
      { label: 'Escribió', hecho: true, cuando: iso(p.started) },
      { label: 'Le llegó el video', hecho: !!p.recibo.entregado || !!p.toco, cuando: p.recibo.entregado },
      { label: 'Lo leyó', hecho: !!p.recibo.leido || !!p.toco, cuando: p.recibo.leido },
      { label: 'Tocó el botón', hecho: !!p.toco || !!u, cuando: iso(p.toco) },
      { label: 'Entró a la app', hecho: !!u, cuando: iso(entro) },
      { label: 'Terminó el recorrido', hecho: !!u && !!primero(u.id, EVENTOS.recorridoTerminado), cuando: iso(u ? primero(u.id, EVENTOS.recorridoTerminado) : undefined) },
      { label: 'Primer cálculo', hecho: !!u && !!primero(u.id, EVENTOS.primerCalculoPropio), cuando: iso(u ? primero(u.id, EVENTOS.primerCalculoPropio) : undefined) },
      { label: '1.ª lección', hecho: lecciones >= 1, cuando: iso(u ? enesimo(u.id, EVENTOS.leccionTerminada, 1) : undefined) },
      { label: '5 lecciones', hecho: lecciones >= 5, cuando: iso(u ? enesimo(u.id, EVENTOS.leccionTerminada, 5) : undefined) },
      { label: 'Vio el pago único', hecho: !!u && !!primero(u.id, EVENTOS.pagoUnicoVisto), cuando: iso(u ? primero(u.id, EVENTOS.pagoUnicoVisto) : undefined) },
      { label: 'Compró', hecho: !!pago, cuando: iso(pago?.createdAt) },
    ];
    const ultimo = [...camino].reverse().find((c) => c.hecho)!;
    const estado = p.baja ? 'Pidió BAJA' : !u && p.follow >= 2 ? 'Le llegaron los 2 seguimientos' : !u && p.follow === 1 ? 'Le llegó la lección 1' : ultimo.label;
    const dias = u ? Math.floor((Date.now() - u.createdAt.getTime()) / DIA) : 0;
    return {
      id: p.id,
      telefono: p.phone,
      userId: u?.id ?? null,
      nombre: p.who || (u ? nombre(u) : ''),
      fuente: p.source,
      empezo: new Date(p.started).toISOString(),
      estado,
      camino,
      dentro: u ? `${lecciones} ${lecciones === 1 ? 'lección hecha' : 'lecciones hechas'} · ${pago ? 'pagado' : `día ${dias + 1} de su prueba`}` : null,
      fallo: p.recibo.fallo && !p.recibo.entregado ? p.recibo.fallo : null,
      mensajes: p.mensajes,
    };
  });

  const embudo = PASOS.map((label, i) => ({ label, n: platicas.filter((p) => p.camino[i].hecho).length }));
  const fuentes = [...new Set(platicas.map((p) => p.fuente))].map((fuente) => {
    const de = platicas.filter((p) => p.fuente === fuente);
    return { fuente, n: de.length, entraron: de.filter((p) => p.camino[4].hecho).length, compraron: de.filter((p) => p.camino[PASOS.indexOf('Compró')].hecho).length };
  });
  return { conectado: true, embudo, platicas, fuentes };
}

/* ── Monitor del WhatsApp (solo lectura) ─────────────────────────────── */

export interface ConversacionMonitor {
  phone: string;
  who: string;
  vendedor: 'curso' | 'club';
  ultimo: string;
  mensajes: { role: 'in' | 'out' | 'sistema'; text: string; at: string }[];
}

export async function leerMonitorWhatsapp(horas: number): Promise<{ conectado: boolean; conversaciones: ConversacionMonitor[] }> {
  const secreto = process.env.CURSO_ENLACE_SECRETO;
  if (!secreto || secreto.length < 16) return { conectado: false, conversaciones: [] };
  const m = Math.floor(Date.now() / 60_000);
  const f = createHmac('sha256', secreto).update(`panel:${m}`).digest('hex');
  try {
    const r = await fetch(`${clubUrl()}/api/ventas/curso/monitor?horas=${horas}&m=${m}&f=${f}`, { cache: 'no-store' });
    const b = (await r.json().catch(() => ({}))) as { ok?: boolean; conversaciones?: ConversacionMonitor[] };
    const lista = (b.conversaciones ?? []).filter((c) => Date.parse(c.ultimo) >= INICIO_DATOS);
    const sinNombre = lista.filter((c) => !c.who);
    if (sinNombre.length) {
      const cuentas = await getPrisma().user.findMany({ where: { email: { in: sinNombre.map((c) => correoDeWhatsapp(c.phone)) } }, select: { id: true, name: true, email: true } });
      const nombre = await nombresDeAlumnos();
      const por = new Map<string, string>(cuentas.map((u: { id: string; name: string; email: string }): [string, string] => [u.email, nombre(u)]));
      for (const c of sinNombre) c.who = por.get(correoDeWhatsapp(c.phone)) ?? '';
    }
    return { conectado: !!b.ok, conversaciones: lista };
  } catch {
    return { conectado: false, conversaciones: [] };
  }
}
