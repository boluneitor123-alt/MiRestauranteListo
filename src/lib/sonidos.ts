'use client';

/**
 * Los sonidos de Mi ruta, hechos con Web Audio en el momento (sin archivos):
 * pesan cero, no tardan en cargar y no hay licencias de por medio.
 *
 * - `toque`: el clic de cualquier botón de la ruta.
 * - `burbuja`: el botón flotante «Continuar ruta» al subir.
 * - `hoja`: abrir una lección, como una hoja que se voltea.
 * - `logro`: terminar una lección, una campanita que sube y brilla.
 * - `corriente`: el murmullo suave de las flechas que fluyen por el camino,
 *   mientras el mapa está en pantalla.
 *
 * El navegador no deja sonar nada hasta que la persona toca la pantalla, así
 * que el contexto se crea en el primer toque. Se pueden apagar con el botón
 * de la bocina; la preferencia vive en este navegador.
 */

const LLAVE = 'mrl-sonido';
let ctx: AudioContext | null = null;
let maestro: GainNode | null = null;
let ruido: AudioBuffer | null = null;

export function sonidoActivo(): boolean {
  try {
    return localStorage.getItem(LLAVE) !== 'no';
  } catch {
    return true;
  }
}

const oyentes = new Set<(on: boolean) => void>();
export function alCambiarSonido(fn: (on: boolean) => void) {
  oyentes.add(fn);
  return () => void oyentes.delete(fn);
}

export function ponerSonido(on: boolean) {
  try {
    localStorage.setItem(LLAVE, on ? 'si' : 'no');
  } catch {
    /* sin almacenamiento: dura lo que la pestaña */
  }
  if (!on) pararCorriente();
  oyentes.forEach((fn) => fn(on));
}

function audio(): AudioContext | null {
  if (typeof window === 'undefined' || !sonidoActivo()) return null;
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    maestro = ctx.createGain();
    maestro.gain.value = 0.9;
    maestro.connect(ctx.destination);
    const n = ctx.sampleRate;
    ruido = ctx.createBuffer(1, n, n);
    const d = ruido.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

/** Un tono corto con su envolvente. */
function tono(f0: number, f1: number, dur: number, vol: number, tipo: OscillatorType = 'sine', retraso = 0) {
  const a = audio();
  if (!a || !maestro) return;
  const t = a.currentTime + retraso;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = tipo;
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(maestro);
  o.start(t);
  o.stop(t + dur + 0.02);
}

/** Una nota de campana: fundamental limpia con un armónico que brilla y se apaga antes. */
function campana(f: number, dur: number, vol: number, retraso = 0) {
  const a = audio();
  if (!a || !maestro) return;
  const t = a.currentTime + retraso;
  const voces: [number, OscillatorType, number, number][] = [
    [f, 'triangle', vol, dur],
    [f * 2, 'sine', vol * 0.35, dur * 0.6],
    [f * 3.01, 'sine', vol * 0.12, dur * 0.35],
  ];
  for (const [fr, tipo, v, d] of voces) {
    const o = a.createOscillator();
    const g = a.createGain();
    o.type = tipo;
    o.frequency.setValueAtTime(fr, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g).connect(maestro);
    o.start(t);
    o.stop(t + d + 0.02);
  }
}

/** Un soplo de ruido filtrado (papel, aire). */
function soplo(desde: number, hasta: number, dur: number, vol: number, retraso = 0, q = 1.2) {
  const a = audio();
  if (!a || !maestro || !ruido) return;
  const t = a.currentTime + retraso;
  const s = a.createBufferSource();
  s.buffer = ruido;
  const f = a.createBiquadFilter();
  f.type = 'bandpass';
  f.Q.value = q;
  f.frequency.setValueAtTime(desde, t);
  f.frequency.exponentialRampToValueAtTime(hasta, t + dur);
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.3);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f).connect(g).connect(maestro);
  s.start(t, Math.random() * 0.5);
  s.stop(t + dur + 0.02);
}

export const sonar = {
  /** Clic de botón: un «pop» corto y redondo. */
  toque() {
    tono(420, 760, 0.09, 0.3);
    tono(1500, 1100, 0.04, 0.07, 'triangle');
  },
  /** Cambiar de pestaña abajo: un «tic» de madera, corto. */
  pestana() {
    tono(880, 660, 0.06, 0.18, 'triangle');
    tono(330, 260, 0.08, 0.12);
  },
  /** Botón verde (continuar, terminar, pagar): dos notas que suben. */
  confirmar() {
    campana(784, 0.14, 0.16, 0);
    campana(1175, 0.28, 0.18, 0.07);
  },
  /** Regresar: una nota que baja. */
  atras() {
    tono(620, 380, 0.11, 0.22);
  },
  /** Elegir una opción (radio, casilla, tarjeta): un «clic» brillante. */
  elegir() {
    tono(1200, 1600, 0.05, 0.14, 'triangle');
    tono(600, 820, 0.07, 0.16);
  },
  /** El botón flotante sube: una burbuja suave. */
  burbuja() {
    tono(260, 620, 0.16, 0.15);
    tono(520, 900, 0.1, 0.06, 'sine', 0.07);
  },
  /** Abrir una lección: la hoja se levanta, se voltea y cae. */
  hoja() {
    soplo(900, 3800, 0.22, 0.4, 0, 0.9);
    soplo(3200, 1400, 0.3, 0.3, 0.16, 0.8);
    tono(140, 90, 0.12, 0.16, 'sine', 0.38);
  },
  /**
   * Terminar una lección: al estilo de Duolingo, notas rápidas que suben
   * (do–mi–sol) y rematan en un do agudo que se queda sonando, con un
   * destello encima. Corto (menos de un segundo) para no cansar.
   */
  logro() {
    campana(1047, 0.22, 0.2, 0);
    campana(1319, 0.22, 0.2, 0.085);
    campana(1568, 0.26, 0.22, 0.17);
    campana(2093, 0.75, 0.26, 0.255);
    campana(1568, 0.6, 0.08, 0.255);
    soplo(6000, 9000, 0.45, 0.08, 0.27, 2.5);
  },
};

/* ── El murmullo de las flechas ──────────────────────────────────────── */
let corriente: { s: AudioBufferSourceNode; g: GainNode; lfo: OscillatorNode } | null = null;

/** Arranca el murmullo; `periodo` es lo que tarda una flecha en recorrer el camino. */
export function empezarCorriente(periodo: number) {
  const a = audio();
  if (!a || !maestro || !ruido || corriente) return;
  const s = a.createBufferSource();
  s.buffer = ruido;
  s.loop = true;
  const f = a.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.value = 700;
  f.Q.value = 0.7;
  // Las flechas van y vienen: el filtro respira al ritmo de cada flecha que pasa.
  const lfo = a.createOscillator();
  lfo.frequency.value = Math.max(0.15, Math.min(1.2, 1 / Math.max(1, periodo / 4)));
  const lfoG = a.createGain();
  lfoG.gain.value = 260;
  lfo.connect(lfoG).connect(f.frequency);
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, a.currentTime);
  g.gain.exponentialRampToValueAtTime(0.06, a.currentTime + 1.2);
  s.connect(f).connect(g).connect(maestro);
  s.start();
  lfo.start();
  corriente = { s, g, lfo };
}

export function pararCorriente() {
  if (!corriente || !ctx) return;
  const { s, g, lfo } = corriente;
  corriente = null;
  const t = ctx.currentTime;
  g.gain.cancelScheduledValues(t);
  g.gain.setValueAtTime(Math.max(0.0001, g.gain.value), t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
  s.stop(t + 0.55);
  lfo.stop(t + 0.55);
}

/** El navegador ya dejó sonar: se tocó la pantalla al menos una vez. */
export function audioListo(): boolean {
  return !!ctx && ctx.state === 'running';
}

/** Crea el contexto en el primer toque (requisito del navegador). */
export function desbloquearAudio() {
  audio();
}


/* ── Un sonido para cada botón de la app ─────────────────────────────── */

const INTERACTIVO =
  'button, a[href], [role="button"], [role="tab"], [role="radio"], [role="switch"], [role="checkbox"], [role="menuitem"], [role="option"], input[type="checkbox"], input[type="radio"], input[type="range"], select, summary, label[for]';

/** Escoge el sonido según qué se tocó. */
export function sonidoPara(el: Element): keyof typeof sonar | null {
  const b = el.closest(INTERACTIVO);
  if (!b) return null;
  if (b.closest('[data-sin-sonido]')) return null;
  if ((b as HTMLButtonElement).disabled || b.getAttribute('aria-disabled') === 'true') return null;
  const propio = b.closest('[data-sonido]')?.getAttribute('data-sonido');
  if (propio && propio in sonar) return propio as keyof typeof sonar;
  if (b.closest('.mrl-nav')) return 'pestana';
  const etiqueta = `${b.getAttribute('aria-label') ?? ''} ${b.textContent ?? ''}`.trim().toLowerCase();
  if (/^(‹|atrás|atras|volver|regresar|cerrar|ahora no|saltar)\b|^‹/.test(etiqueta) || b.matches('.ob-atras, .v3-lec-atras, [aria-label="Atrás"], [aria-label="Cerrar"]'))
    return 'atras';
  if (b.matches('.ob-continuar, .rg-sig, .pg-pay, .v3-btn-listo, .ini-seguir, [data-primario]')) return 'confirmar';
  const rol = b.getAttribute('role');
  if (rol === 'radio' || rol === 'checkbox' || rol === 'switch' || rol === 'tab' || b.matches('input, select, [aria-pressed]')) return 'elegir';
  return 'toque';
}

let instalado = false;
/**
 * Pone sonido a TODO lo que se toca en la app: botones, ligas, pestañas,
 * casillas, selectores. Se instala una sola vez en el documento.
 */
export function instalarSonidoGlobal(): () => void {
  if (instalado || typeof document === 'undefined') return () => {};
  instalado = true;
  const alTocar = (e: PointerEvent) => {
    if (e.button > 0) return;
    const el = e.target as Element | null;
    if (!el) return;
    const cual = sonidoPara(el);
    if (!cual) return;
    sonar[cual]();
    // Marca para comprobar desde el navegador que cada botón suena.
    document.documentElement.dataset.ultimoSonido = cual;
  };
  const alTeclear = (e: KeyboardEvent) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const el = e.target as Element | null;
    const cual = el ? sonidoPara(el) : null;
    if (cual) sonar[cual]();
  };
  document.addEventListener('pointerdown', alTocar, true);
  document.addEventListener('keydown', alTeclear, true);
  return () => {
    instalado = false;
    document.removeEventListener('pointerdown', alTocar, true);
    document.removeEventListener('keydown', alTeclear, true);
  };
}
