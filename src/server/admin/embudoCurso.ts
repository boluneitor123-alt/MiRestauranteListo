import { nombresDeAlumnos, NOMBRE_GENERICO } from './nombresAlumno';
import { INICIO_DATOS, desdeInicio } from '@/domain/inicioDatos';
import { getPrisma } from '@/server/licensing/prismaStore';
import { EVENTOS } from '@/content/medicion';
import { equiposReales } from '@/domain/visitaReal';
import { ROUTE_MODULES } from '@/content/route';
import { minutosDeLeccion } from '@/content/leccionesMeta';
import { telefonoDeCorreo } from '@/server/auth/whatsapp';

/**
 * Lo que el panel del curso enseña de la bitácora `app_events`: el embudo del
 * sitio a la compra, quién está en prueba y qué ha hecho (activación), y la
 * actividad en vivo. Todo sale de eventos reales; nada se estima.
 */

const DIA = 86_400_000;
/** La primera lección de la ruta, leída del contenido (no se escribe a mano). */
const PRIMERA = ROUTE_MODULES[0].tasks[0].title;

export interface PasoEmbudo {
  id: string;
  label: string;
  n: number;
}

export interface Embudo {
  pasos: PasoEmbudo[];
  /** `robots`: abrieron la página y no hicieron nada más. */
  fuentes: Array<{ fuente: string; visitas: number; robots: number; registros: number; compras: number }>;
  /** Los mismos, de todo el sitio. No entran en `pasos`. */
  robots: number;
}

/**
 * Lo que hace el dueño con su cuenta de administrador no es un cliente: no cuenta.
 * Las visitas sin cuenta sí (un `notIn` solo las quitaría, por ser nulas).
 */
async function sinAdmins() {
  const admins = await getPrisma().user.findMany({ where: { role: 'admin' }, select: { id: true } });
  return { OR: [{ userId: null }, { userId: { notIn: admins.map((a: { id: string }) => a.id) } }] };
}

/** «Saltar» también cierra el recorrido (`empezo: false`), pero eso no es terminarlo. */
export const recorridoCompleto = (e: { name: string; props?: unknown }): boolean =>
  e.name === EVENTOS.recorridoTerminado && (e.props as { empezo?: unknown } | null | undefined)?.empezo !== false;

const distintos = (filas: Array<{ deviceId: string | null; userId: string | null }>, por: 'equipo' | 'cuenta') =>
  new Set(filas.map((f) => (por === 'cuenta' ? f.userId : f.deviceId)).filter(Boolean)).size;

export async function leerEmbudo(desdeMs: number, hastaMs: number): Promise<Embudo> {
  const prisma = getPrisma();
  const desde = new Date(desdeInicio(desdeMs));
  const hasta = new Date(hastaMs);
  const ev = await prisma.appEvent.findMany({
    where: { createdAt: { gte: desde, lt: hasta }, ...(await sinAdmins()) },
    select: { name: true, deviceId: true, userId: true, path: true, source: true, props: true },
  });
  const de = (nombre: string, filtro?: (e: (typeof ev)[number]) => boolean) =>
    ev.filter((e) => e.name === nombre && (!filtro || filtro(e)));

  const reales = equiposReales(ev);
  const esReal = (e: { deviceId: string | null }) => !!e.deviceId && reales.has(e.deviceId);
  const visitas = de(EVENTOS.pageView, (e) => !e.path?.startsWith('/app') && !e.path?.startsWith('/admin'));

  // Cuentas que llegaron a 5 lecciones en la ventana (el evento trae cuántas lleva).
  const cinco = new Set(
    de(EVENTOS.leccionTerminada, (e) => Number((e.props as Record<string, unknown>)?.hechas ?? 0) >= 5).map((e) => e.userId),
  );
  cinco.delete(null);

  const compras = await prisma.license.findMany({
    where: { createdAt: { gte: desde, lt: hasta }, status: { notIn: ['reembolsada', 'revocada'] }, amount: { gt: 0 } },
    select: { userId: true, originDeviceId: true },
  });

  const pasos: PasoEmbudo[] = [
    { id: 'visita', label: 'Visitaron el sitio', n: distintos(visitas.filter(esReal), 'equipo') },
    { id: 'registro', label: 'Abrieron el registro', n: distintos(de(EVENTOS.registroIniciado, esReal), 'equipo') },
    { id: 'cuenta', label: 'Crearon su cuenta', n: distintos(de(EVENTOS.completeRegistration), 'cuenta') },
    { id: 'app', label: 'Entraron a la app', n: distintos(de(EVENTOS.appAbierta), 'cuenta') },
    { id: 'recorrido', label: 'Terminaron el recorrido', n: distintos(de(EVENTOS.recorridoTerminado, recorridoCompleto), 'cuenta') },
    { id: 'video', label: 'Empezaron un video', n: distintos(de(EVENTOS.videoReproducido), 'cuenta') },
    { id: 'videoFin', label: 'Vieron un video completo', n: distintos(de(EVENTOS.videoTerminado), 'cuenta') },
    { id: 'leccion', label: 'Terminaron su 1.ª lección', n: distintos(de(EVENTOS.leccionTerminada), 'cuenta') },
    { id: 'cinco', label: 'Llegaron a 5 lecciones', n: cinco.size },
    { id: 'pagovisto', label: 'Vieron el pago único', n: distintos(de(EVENTOS.pagoUnicoVisto), 'cuenta') },
    { id: 'checkout', label: 'Abrieron la página de pago', n: distintos(de(EVENTOS.initiateCheckout, esReal), 'equipo') },
    { id: 'oxxo', label: 'Generaron ficha OXXO', n: distintos(de(EVENTOS.fichaOxxoGenerada), 'equipo') },
    { id: 'compra', label: 'Compraron', n: compras.length },
  ];

  const porFuente = new Map<string, { visitas: Set<string>; robots: Set<string>; registros: Set<string> }>();
  for (const e of ev) {
    const f = e.source || 'directo';
    if (!porFuente.has(f)) porFuente.set(f, { visitas: new Set(), robots: new Set(), registros: new Set() });
    const g = porFuente.get(f)!;
    if (e.name === EVENTOS.pageView && e.deviceId) (esReal(e) ? g.visitas : g.robots).add(e.deviceId);
    if (e.name === EVENTOS.completeRegistration && (e.userId || e.deviceId)) g.registros.add((e.userId || e.deviceId)!);
  }
  // Compras por fuente: la fuente del equipo con que pagó.
  const fuenteDeEquipo = new Map<string, string>();
  for (const e of ev) if (e.deviceId && e.source && !fuenteDeEquipo.has(e.deviceId)) fuenteDeEquipo.set(e.deviceId, e.source);
  const comprasPorFuente = new Map<string, number>();
  for (const c of compras) {
    const f = (c.originDeviceId && fuenteDeEquipo.get(c.originDeviceId)) || 'directo';
    comprasPorFuente.set(f, (comprasPorFuente.get(f) ?? 0) + 1);
  }
  const fuentes = [...porFuente.entries()]
    .map(([fuente, g]) => ({ fuente, visitas: g.visitas.size, robots: g.robots.size, registros: g.registros.size, compras: comprasPorFuente.get(fuente) ?? 0 }))
    .sort((a, b) => b.visitas - a.visitas || b.robots - a.robots)
    .slice(0, 12);

  return { pasos, fuentes, robots: distintos(visitas.filter((e) => !esReal(e)), 'equipo') };
}

export interface FilaActivacion {
  userId: string;
  nombre: string;
  email: string;
  creada: string;
  ultimaVez: string | null;
  lecciones: number;
  videos: number;
  certificaciones: number;
  vioPago: boolean;
  pagado: boolean;
  diasDePrueba: number | null;
  atorado: string;
  mensaje: string;
  /** Su camino dentro de la app, como en el Club. */
  camino: { label: string; hecho: boolean }[];
  /** Entró con el botón de WhatsApp: su teléfono (es su usuario). */
  whatsapp: string | null;
}

/** Quién se registró y qué ha hecho, con el mensaje sugerido según dónde va. */
export async function leerActivacion(trialDays: number): Promise<FilaActivacion[]> {
  const prisma = getPrisma();
  const usuarios = await prisma.user.findMany({
    where: { role: 'owner', createdAt: { gte: new Date(INICIO_DATOS) } },
    orderBy: { createdAt: 'desc' },
    take: 200,
    select: {
      id: true,
      name: true,
      email: true,
      createdAt: true,
      lastLoginAt: true,
      project: { select: { _count: { select: { completedTasks: true } } } },
      licenses: { select: { status: true, amount: true } },
    },
  });
  const ids = usuarios.map((u) => u.id);
  const ev = await prisma.appEvent.findMany({
    where: { userId: { in: ids } },
    select: { userId: true, name: true, createdAt: true, props: true },
    orderBy: { createdAt: 'desc' },
  });
  const porUsuario = new Map<string, typeof ev>();
  for (const e of ev) {
    if (!e.userId) continue;
    if (!porUsuario.has(e.userId)) porUsuario.set(e.userId, []);
    porUsuario.get(e.userId)!.push(e);
  }

  const nombre = await nombresDeAlumnos();
  return usuarios.map((u) => {
    const mios = porUsuario.get(u.id) ?? [];
    const cuenta = (n: string) => mios.filter((e) => e.name === n).length;
    const lecciones = u.project?._count.completedTasks ?? 0;
    const pagado = u.licenses.some((l) => (l.status === 'activada' || l.status === 'nueva') && l.amount > 0);
    const dias = Math.floor((Date.now() - u.createdAt.getTime()) / DIA);
    const diasDePrueba = pagado ? null : Math.max(0, trialDays - dias);
    const videos = cuenta(EVENTOS.videoReproducido);
    const vioPago = cuenta(EVENTOS.pagoUnicoVisto) > 0;
    const ultima = mios[0]?.createdAt ?? u.lastLoginAt ?? null;
    // Sin su nombre de verdad se saluda sin nombre: «Hola Alumno» o «Hola Futuro» suena a robot.
    const primer = u.name && u.name !== NOMBRE_GENERICO ? u.name.split(' ')[0] : '';
    const hola = `Hola${primer ? ` ${primer}` : ''}, soy Alexis de MiRestauranteListo.`;
    let atorado: string;
    let mensaje: string;
    if (pagado) {
      atorado = 'Ya pagó';
      mensaje = `${hola} ¡Gracias por confiar en el curso! ¿Cómo vas con tu ruta? Si te atoras en algo, aquí estoy.`;
    } else if (!mios.some((e) => e.name === EVENTOS.appAbierta)) {
      atorado = 'No ha entrado a la app';
      mensaje = `${hola} Vi que creaste tu cuenta del curso. Tu primera lección, «${PRIMERA}», dura ${minutosDeLeccion(PRIMERA)} minutos: ¿te ayudo a empezar?`;
    } else if (lecciones === 0) {
      atorado = 'Entró pero no termina una lección';
      mensaje = `${hola} Ya estás dentro del curso. Empieza con «${PRIMERA}»: son ${minutosDeLeccion(PRIMERA)} minutos y con eso ya sabes qué abrir. ¿Te ayudo?`;
    } else if (lecciones < 5) {
      atorado = `Lleva ${lecciones} lección${lecciones === 1 ? '' : 'es'}`;
      mensaje = `${hola} ¡Vas muy bien con tus primeras lecciones! ¿Qué negocio estás armando? Te digo cuáles te convienen después.`;
    } else if (diasDePrueba !== null && diasDePrueba <= 2) {
      atorado = `Su prueba termina en ${diasDePrueba} día${diasDePrueba === 1 ? '' : 's'}`;
      mensaje = `${hola} Tu prueba del curso termina pronto y ya llevas ${lecciones} lecciones. Con el pago único te quedas con todo de por vida. ¿Tienes alguna duda?`;
    } else {
      atorado = vioPago ? 'Vio el pago y no compró' : `Lleva ${lecciones} lecciones`;
      mensaje = `${hola} Ya llevas ${lecciones} lecciones del curso. ¿Qué te ha servido más? Si quieres desbloquear todo, te paso el enlace.`;
    }
    return {
      userId: u.id,
      nombre: nombre(u),
      email: u.email,
      creada: u.createdAt.toISOString(),
      ultimaVez: ultima ? ultima.toISOString() : null,
      lecciones,
      videos,
      certificaciones: cuenta(EVENTOS.certificadoObtenido),
      vioPago,
      pagado,
      diasDePrueba,
      atorado,
      mensaje,
      camino: [
        { label: 'Entró a la app', hecho: mios.some((e) => e.name === EVENTOS.appAbierta) },
        { label: 'Terminó el recorrido', hecho: mios.some(recorridoCompleto) },
        { label: 'Empezó un video', hecho: videos > 0 },
        { label: 'Vio un video completo', hecho: mios.some((e) => e.name === EVENTOS.videoTerminado) },
        { label: '1.ª lección', hecho: lecciones >= 1 },
        { label: '5 lecciones', hecho: lecciones >= 5 },
        { label: 'Vio el pago único', hecho: vioPago },
        { label: 'Compró', hecho: pagado },
      ],
      whatsapp: telefonoDeCorreo(u.email),
    };
  });
}

export interface FilaActividad {
  cuando: string;
  /** Para abrir su perfil; vacío si todavía no tiene cuenta. */
  userId: string | null;
  quien: string;
  evento: string;
  detalle: string;
  fuente: string;
}

const NOMBRES: Record<string, string> = {
  [EVENTOS.pageView]: 'Visitó una página',
  [EVENTOS.registroIniciado]: 'Abrió el registro',
  [EVENTOS.permisoMarcado]: 'Marcó la casilla de promociones',
  [EVENTOS.verApp]: 'Tocó «Ver la app»',
  [EVENTOS.leadIntent]: 'Empezó a escribir su WhatsApp',
  [EVENTOS.registroEnviado]: 'Tocó el botón de registro',
  [EVENTOS.marketingAutorizado]: 'Autorizó promociones por WhatsApp',
  [EVENTOS.primeraLeccionTerminada]: 'Terminó su primera lección',
  [EVENTOS.lead]: 'Tocó «Empezar» en la portada',
  [EVENTOS.contactoWhatsApp]: 'Tocó «Abrir WhatsApp»',
  [EVENTOS.completeRegistration]: 'Creó su cuenta',
  [EVENTOS.appAbierta]: 'Entró a la app',
  [EVENTOS.recorridoTerminado]: 'Terminó el recorrido',
  [EVENTOS.leccionAbierta]: 'Abrió una lección',
  [EVENTOS.leccionTerminada]: 'Terminó una lección',
  [EVENTOS.videoReproducido]: 'Empezó un video',
  [EVENTOS.videoAvance]: 'Pausó un video',
  [EVENTOS.videoTerminado]: 'Vio un video completo',
  [EVENTOS.certificacionAbierta]: 'Abrió una certificación',
  [EVENTOS.certificadoObtenido]: 'Obtuvo un certificado',
  [EVENTOS.pagoUnicoVisto]: 'Vio el pago único',
  [EVENTOS.initiateCheckout]: 'Abrió la página de pago',
  [EVENTOS.metodoDePagoElegido]: 'Eligió método de pago',
  [EVENTOS.fichaOxxoGenerada]: 'Generó ficha OXXO',
  [EVENTOS.diagnosticoCompletado]: 'Contestó el diagnóstico',
  [EVENTOS.appInstalada]: 'Instaló la app',
  [EVENTOS.entroPorWhatsapp]: 'Entró con el botón de WhatsApp',
  [EVENTOS.primerCalculoPropio]: 'Hizo su primera cuenta',
  [EVENTOS.cierreDePruebaVisto]: 'Vio el cierre de su prueba',
  [EVENTOS.ofertaVista]: 'Vio la oferta al terminar una lección',
  [EVENTOS.ofertaRespuesta]: 'Contestó la oferta',
  [EVENTOS.calculadoraUsada]: 'Usó la calculadora',
};

/** Lo último que pasó, en vivo (sin las visitas sueltas, salvo las de /empieza). */
export async function leerActividad(limite = 200): Promise<FilaActividad[]> {
  const prisma = getPrisma();
  const ev = await prisma.appEvent.findMany({
    // Las visitas sueltas serían ruido, salvo la llegada a /empieza: es la entrada de los anuncios.
    where: {
      createdAt: { gte: new Date(INICIO_DATOS) },
      // Los toques y tiempos van en el perfil de cada quien: aquí taparían lo demás.
      name: { notIn: [EVENTOS.clic, EVENTOS.tiempoEnPantalla, EVENTOS.visitaReal] },
      AND: [await sinAdmins()],
      OR: [{ name: { not: EVENTOS.pageView } }, { name: EVENTOS.pageView, path: { startsWith: '/empieza' } }],
    },
    orderBy: { createdAt: 'desc' },
    take: limite,
  });
  const ids = [...new Set(ev.map((e) => e.userId).filter(Boolean))] as string[];
  const usuarios = await prisma.user.findMany({ where: { id: { in: ids } }, select: { id: true, name: true, email: true } });
  // Con todo lo que ha hecho cada equipo se sabe si es una persona.
  const equipos = [...new Set(ev.map((e) => e.deviceId).filter(Boolean))] as string[];
  const reales = equiposReales(
    await prisma.appEvent.findMany({
      where: { deviceId: { in: equipos }, createdAt: { gte: new Date(INICIO_DATOS) } },
      select: { name: true, deviceId: true, userId: true, props: true },
    }),
  );
  const nombre = await nombresDeAlumnos();
  const quien = new Map(usuarios.map((u) => [u.id, nombre(u)]));
  return ev.map((e) => {
    const p = (e.props ?? {}) as Record<string, unknown>;
    // Al que acaba de llegar se le da un rato antes de sospechar.
    const robot = !e.userId && !reales.has(e.deviceId ?? '') && Date.now() - e.createdAt.getTime() > 60_000;
    const detalle = [...Object.entries(p).map(([k, v]) => `${k}: ${String(v)}`), ...(robot ? ['posible robot'] : [])].join(' · ');
    return {
      cuando: e.createdAt.toISOString(),
      userId: e.userId && quien.has(e.userId) ? e.userId : null,
      quien: (e.userId && quien.get(e.userId)) || `Visitante ${(e.deviceId ?? '').slice(0, 6)}`,
      evento: e.name === EVENTOS.recorridoTerminado && !recorridoCompleto(e) ? 'Se saltó el recorrido' : e.name === EVENTOS.pageView && e.path?.startsWith('/empieza') ? 'Llegó a la página de registro' : NOMBRES[e.name] ?? e.name,
      detalle,
      fuente: e.source || 'directo',
    };
  });
}

/* ── Sumatoria por periodo (pestaña En vivo) ────────────────────────────── */

export interface FilaResumen {
  id: string;
  label: string;
  /** Personas distintas (su cuenta si la tiene; si no, su equipo). */
  personas: number;
  /** Cuántas veces pasó en total. */
  veces: number;
}

export interface Resumen {
  desde: string;
  hasta: string;
  filas: FilaResumen[];
}

/**
 * Cada actividad sumada en el periodo, en el orden del embudo: visitas, registro, app, lecciones,
 * videos, certificaciones, pago. Sale de la bitácora tal cual; las compras, de las licencias.
 */
export async function leerResumen(desdeMs: number, hastaMs: number): Promise<Resumen> {
  const prisma = getPrisma();
  const desde = new Date(desdeInicio(desdeMs));
  const hasta = new Date(Math.max(hastaMs, desde.getTime()));
  const ev = await prisma.appEvent.findMany({
    where: { createdAt: { gte: desde, lt: hasta }, ...(await sinAdmins()) },
    select: { name: true, deviceId: true, userId: true, path: true, props: true },
  });
  type E = (typeof ev)[number];
  const fila = (id: string, label: string, filtro: (e: E) => boolean): FilaResumen => {
    const de = ev.filter(filtro);
    return { id, label, veces: de.length, personas: new Set(de.map((e) => e.userId || e.deviceId).filter(Boolean)).size };
  };
  const es = (nombre: string) => (e: E) => e.name === nombre;
  const fuera = (e: E) => !e.path?.startsWith('/app') && !e.path?.startsWith('/admin');
  const hechas = (e: E) => Number((e.props as Record<string, unknown> | null)?.hechas ?? 0);
  const como = (e: E) => (e.props as Record<string, unknown> | null)?.como;

  const reales = equiposReales(ev);
  const esReal = (e: E) => !!e.userId || reales.has(e.deviceId ?? '');

  const filas: FilaResumen[] = [
    fila('visitas', 'Visitas al sitio', (e) => e.name === EVENTOS.pageView && fuera(e) && esReal(e)),
    fila('robots', 'Posibles robots (abrieron y no hicieron nada)', (e) => e.name === EVENTOS.pageView && fuera(e) && !esReal(e)),
    fila('empieza', 'Llegaron a la página de registro (/empieza)', (e) => e.name === EVENTOS.pageView && !!e.path?.startsWith('/empieza') && esReal(e)),
    fila('verApp', 'Tocaron «Ver la app» o el botón de abajo', (e) => e.name === EVENTOS.verApp && !!e.path?.startsWith('/empieza')),
    fila('sonido', 'Activaron el sonido del video', (e) => e.name === EVENTOS.videoReproducido && !!e.path?.startsWith('/empieza')),
    fila('escribio', 'Empezaron a llenar el formulario (/empieza)', (e) => (e.name === EVENTOS.leadIntent || e.name === EVENTOS.registroIniciado) && esReal(e) && !!e.path?.startsWith('/empieza')),
    fila('marco', 'Marcaron la casilla de promociones', es(EVENTOS.permisoMarcado)),
    fila('registroIniciado', 'Tocaron el botón de registro (/empieza)', es(EVENTOS.registroEnviado)),
    fila('registro', 'Crearon su cuenta', es(EVENTOS.completeRegistration)),
    fila('lead', 'Autorizaron promociones por WhatsApp', (e) => e.name === EVENTOS.marketingAutorizado || (e.name === EVENTOS.lead && !!e.path?.startsWith('/empieza'))),
    fila('yaTenia', 'Ya tenían cuenta y tocaron «Abrir WhatsApp»', (e) => e.name === EVENTOS.contactoWhatsApp && !!e.path?.startsWith('/empieza')),
    fila('whatsapp', 'Entraron con el botón de WhatsApp', es(EVENTOS.entroPorWhatsapp)),
    fila('app', 'Entraron a la app', es(EVENTOS.appAbierta)),
    fila('recorrido', 'Terminaron el recorrido', recorridoCompleto),
    fila('recorridoSaltado', 'Se saltaron el recorrido', (e) => e.name === EVENTOS.recorridoTerminado && !recorridoCompleto(e)),
    fila('leccionAbierta', 'Abrieron una lección', es(EVENTOS.leccionAbierta)),
    fila('primera', 'Terminaron su primera lección', (e) => e.name === EVENTOS.leccionTerminada && hechas(e) === 1),
    fila('leccion', 'Lecciones terminadas', es(EVENTOS.leccionTerminada)),
    fila('cinco', 'Llegaron a 5 lecciones', (e) => e.name === EVENTOS.leccionTerminada && hechas(e) >= 5),
    fila('video', 'Empezaron un video de lección', (e) => e.name === EVENTOS.videoReproducido && !e.path?.startsWith('/empieza')),
    fila('videoFin', 'Vieron un video completo', es(EVENTOS.videoTerminado)),
    fila('calculo', 'Hicieron su primera cuenta', es(EVENTOS.primerCalculoPropio)),
    fila('certAbierta', 'Abrieron una certificación', es(EVENTOS.certificacionAbierta)),
    fila('certificado', 'Obtuvieron un certificado', es(EVENTOS.certificadoObtenido)),
    fila('instalada', 'Instalaron la app', es(EVENTOS.appInstalada)),
    fila('cierre', 'Vieron el cierre de su prueba', es(EVENTOS.cierreDePruebaVisto)),
    fila('ofertaVista', 'Vieron la oferta al terminar una lección', es(EVENTOS.ofertaVista)),
    fila('ofertaSi', 'Tocaron «Quiero mi curso completo» en la oferta', (e) => e.name === EVENTOS.ofertaRespuesta && como(e) === 'comprar'),
    fila('ofertaNo', 'Cerraron la oferta y siguieron', (e) => e.name === EVENTOS.ofertaRespuesta && como(e) !== 'comprar'),
    fila('pagoVisto', 'Vieron el pago único', es(EVENTOS.pagoUnicoVisto)),
    fila('checkout', 'Abrieron la página de pago', (e) => e.name === EVENTOS.initiateCheckout && esReal(e)),
    fila('metodo', 'Eligieron método de pago', es(EVENTOS.metodoDePagoElegido)),
    fila('oxxo', 'Generaron ficha OXXO', es(EVENTOS.fichaOxxoGenerada)),
  ];

  const compras = await prisma.license.findMany({
    where: { createdAt: { gte: desde, lt: hasta }, status: { notIn: ['reembolsada', 'revocada'] }, amount: { gt: 0 } },
    select: { userId: true },
  });
  filas.push({ id: 'compra', label: 'Compraron', veces: compras.length, personas: new Set(compras.map((c) => c.userId).filter(Boolean)).size });

  return { desde: desde.toISOString(), hasta: hasta.toISOString(), filas };
}
