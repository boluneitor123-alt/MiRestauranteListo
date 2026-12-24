/**
 * Cuándo sale la oferta al terminar una lección (24 dic 2026).
 *
 * - Desde la tercera lección terminada (lo pidió el dueño).
 * - Una vez al día por cuenta.
 * - Sólo en prueba vigente y con oferta puesta en el panel. Quien pagó nunca la ve.
 */
import type { AccessLevel } from './access';
import { diaLocal } from './logros';

export const LECCIONES_ANTES_DE_LA_OFERTA = 3;

export function tocaOferta(d: {
  level: AccessLevel;
  trial: { expiresAt: number; expired: boolean } | null;
  hayOferta: boolean;
  /** Lecciones terminadas, contando la que acaba de cerrar. */
  hechas: number;
  /** El día en que la vio por última vez, como lo da `diaLocal`. */
  vistaEl: string | null;
  now: number;
}): boolean {
  if (d.level !== 'prueba' || !d.trial || d.trial.expired || d.trial.expiresAt <= d.now) return false;
  return d.hayOferta && d.hechas >= LECCIONES_ANTES_DE_LA_OFERTA && d.vistaEl !== diaLocal(new Date(d.now));
}

/** Lo que de verdad le queda de prueba. */
export function loQueQueda(expiresAt: number, now: number): string {
  const horas = Math.max(1, Math.ceil((expiresAt - now) / 3_600_000));
  if (horas < 24) return horas === 1 ? 'Te queda 1 hora' : `Te quedan ${horas} horas`;
  const dias = Math.ceil(horas / 24);
  return dias === 1 ? 'Te queda 1 día' : `Te quedan ${dias} días`;
}
