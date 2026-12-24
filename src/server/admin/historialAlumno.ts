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
import { telefonoDeCorreo } from '../auth/whatsapp';
import { getPrisma } from '../licensing/prismaStore';
import { nombresDeAlumnos } from './nombresAlumno';

export interface PasoHistorial {
  cuando: number;
  que: string;
  detalle?: string;
  /** Las visitas seguidas a la misma página se juntan: cuántas fueron. */
  veces?: number;
  /** Cuánto se quedó ahí. */
  segundos?: number;
  /** El tiempo no se midió: sale de la hora del siguiente movimiento. */
  aprox?: boolean;
  /** Es un toque, no una pantalla ni un paso. */
  clic?: boolean;
  /** Nombre de la pantalla, para sumar su tiempo. */
  pantalla?: string;
}

export interface PerfilAlumno {
  nombre: string;
  email: string;
  whatsapp: string | null;
  ultima: number | null;
  segundos: number;
  visitas: number;
  clics: number;
  pantallas: Array<{ pantalla: string; segundos: number; aprox: boolean }>;
  historial: PasoHistorial[];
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
  [/^\/empieza/, 'la página del anuncio (/empieza)'],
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
    case EVENTOS.clic:
      return { que: props.boton ? `Tocó «${String(props.boton)}»` : 'Tocó donde no hay botón', clic: true };
    case EVENTOS.tiempoEnPantalla:
      return null; // No es un paso: se le suma a su pantalla.
    case EVENTOS.visitaReal:
      return null; // Sólo separa personas de robots.
    case EVENTOS.registroEnviado:
      return { que: 'Tocó el botón de registro' };
    case EVENTOS.marketingAutorizado:
      return { que: 'Autorizó promociones por WhatsApp' };
    case EVENTOS.permisoMarcado:
      return { que: 'Marcó la casilla de promociones' };
    case EVENTOS.primeraLeccionTerminada:
      return null; // Ya sale como «Terminó una lección».
    case EVENTOS.pantallaAbierta:
      return { que: `Abrió ${PANTALLAS[String(props.pantalla)] ?? String(props.pantalla ?? 'una pantalla')}` };
    case EVENTOS.registroIniciado:
      return { que: path?.startsWith('/empieza') ? 'Empezó a llenar el registro' : 'Abrió el registro' };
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
    case EVENTOS.videoAvance: {
      const s = Math.max(0, Math.round(Number(props.segundo) || 0));
      return { que: `Pausó el video en ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, detalle: leccion(props.leccion) };
    }
    case EVENTOS.certificacionAbierta:
      return { que: 'Abrió una certificación', detalle: MODULO.get(String(props.curso)) };
    case EVENTOS.certificadoObtenido:
      return { que: 'Obtuvo un certificado', detalle: MODULO.get(String(props.curso)) };
    case EVENTOS.primerCalculoPropio:
      return { que: 'Hizo su primera cuenta con sus datos', detalle: CALCULOS[String(props.tipo)] };
    case EVENTOS.cierreDePruebaVisto:
      return { que: 'Vio el aviso de su último día de prueba' };
    case EVENTOS.ofertaVista:
      return { que: 'Vio la oferta al terminar una lección' };
    case EVENTOS.ofertaRespuesta:
      return { que: props.como === 'comprar' ? 'Tocó «Quiero mi curso completo» en la oferta' : props.como === 'cerrar' ? 'Cerró la oferta con la X' : 'Eligió seguir con su prueba' };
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

const HUECO_MS = 30 * 60_000;
const propsDe = (e: EventoCrudo) => (e.props ?? {}) as Record<string, unknown>;

/** Qué pantalla abre un evento: `llave` como la mide `SeguimientoUso`, y su nombre. */
function pantallaDe(e: EventoCrudo): { llave: string; nombre: string } | null {
  const p = propsDe(e);
  if (e.name === EVENTOS.pantallaAbierta) return { llave: String(p.pantalla), nombre: PANTALLAS[String(p.pantalla)] ?? String(p.pantalla) };
  if (e.name === EVENTOS.leccionAbierta) return { llave: `leccion:${String(p.leccion)}`, nombre: `Lección: ${LECCION.get(String(p.leccion))?.titulo ?? 'otra'}` };
  if (e.name === EVENTOS.pagoUnicoVisto) return { llave: 'paywall', nombre: 'Precio del curso' };
  if (e.name === EVENTOS.pageView && e.path && !/^\/(app|admin|entrar)/.test(e.path)) {
    const n = PAGINAS.find(([re]) => re.test(e.path ?? ''))?.[1] ?? e.path;
    return { llave: e.path, nombre: n.charAt(0).toUpperCase() + n.slice(1) };
  }
  return null;
}

/**
 * Cuánto se quedó en cada pantalla que abrió. Si hay tiempo medido en ese rato,
 * es la suma de sus tramos (salirse a otra app no cuenta). Si no lo hay (lo de
 * antes del 21 dic 2026 en la noche, o si sigue ahí), se calcula hasta el
 * siguiente movimiento, sin pasar de un hueco de 30 minutos.
 */
export function tiemposPorEvento(eventos: EventoCrudo[]): Map<EventoCrudo, Pick<PasoHistorial, 'segundos' | 'aprox' | 'pantalla'>> {
  const orden = [...eventos].sort((a, b) => a.createdAt - b.createdAt);
  const tramos = orden
    .filter((e) => e.name === EVENTOS.tiempoEnPantalla)
    .map((e) => ({ llave: String(propsDe(e).pantalla), segundos: Number(propsDe(e).segundos) || 0, fin: e.createdAt }))
    .map((t) => ({ ...t, inicio: t.fin - t.segundos * 1000 }));
  const abre = orden.map((e, i) => ({ e, i, p: pantallaDe(e) })).filter((x) => x.p);
  const out = new Map<EventoCrudo, Pick<PasoHistorial, 'segundos' | 'aprox' | 'pantalla'>>();

  abre.forEach(({ e, i, p }, k) => {
    const sig = abre[k + 1];
    // Margen de 3 s: el tramo se cierra en el navegador y llega a la base un poco después.
    const medido = tramos
      .filter((t) => t.llave === p!.llave && t.inicio >= e.createdAt - 3000 && t.inicio < (sig?.e.createdAt ?? Infinity))
      .reduce((s, t) => s + t.segundos, 0);
    if (medido) return void out.set(e, { segundos: medido, aprox: false, pantalla: p!.nombre });
    let fin = e.createdAt;
    for (let j = i + 1; j < orden.length && j <= (sig?.i ?? Infinity); j++) {
      if (orden[j].createdAt - fin > HUECO_MS) break;
      fin = orden[j].createdAt;
    }
    const segundos = Math.round((fin - e.createdAt) / 1000);
    if (segundos >= 1) out.set(e, { segundos, aprox: true, pantalla: p!.nombre });
  });

  // El recorrido de bienvenida se anota al salir: su tiempo es el tramo que acaba de cerrarse.
  for (const e of orden) {
    if (e.name !== EVENTOS.recorridoTerminado) continue;
    const s = tramos.filter((t) => t.llave === 'recorrido' && t.fin <= e.createdAt + 5000 && t.fin > e.createdAt - HUECO_MS).reduce((n, t) => n + t.segundos, 0);
    if (s) out.set(e, { segundos: s, aprox: false, pantalla: 'Recorrido de bienvenida' });
  }
  return out;
}

/** Las sumas de arriba del perfil. */
export function resumirPerfil(eventos: EventoCrudo[]): Pick<PerfilAlumno, 'segundos' | 'visitas' | 'clics' | 'pantallas'> {
  const por = new Map<string, { segundos: number; aprox: boolean }>();
  for (const t of tiemposPorEvento(eventos).values()) {
    const g = por.get(t.pantalla!) ?? { segundos: 0, aprox: false };
    por.set(t.pantalla!, { segundos: g.segundos + (t.segundos ?? 0), aprox: g.aprox || !!t.aprox });
  }
  const horas = eventos.map((e) => e.createdAt).sort((a, b) => a - b);
  const pantallas = [...por].map(([pantalla, g]) => ({ pantalla, ...g })).sort((a, b) => b.segundos - a.segundos);
  return {
    segundos: pantallas.reduce((s, p) => s + p.segundos, 0),
    visitas: horas.filter((h, i) => i === 0 || h - horas[i - 1] > HUECO_MS).length,
    clics: eventos.filter((e) => e.name === EVENTOS.clic).length,
    pantallas,
  };
}

/** Del más reciente al más viejo, con las visitas repetidas juntas. */
export function armarHistorial(opts: {
  eventos: EventoCrudo[];
  hechas: Array<{ taskKey: string; doneAt: number }>;
  compra?: { createdAt: number; amount?: number; cortesia: boolean };
}): PasoHistorial[] {
  const pasos: PasoHistorial[] = [];
  const tiempos = tiemposPorEvento(opts.eventos);
  for (const e of opts.eventos) {
    const d = describir(e.name, (e.props ?? {}) as Record<string, unknown>, e.path);
    if (d) pasos.push({ cuando: e.createdAt, ...d, ...tiempos.get(e) });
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
      if (p.segundos) {
        prev.segundos = (prev.segundos ?? 0) + p.segundos;
        prev.aprox = prev.aprox || p.aprox;
      }
      continue;
    }
    juntos.push({ ...p });
  }
  return juntos;
}

/* ─────────────────────────────  Lectura  ───────────────────────────── */


const LIMITE = 4000;

export async function leerPerfilAlumno(userId: string): Promise<PerfilAlumno | null> {
  const db = getPrisma();
  const user = await db.user.findUnique({ where: { id: userId }, select: { id: true, email: true, name: true } });
  if (!user) return null;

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

  const eventos: EventoCrudo[] = [...propios, ...previos].map((e) => ({ name: e.name, path: e.path, props: e.props, createdAt: e.createdAt.getTime() }));
  const historial = armarHistorial({
    eventos,
    hechas: (proyecto?.completedTasks ?? []).map((t) => ({ taskKey: t.taskKey, doneAt: t.doneAt.getTime() })),
    compra: licencia
      ? {
          createdAt: licencia.createdAt.getTime(),
          amount: licencia.amount ?? undefined,
          cortesia: licencia.source === 'cortesia' || !licencia.amount,
        }
      : undefined,
  });
  return {
    nombre: (await nombresDeAlumnos())(user),
    email: user.email,
    whatsapp: telefonoDeCorreo(user.email),
    ultima: historial[0]?.cuando ?? null,
    ...resumirPerfil(eventos),
    historial,
  };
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
