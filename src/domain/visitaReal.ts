/**
 * Quién de los que abrieron la página es una persona (24 dic 2026).
 *
 * Al pegar un enlace en Facebook, sus robots abren la página en ese mismo minuto
 * y contaban como visitas. Una persona deja alguna señal: toca, desliza, escribe,
 * se queda un rato o avanza. Quien no deja ninguna sale aparte, como posible robot.
 */
import { EVENTOS } from '@/content/medicion';

/** Con la página a la vista este rato, cuenta aunque no haya tocado nada. */
export const SEGUNDOS_DE_VISITA_REAL = 10;

/** Pasos que sólo ocurren si alguien los hace (abrir una página no es uno). */
const SENALES: ReadonlySet<string> = new Set([
  EVENTOS.visitaReal,
  EVENTOS.clic,
  EVENTOS.leadIntent,
  EVENTOS.registroEnviado,
  EVENTOS.permisoMarcado,
  EVENTOS.verApp,
  EVENTOS.contactoWhatsApp,
  EVENTOS.completeRegistration,
  EVENTOS.entroPorWhatsapp,
  EVENTOS.metodoDePagoElegido,
  EVENTOS.fichaOxxoGenerada,
  EVENTOS.purchase,
]);

export interface EventoDeVisita {
  name: string;
  deviceId: string | null;
  userId: string | null;
  props?: unknown;
}

export function esSenalDePersona(e: EventoDeVisita): boolean {
  if (e.userId || SENALES.has(e.name)) return true;
  if (e.name !== EVENTOS.tiempoEnPantalla) return false;
  return Number((e.props as { segundos?: unknown } | null | undefined)?.segundos ?? 0) >= SEGUNDOS_DE_VISITA_REAL;
}

/** Los equipos en los que hubo una persona. */
export function equiposReales(eventos: EventoDeVisita[]): Set<string> {
  const reales = new Set<string>();
  for (const e of eventos) if (e.deviceId && esSenalDePersona(e)) reales.add(e.deviceId);
  return reales;
}
