/**
 * Medición de Meta (píxel + API de Conversiones). Ver `MEDICION.md`.
 *
 * El id del píxel sale **sólo** de la variable de entorno, sin valor por
 * omisión. Antes había uno escrito aquí, y resultó pertenecer al portafolio de
 * otra persona: si la variable faltaba o venía mal escrita, el sitio le habría
 * mandado el comportamiento de nuestros visitantes a un desconocido, en
 * silencio. Sin id no se mide, que es el fallo correcto.
 *
 * El token de la API de Conversiones NO va aquí: es secreto, vive sólo en el
 * servidor y nunca lleva el prefijo `NEXT_PUBLIC_`.
 */

export const pixelId = (): string => (process.env.NEXT_PUBLIC_FB_PIXEL_ID ?? '').trim();

/** Sin id no hay a dónde medir. */
export const pixelConfigurado = (): boolean => pixelId().length > 0;

/**
 * Todo lo que medimos, en un solo lugar.
 *
 * Había dos módulos de medición conviviendo —éste y `src/lib/track.ts`— y según
 * por dónde entrara la persona medía uno u otro. Sólo éste tenía la cola que
 * espera al píxel, así que la landing perdía eventos y el resto de la app no.
 * Ahora es uno.
 */
export const EVENTOS = {
  /* Estándar de Meta: el nombre respeta mayúsculas y va con `track`. */
  pageView: 'PageView',
  lead: 'Lead',
  startTrial: 'StartTrial',
  completeRegistration: 'CompleteRegistration',
  initiateCheckout: 'InitiateCheckout',
  purchase: 'Purchase',
  /* Propios. Renombrarlos rompe el historial acumulado en Meta. */
  leadIntent: 'LeadIntent',
  registroIniciado: 'RegistroIniciado',
  calculadoraUsada: 'CalculadoraUsada',
  diagnosticoCompletado: 'DiagnosticoCompletado',
  videoDemo25: 'VideoDemo25',
  videoDemo50: 'VideoDemo50',
  videoDemo75: 'VideoDemo75',
  videoObjecion: 'VideoObjecion',
  contactoWhatsApp: 'ContactoWhatsApp',
  /* Dentro de la app del curso (18 dic 2026): lo que hace el alumno. */
  appAbierta: 'AppAbierta',
  recorridoTerminado: 'RecorridoTerminado',
  leccionAbierta: 'LeccionAbierta',
  leccionTerminada: 'LeccionTerminada',
  videoReproducido: 'VideoReproducido',
  videoTerminado: 'VideoTerminado',
  certificacionAbierta: 'CertificacionAbierta',
  certificadoObtenido: 'CertificadoObtenido',
  pagoUnicoVisto: 'PagoUnicoVisto',
  metodoDePagoElegido: 'MetodoDePagoElegido',
  fichaOxxoGenerada: 'FichaOxxoGenerada',
  appInstalada: 'AppInstalada',
  /* Entró con el botón de WhatsApp (su teléfono es su usuario). */
  entroPorWhatsapp: 'EntroPorWhatsapp',
  /* Su primer resultado con SUS datos (inversión, clientes al día o un platillo): la activación que cuenta. */
  primerCalculoPropio: 'PrimerCalculoPropio',
  /* Vio la pantalla del último día de prueba. */
  cierreDePruebaVisto: 'CierreDePruebaVisto',
  /* La oferta a pantalla completa al terminar una lección, y qué hizo con ella (comprar, seguir o cerrar). */
  ofertaVista: 'OfertaVista',
  ofertaRespuesta: 'OfertaRespuesta',
  /* Página /empieza (diseño B, 21 dic 2026). */
  permisoMarcado: 'PermisoMarcado',
  verApp: 'VerApp',
  /* Embudo de anuncios, cada paso con su propio evento (21 dic 2026). */
  visitaLanding: 'VisitaLanding',
  marketingAutorizado: 'MarketingAutorizado',
  /* Sólo desde el servidor, una vez por cuenta. */
  primeraLeccionTerminada: 'PrimeraLeccionTerminada',
  /* Sólo para el panel: tocó el botón de registro (haya salido bien o no). */
  registroEnviado: 'RegistroEnviado',
  /* Sólo para el panel (no va al píxel): qué pestaña abrió dentro de la app. */
  pantallaAbierta: 'PantallaAbierta',
  /* Sólo para el panel: cada toque y cuánto se quedó en cada pantalla (`SeguimientoUso`). */
  clic: 'Clic',
  tiempoEnPantalla: 'TiempoEnPantalla',
  /* Sólo para el panel: tocó, deslizó, escribió o se quedó un rato. Los robots que revisan enlaces no lo mandan. */
  visitaReal: 'VisitaReal',
  /* En qué segundo dejó un video, para seguir ahí cuando vuelva. */
  videoAvance: 'VideoAvance',
} as const;

export type EventoMedicion = (typeof EVENTOS)[keyof typeof EVENTOS];

/**
 * Cuáles son estándar de Meta.
 *
 * La diferencia importa: un estándar va con `track` y Meta lo entiende para
 * optimizar campañas; con `trackCustom` queda como personalizado aunque se
 * llame igual, y no sirve para optimizar. Es el error que se hace solo al
 * renombrar un evento sin mover de lista.
 */
const ESTANDAR: ReadonlySet<string> = new Set<EventoMedicion>([
  EVENTOS.pageView,
  EVENTOS.lead,
  EVENTOS.startTrial,
  EVENTOS.completeRegistration,
  EVENTOS.initiateCheckout,
  EVENTOS.purchase,
]);

export const esEstandar = (evento: string): boolean => ESTANDAR.has(evento);

type Fbq = (
  comando: 'track' | 'trackCustom' | 'init',
  evento: string,
  datos?: Record<string, unknown>,
  opciones?: { eventID?: string },
) => void;

declare global {
  interface Window {
    fbq?: Fbq;
  }
}

type Pendiente = [
  'track' | 'trackCustom',
  string,
  Record<string, unknown> | undefined,
  { eventID?: string } | undefined,
];

/*
  El código base del píxel entra con `afterInteractive`, así que `fbq` puede no
  existir todavía cuando una pantalla monta y quiere medir algo. Sin esta cola
  esos eventos se perdían en silencio: no falla nada, simplemente no llegan.
  Pasó con `RegistroIniciado`, que dispara al montar `/cuenta#signup`.
*/
const pendientes: Pendiente[] = [];
let reintento: ReturnType<typeof setTimeout> | undefined;
/** ~10 s a 200 ms. Si en ese rato no apareció, hay un bloqueador y no va a haber. */
let intentos = 0;

function vaciar(): void {
  if (typeof window === 'undefined') return;
  if (!window.fbq) {
    if (intentos >= 50 || reintento) return;
    intentos += 1;
    reintento = setTimeout(() => {
      reintento = undefined;
      vaciar();
    }, 200);
    return;
  }
  while (pendientes.length) {
    const [comando, evento, datos, opciones] = pendientes.shift() as Pendiente;
    try {
      window.fbq(comando, evento, datos, opciones);
    } catch {
      // Un error del píxel no es asunto de quien está usando la app.
    }
  }
}

/**
 * Manda un evento al píxel, o lo guarda hasta que el píxel exista.
 *
 * Nunca lanza: la medición no puede tumbar una pantalla. Si el script nunca
 * carga —bloqueador, red caída, alguien sin JavaScript— la cola se abandona.
 */
function enviar(
  comando: 'track' | 'trackCustom',
  evento: string,
  datos?: Record<string, unknown>,
  opciones?: { eventID?: string },
): void {
  if (typeof window === 'undefined') return;
  pendientes.push([comando, evento, datos, opciones]);
  vaciar();
}

/** Los que ya se contaron en esta carga, para los que van una sola vez. */
const yaMedidos = new Set<string>();

/**
 * Mide un evento. Es la única puerta: no hay otro módulo de medición.
 *
 * `track` o `trackCustom` lo decide la lista de estándar, no quien llama: así
 * un evento no puede quedar como personalizado por descuido al renombrarlo.
 *
 * `eventID` sirve para deduplicar contra el mismo evento mandado por el
 * servidor: Meta une los dos y cuenta uno. Tiene que ser idéntico en ambos.
 *
 * `unaVez` evita repetirlo dentro de la misma carga de página. No protege entre
 * recargas: para eso está la marca en el proyecto, o el servidor.
 *
 * `sinEspejo`: el servidor ya lo guardó en la bitácora; aquí sólo va al píxel.
 */
export function medir(
  nombre: EventoMedicion,
  datos: Record<string, unknown> = {},
  opciones: { eventID?: string; unaVez?: boolean; sinEspejo?: boolean } = {},
): void {
  if (typeof window === 'undefined') return;
  if (opciones.unaVez) {
    if (yaMedidos.has(nombre)) return;
    yaMedidos.add(nombre);
  }

  enviar(esEstandar(nombre) ? 'track' : 'trackCustom', nombre, datos, { eventID: opciones.eventID });
  if (!opciones.sinEspejo) espejo(nombre, datos);

  // El dataLayer sigue para lo que se conecte después (Tag Manager, Analytics).
  try {
    const w = window as unknown as { dataLayer?: unknown[] };
    (w.dataLayer ??= []).push({ event: nombre, ...datos });
  } catch {
    // Igual que el píxel: la medición no interrumpe nada.
  }
}

/* ─────────────────  Espejo en nuestra bitácora (panel)  ───────────────── */

const CLAVE_FUENTE = 'mrl.fuente';
const CLAVE_EQUIPO = 'mrl.device.v1';

/**
 * De dónde llegó: `utm_source` o, si trae `fbclid`, «meta». Se guarda la
 * primera (primer contacto) para atribuir todo lo que haga después.
 */
export function fuenteDeVisita(): string {
  if (typeof window === 'undefined') return '';
  try {
    const q = new URLSearchParams(window.location.search);
    const nueva = q.get('utm_source') || (q.get('fbclid') ? 'meta' : '');
    const guardada = window.localStorage.getItem(CLAVE_FUENTE);
    if (nueva && !guardada) window.localStorage.setItem(CLAVE_FUENTE, nueva.slice(0, 60));
    return guardada || nueva || '';
  } catch {
    return '';
  }
}

/**
 * Lo mismo que va al píxel, a nuestra bitácora (`/api/eventos`), para el
 * embudo y la activación del panel. `sendBeacon` no espera respuesta y
 * sobrevive a cerrar la pestaña.
 */
/**
 * El id del equipo; si no existe, se crea aquí (el mismo formato que `getDeviceId`).
 * Sin esto, quien entra directo a una página sin la app (como /empieza desde un anuncio)
 * mandaba su visita sin equipo y el embudo, que cuenta equipos distintos, no la veía.
 */
function equipo(): string {
  try {
    const guardado = window.localStorage.getItem(CLAVE_EQUIPO);
    if (guardado) return guardado;
    const id = globalThis.crypto?.randomUUID?.() ?? `dev-${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;
    window.localStorage.setItem(CLAVE_EQUIPO, id);
    return id;
  } catch {
    return '';
  }
}

export function espejo(nombre: string, datos: Record<string, unknown> = {}): void {
  if (typeof window === 'undefined') return;
  try {
    const cuerpo = JSON.stringify({
      name: nombre,
      props: datos,
      deviceId: equipo(),
      path: window.location.pathname,
      source: fuenteDeVisita(),
    });
    const blob = new Blob([cuerpo], { type: 'application/json' });
    if (!navigator.sendBeacon?.('/api/eventos', blob)) {
      void fetch('/api/eventos', { method: 'POST', body: cuerpo, headers: { 'Content-Type': 'application/json' }, keepalive: true });
    }
  } catch {
    // La medición nunca interrumpe nada.
  }
}

/* ─────────────────  Una sola señal de «empezó a registrarse»  ───────────────── */

const CLAVE_INTENCION = 'mrl.intencion';
/** Dos minutos: lo que tarda cargar `/cuenta` viniendo de la landing, con aire. */
const VIGENCIA_MS = 120_000;

/**
 * Marca que la persona pulsó una entrada al producto en la landing.
 *
 * `StartTrial` sale del clic y `RegistroIniciado` de que se vea el formulario,
 * medio segundo después. Son el mismo momento contado dos veces, y un embudo
 * con un paso que siempre pasa al 100% no dice nada. Con esta marca,
 * `RegistroIniciado` se calla cuando ya hubo un clic, y sigue midiendo a quien
 * llega directo a `/cuenta` o cambia de «entrar» a «crear cuenta».
 */
export function marcarIntencion(): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(CLAVE_INTENCION, String(Date.now()));
  } catch {
    // Sin sessionStorage se cuenta de más, no de menos: es el error preferible.
  }
}

/** ¿Viene de pulsar una entrada, o llegó a la pantalla por su cuenta? */
export function vieneDeIntencion(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const marca = Number(window.sessionStorage.getItem(CLAVE_INTENCION));
    return Number.isFinite(marca) && marca > 0 && Date.now() - marca < VIGENCIA_MS;
  } catch {
    return false;
  }
}

/* ───────────────────────  Atribución de los anuncios  ─────────────────────── */

const CLAVE_FBCLID = 'mrl.fbclid';

function cookie(nombre: string): string | undefined {
  if (typeof document === 'undefined') return undefined;
  return document.cookie.match(`(^|;)\\s*${nombre}\\s*=\\s*([^;]+)`)?.pop();
}

/**
 * Guarda el `fbclid` de la URL en cuanto alguien llega desde un anuncio.
 *
 * Llega en la landing y se pierde al navegar, pero la compra ocurre varias
 * pantallas después. Sin esto, media atribución se va por el caño.
 */
export function recordarFbclid(): void {
  if (typeof window === 'undefined') return;
  try {
    const fbclid = new URLSearchParams(window.location.search).get('fbclid');
    if (fbclid) window.sessionStorage.setItem(CLAVE_FBCLID, fbclid);
  } catch {
    // Sin sessionStorage —ventana privada, almacenamiento bloqueado— se pierde
    // la atribución de esa visita, no la visita.
  }
}

/**
 * Para «Probar eventos» de Meta: abrir el sitio con `?test_event_code=TEST123`
 * hace que lo que mande el servidor en la siguiente hora salga en esa pantalla.
 * El evento sigue contando igual; sólo se ve además ahí.
 */
export function recordarPrueba(): void {
  if (typeof window === 'undefined') return;
  const codigo = new URLSearchParams(window.location.search).get('test_event_code');
  if (codigo && /^TEST\d{1,10}$/.test(codigo)) document.cookie = `mrl_prueba_meta=${codigo}; path=/; max-age=3600; SameSite=Lax`;
}

/**
 * `_fbc`: la cookie del clic en el anuncio.
 *
 * Meta no siempre alcanza a escribirla, aunque la persona venga de un anuncio.
 * Cuando falta se arma con el `fbclid`, en el formato que Meta espera.
 */
function fbc(): string | undefined {
  const guardada = cookie('_fbc');
  if (guardada) return guardada;
  try {
    const fbclid =
      new URLSearchParams(window.location.search).get('fbclid') ??
      window.sessionStorage.getItem(CLAVE_FBCLID);
    return fbclid ? `fb.1.${Date.now()}.${fbclid}` : undefined;
  } catch {
    return undefined;
  }
}

export interface DatosDeAtribucion {
  fbp?: string;
  fbc?: string;
  eventSourceUrl?: string;
}

/**
 * Lo que el navegador sabe y el webhook no.
 *
 * A Stripe lo llaman sus propios servidores: ahí no hay cookies ni URL. Estos
 * tres viajan en el `metadata` del cobro y regresan intactos en el webhook. Sin
 * ellos, la compra llega a Meta pero no se atribuye a ninguna campaña.
 */
export function datosDeAtribucion(): DatosDeAtribucion {
  if (typeof window === 'undefined') return {};
  return {
    fbp: cookie('_fbp'),
    fbc: fbc(),
    eventSourceUrl: window.location.href,
  };
}
