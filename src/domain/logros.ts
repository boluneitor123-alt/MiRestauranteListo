/**
 * Logros de Certificaciones: nivel, puntos y racha.
 *
 * Todo sale de lo que la persona hizo de verdad; nada se inventa:
 * - Puntos: 10 por cada lección de certificación terminada y 100 por cada
 *   certificado aprobado.
 * - Nivel: sube cada 500 puntos (empieza en el 1).
 * - Racha: días seguidos, hasta hoy o ayer, en que terminó al menos una lección.
 */

export const PUNTOS_POR_LECCION = 10;
export const PUNTOS_POR_CERTIFICADO = 100;
export const PUNTOS_POR_NIVEL = 500;

export function puntos(leccionesHechas: number, certificados: number): number {
  return leccionesHechas * PUNTOS_POR_LECCION + certificados * PUNTOS_POR_CERTIFICADO;
}

export function nivel(pts: number): { nivel: number; enNivel: number; meta: number } {
  return { nivel: Math.floor(pts / PUNTOS_POR_NIVEL) + 1, enNivel: pts % PUNTOS_POR_NIVEL, meta: PUNTOS_POR_NIVEL };
}

/** Fecha local en AAAA-MM-DD. */
export function diaLocal(d: Date = new Date()): string {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${dd}`;
}

/** Días seguidos con actividad que terminan hoy o ayer. */
export function racha(dias: readonly string[], hoy: Date = new Date()): number {
  const set = new Set(dias);
  const d = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
  if (!set.has(diaLocal(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (set.has(diaLocal(d))) {
    n += 1;
    d.setDate(d.getDate() - 1);
  }
  return n;
}
