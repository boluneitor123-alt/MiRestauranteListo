/**
 * Dónde se quedó una persona, para recibirla ahí cuando vuelve.
 *
 * Sale de la bitácora del servidor y no del navegador: el anuncio se abre dentro
 * de Facebook y el botón de WhatsApp en otro navegador, así que lo guardado en
 * el equipo no está cuando regresa. Sin esto se le trataba como si fuera nueva.
 */

import { EVENTOS } from '@/content/medicion';

export interface Retomar {
  /** Ya vio (o saltó) el recorrido de bienvenida. */
  recorrido: boolean;
  /** La última lección que abrió. */
  leccion: string | null;
  /** Vio completo el video de esa lección. */
  videoVisto: boolean;
  /** Segundo en que dejó el video, si lo dejó a medias. */
  segundo: number;
}

export interface EventoDeAvance {
  name: string;
  props: unknown;
}

/** `eventos`: del más reciente al más viejo. */
export function armarRetomar(eventos: EventoDeAvance[]): Retomar {
  const de = (e: EventoDeAvance) => (e.props ?? {}) as Record<string, unknown>;
  const abierta = eventos.find((e) => e.name === EVENTOS.leccionAbierta && de(e).leccion);
  const leccion = abierta ? String(de(abierta).leccion) : null;
  const suya = (nombre: string) => eventos.find((e) => e.name === nombre && de(e).leccion === leccion);
  const videoVisto = !!leccion && !!suya(EVENTOS.videoTerminado);
  const avance = leccion && !videoVisto ? suya(EVENTOS.videoAvance) : undefined;
  return {
    recorrido: eventos.some((e) => e.name === EVENTOS.recorridoTerminado),
    leccion,
    videoVisto,
    segundo: avance ? Math.max(0, Math.round(Number(de(avance).segundo) || 0)) : 0,
  };
}

/** Los eventos que hacen falta para armarlo. */
export const EVENTOS_DE_AVANCE: string[] = [EVENTOS.recorridoTerminado, EVENTOS.leccionAbierta, EVENTOS.videoTerminado, EVENTOS.videoAvance];
