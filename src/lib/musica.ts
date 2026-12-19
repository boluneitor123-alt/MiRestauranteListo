'use client';

/**
 * Música ambiental de la app: una pista suave (guitarra y marimba, hecha con
 * ElevenLabs Music) que se repite a volumen bajo para que la app se sienta viva.
 *
 * - Arranca con el primer toque (el navegador no deja sonar antes).
 * - Se calla sola mientras suena cualquier video (las lecciones tienen voz) y
 *   cuando sale de la app (otra app, otra pestaña o pantalla bloqueada): se
 *   pausa de inmediato y vuelve al regresar.
 * - Se puede apagar desde Mi cuenta; la preferencia vive en este navegador.
 */

const LLAVE = 'mrl-musica';
const PISTA = '/sonidos/ambiente.mp3';
const VOLUMEN = 0.07;

let pista: HTMLAudioElement | null = null;
let instalada = false;

export function musicaActiva(): boolean {
  try {
    return localStorage.getItem(LLAVE) !== 'no';
  } catch {
    return true;
  }
}

const oyentes = new Set<(on: boolean) => void>();
export function alCambiarMusica(fn: (on: boolean) => void) {
  oyentes.add(fn);
  return () => void oyentes.delete(fn);
}

function audio(): HTMLAudioElement | null {
  if (typeof window === 'undefined') return null;
  if (!pista) {
    pista = new Audio(PISTA);
    pista.loop = true;
    pista.preload = 'auto';
    pista.volume = 0;
  }
  return pista;
}

/** Sube o baja el volumen poco a poco, sin cortes. */
function fundir(hasta: number, ms = 700, alTerminar?: () => void) {
  const a = audio();
  if (!a) return;
  const desde = a.volume;
  const t0 = performance.now();
  const paso = (t: number) => {
    const k = Math.min(1, (t - t0) / ms);
    a.volume = Math.max(0, Math.min(1, desde + (hasta - desde) * k));
    if (k < 1) requestAnimationFrame(paso);
    else alTerminar?.();
  };
  requestAnimationFrame(paso);
}

/** ¿Hay un video con audio sonando? Se mira en vivo: un video que se quita a media reproducción no avisa. */
function hayVideoSonando(): boolean {
  return [...document.querySelectorAll('video')].some((v) => !v.paused && !v.ended && !v.muted);
}

function debeSonar(): boolean {
  return musicaActiva() && !hayVideoSonando() && document.visibilityState === 'visible';
}

function actualizar() {
  const a = audio();
  if (!a) return;
  // Marca para comprobar desde el navegador en qué estado quedó la música.
  const marcar = (estado: string) => (document.documentElement.dataset.musica = estado);
  // Se fue a otra app o bloqueó el celular: se pausa de golpe. El fundido usa
  // requestAnimationFrame, que en segundo plano no corre, y la música seguía sonando.
  if (document.visibilityState !== 'visible') {
    if (!a.paused) a.pause();
    a.volume = 0;
    marcar('callada');
    return;
  }
  if (debeSonar()) {
    if (a.paused)
      a.play()
        .then(() => {
          marcar('sonando');
          fundir(VOLUMEN);
        })
        .catch(() => marcar('bloqueada'));
    else fundir(VOLUMEN);
  } else if (!a.paused) {
    fundir(0, 400, () => {
      if (!debeSonar()) {
        a.pause();
        marcar('callada');
      }
    });
  }
}

export function ponerMusica(on: boolean) {
  try {
    localStorage.setItem(LLAVE, on ? 'si' : 'no');
  } catch {
    /* sin almacenamiento: dura lo que la pestaña */
  }
  oyentes.forEach((fn) => fn(on));
  actualizar();
}

/** Se instala una vez dentro de la app. */
export function instalarMusica(): () => void {
  if (instalada || typeof document === 'undefined') return () => {};
  instalada = true;
  // Primer toque: ya se puede sonar.
  const primerToque = () => {
    document.removeEventListener('pointerdown', primerToque, true);
    actualizar();
  };
  document.addEventListener('pointerdown', primerToque, true);
  // Videos: mientras uno suena con audio, la música se calla.
  const alVideo = (e: Event) => {
    if (e.target instanceof HTMLVideoElement) actualizar();
  };
  const eventos = ['play', 'playing', 'pause', 'ended', 'volumechange', 'emptied'];
  eventos.forEach((ev) => document.addEventListener(ev, alVideo, true));
  document.addEventListener('visibilitychange', actualizar);
  // Al cerrar o congelar la pestaña (iPhone y Android no siempre avisan con visibilitychange).
  const callar = () => {
    pista?.pause();
    if (pista) pista.volume = 0;
  };
  window.addEventListener('pagehide', callar);
  document.addEventListener('freeze', callar);
  window.addEventListener('pageshow', actualizar);
  // Por si un video se quita de la pantalla mientras sonaba.
  const reloj = window.setInterval(() => {
    if (pista && !pista.paused !== debeSonar()) actualizar();
  }, 2000);
  return () => {
    instalada = false;
    document.removeEventListener('pointerdown', primerToque, true);
    eventos.forEach((ev) => document.removeEventListener(ev, alVideo, true));
    window.clearInterval(reloj);
    document.removeEventListener('visibilitychange', actualizar);
    window.removeEventListener('pagehide', callar);
    document.removeEventListener('freeze', callar);
    window.removeEventListener('pageshow', actualizar);
    pista?.pause();
  };
}
