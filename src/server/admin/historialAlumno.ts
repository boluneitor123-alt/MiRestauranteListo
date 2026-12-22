/**
 * Lo que hizo un alumno, paso por paso, para su ficha en el panel.
 *
 * Junta tres fuentes: la bitácora de eventos (lo que se mide en la app), las
 * lecciones que marcó como hechas (con su fecha) y su compra. Lo de antes de
 * registrarse también cuenta: las visitas del mismo equipo antes de crear la
 * cuenta dicen por dónde llegó.
 *
 * `describir` y `armarHistorial` son puros para poder probarlos sin base.
 */

import { CATS, taskKey } from '@/content/route';
import { GIRO_CATS } from '@/content/certificacionesGiro';
import { EVENTOS } from '@/content/medicion';
import { getPrisma } from '../licensing/prismaStore';

export interface PasoHistorial {
  cuando: number;
  que: string;
  detalle?: string;
  /** Las visitas seguidas a la misma página se juntan: cuántas fueron. */
  veces?: number;
}

const LECCION = new Map<string, { titulo: string; modulo: string }>();
const MODULO = new Map<string, string>();
for (const c of [...CATS, ...GIRO_CATS]) {
  MODULO.set(c.id, c.name);
  c.tasks.forEach((t, i) => LECCION.set(taskKey(c.id, i), { titulo: t.t, modulo: c.name }));
}

const PANTALLAS: Record<string, string> = {
  inicio: 'Inicio',
  ruta: 'Mi ruta',
  cursos: 'Certificaciones',
  numeros: 'Mis números',
  costeador: 'Mis números · platillos',
  mas: 'Mi cuenta',
  platillo: 'Costear un platillo',
};

const CALCULOS: Record<string, string> = {
  inversion: 'cuánto necesita para abrir',
  clientes: 'cuántos clientes al día necesita',
  platillo: 'el costo de un platillo',
};

const PAGINAS: Array<[RegExp, string]> = [
  [/^\/$/, 'la página principal'],
  [/^\/cuenta/, 'la página de registro'],
  [/^\/pago/, 'la página de pago'],
  [/^\/app/, 'la app del curso'],
  [/^\/entrar/, 'el enlace de WhatsApp'],
  [/^\/(privacidad|terminos)/, 'los términos o la privacidad'],
];

const leccion = (k: unknown) => {
  const l = LECCION.get(String(k ?? ''));
  return l ? `${l.titulo} (${l.modulo})` : undefined;
};

/** Un evento de la bitácora, en palabras. `null` si no dice nada útil. */
export function describir(name: string, props: Record<string, unknown>, path?: string | null): Omit<PasoHistorial, 'cuando'> | null {
  switch (name) {
    case EVENTOS.pageView: {
      if (path?.startsWith('/admin')) return null;
      const pagina = PAGINAS.find(([re]) => re.test(path ?? ''))?.[1] ?? path ?? 'una página';
      return { que: `Visitó ${pagina}` };
    }
    case EVENTOS.pantallaAbierta:
      return { que: `Abrió ${PANTALLAS[String(props.pantalla)] ?? String(props.pantalla ?? 'una pantalla')}` };
    case EVENTOS.registroIniciado:
      return { que: 'Abrió el registro' };
    case EVENTOS.completeRegistration:
      return { que: 'Creó su cuenta' };
    case EVENTOS.entroPorWhatsapp:
      return { que: 'Entró con el botón de WhatsApp' };
    case EVENTOS.appAbierta: {
      const n = Number(props.lecciones);
      return { que: 'Entró a la app', detalle: Number.isFinite(n) ? `Llevaba ${n} lecciones hechas` : undefined };
    }
    case EVENTOS.recorridoTerminado:
      return { que: props.empezo === false ? 'Se saltó el recorrido de bienvenida' : 'Terminó el recorrido de bienvenida' };
    case EVENTOS.diagnosticoCompletado:
      return { que: 'Contestó el diagnóstico' };
    case EVENTOS.leccionAbierta:
      return { que: 'Abrió una lección', detalle: leccion(props.leccion) };
    case EVENTOS.leccionTerminada:
      return { que: 'Terminó una lección', detalle: leccion(props.leccion) };
    case EVENTOS.videoReproducido:
      return { que: 'Empezó un video', detalle: leccion(props.leccion) };
    case EVENTOS.videoTerminado:
      return { que: 'Vio un video completo', detalle: leccion(props.leccion) };
    case EVENTOS.certificacionAbierta:
      return { que: 'Abrió una certificación', detalle: MODULO.get(String(props.curso)) };
    case EVENTOS.certificadoObtenido:
      return { que: 'Obtuvo un certificado', detalle: MODULO.get(String(props.curso)) };
    case EVENTOS.primerCalculoPropio:
      return { que: 'Hizo su primera cuenta con sus datos', detalle: CALCULOS[String(props.tipo)] };
    case EVENTOS.cierreDePruebaVisto:
      return { que: 'Vio el aviso de su último día de prueba' };
    case EVENTOS.pagoUnicoVisto:
      return { que: 'Vio el precio del curso completo' };
    case EVENTOS.initiateCheckout:
      return { que: 'Abrió la página de pago' };
    case EVENTOS.metodoDePagoElegido:
      return { que: 'Eligió cómo pagar', detalle: props.metodo ? String(props.metodo) : undefined };
    case EVENTOS.fichaOxxoGenerada:
      return { que: 'Generó una ficha para pagar en OXXO' };
    case EVENTOS.appInstalada:
      return { que: 'Instaló la app en su teléfono' };
    case EVENTOS.calculadoraUsada:
      return { que: 'Usó la calculadora de la página principal' };
    case EVENTOS.contactoWhatsApp:
      return { que: 'Tocó el botón de WhatsApp' };
    case EVENTOS.purchase:
      return { que: 'Pagó' };
    default:
      return { que: name };
  }
}

export interface EventoCrudo {
  name: string;
  path?: string | null;
  props: unknown;
  createdAt: number;
}

/** Del más reciente al más viejo, con las visitas repetidas juntas. */
export function armarHistorial(opts: {
  eventos: EventoCrudo[];
  hechas: Array<{ taskKey: string; doneAt: number }>;
  compra?: { createdAt: number; amount?: number; cortesia: boolean };
}): PasoHistorial[] {
  const pasos: PasoHistorial[] = [];
  for (const e of opts.eventos) {
    const d = describir(e.name, (e.props ?? {}) as Record<string, unknown>, e.path);
    if (d) pasos.push({ cuando: e.createdAt, ...d });
  }
  // Terminar una lección ya deja su evento; la marca guardada sólo se añade si no lo hay (las de antes de medir).
  const conEvento = new Set(
    opts.eventos
      .filter((e) => e.name === EVENTOS.leccionTerminada)
      .map((e) => String(((e.props ?? {}) as Record<string, unknown>).leccion ?? '')),
  );
  for (const h of opts.hechas) {
    if (conEvento.has(h.taskKey)) continue;
    pasos.push({ cuando: h.doneAt, que: 'Marcó como hecha', detalle: leccion(h.taskKey) ?? h.taskKey });
  }
  if (opts.compra) {
    pasos.push({
      cuando: opts.compra.createdAt,
      que: opts.compra.cortesia ? 'Recibió acceso de cortesía' : 'Compró el curso completo',
      detalle: !opts.compra.cortesia && opts.compra.amount ? `$${opts.compra.amount.toLocaleString('es-MX')}` : undefined,
    });
  }
  pasos.sort((a, b) => b.cuando - a.cuando);

  // Juntar lo idéntico y seguido (la misma pestaña o la misma página varias veces).
  const juntos: PasoHistorial[] = [];
  for (const p of pasos) {
    const prev = juntos[juntos.length - 1];
    if (prev && prev.que === p.que && prev.detalle === p.detalle) {
      prev.veces = (prev.veces ?? 1) + 1;
      continue;
    }
    juntos.push({ ...p });
  }
  return juntos;
}

/* ─────────────────────────────  Lectura  ───────────────────────────── */


const LIMITE = 600;

export async function leerHistorialAlumno(userId: string): Promise<PasoHistorial[]> {
  const db = getPrisma();
  const user = await db.user.findUnique({ where: { id: userId }, select: { id: true, email: true } });
  if (!user) return [];

  const propios = await db.appEvent.findMany({ where: { userId }, orderBy: { createdAt: 'desc' }, take: LIMITE });
  // Lo que hizo el mismo equipo antes de entrar con su cuenta.
  const equipos = [...new Set(propios.map((e) => e.deviceId).filter(Boolean))] as string[];
  const previos = equipos.length
    ? await db.appEvent.findMany({
        where: { userId: null, deviceId: { in: equipos } },
        orderBy: { createdAt: 'desc' },
        take: LIMITE,
      })
    : [];

  const [proyecto, licencia] = await Promise.all([
    db.project.findFirst({ where: { userId }, select: { completedTasks: { select: { taskKey: true, doneAt: true } } } }),
    db.license.findFirst({
      where: { OR: [{ userId }, { email: user.email }]},
      orderBy: { createdAt: 'desc' },
      select: { createdAt: true, amount: true, source: true },
    }),
  ]);

  return armarHistorial({
    eventos: [...propios, ...previos].map((e) => ({ name: e.name, path: e.path, props: e.props, createdAt: e.createdAt.getTime() })),
    hechas: (proyecto?.completedTasks ?? []).map((t) => ({ taskKey: t.taskKey, doneAt: t.doneAt.getTime() })),
    compra: licencia
      ? {
          createdAt: licencia.createdAt.getTime(),
          amount: licencia.amount ?? undefined,
          cortesia: licencia.source === 'cortesia' || !licencia.amount,
        }
      : undefined,
  });
}

/** La última vez que se le vio hacer algo, por persona (evento, lección marcada o inicio de sesión). */
export async function leerUltimaActividad(): Promise<Map<string, number>> {
  const db = getPrisma();
  const [ev, tareas] = await Promise.all([
    db.appEvent.groupBy({ by: ['userId'], where: { userId: { not: null }, OR: [{ path: null }, { NOT: { path: { startsWith: '/admin' } } }] }, _max: { createdAt: true } }),
    db.completedTask.groupBy({ by: ['projectId'], _max: { doneAt: true } }),
  ]);
  const proyectos = await db.project.findMany({ select: { id: true, userId: true } });
  const duenio = new Map(proyectos.map((p) => [p.id, p.userId]));
  const out = new Map<string, number>();
  const subir = (uid: string | null | undefined, d: Date | null | undefined) => {
    if (!uid || !d) return;
    const t = d.getTime();
    if (t > (out.get(uid) ?? 0)) out.set(uid, t);
  };
  for (const e of ev) subir(e.userId, e._max.createdAt);
  for (const t of tareas) subir(duenio.get(t.projectId), t._max.doneAt);
  return out;
}
