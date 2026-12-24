/**
 * Qué precio le toca a cada quien.
 *
 * La oferta vale sólo mientras corre su prueba gratis: el plazo es el de su
 * prueba, no una cuenta regresiva inventada. Al vencer paga el precio normal.
 * Quien todavía no abre su prueba no la ha gastado, así que también la alcanza.
 *
 * Se resuelve en el servidor y de ahí sale lo que se enseña y lo que se cobra.
 */

import { LICENSE_DEFAULTS, trialState } from './license';

export interface PrecioVigente {
  /** Lo que paga hoy. */
  price: number;
  /** El precio normal, para tacharlo. `null` si no hay oferta para él. */
  listPrice: number | null;
  /** Cuándo se le acaba la oferta. `null` si no hay o si aún no abre su prueba. */
  offerEndsAt: number | null;
}

/** ¿Hay oferta puesta en el panel? Un precio de 0, o igual o mayor al normal, la apaga. */
export const hayOferta = (s: { price: number; trialPrice: number }): boolean => s.trialPrice > 0 && s.trialPrice < s.price;

export function precioVigente(
  settings: { price: number; trialPrice: number; trialDays: number },
  trialStartedAt: number | undefined,
  now: number,
): PrecioVigente {
  const normal: PrecioVigente = { price: settings.price, listPrice: null, offerEndsAt: null };
  if (!hayOferta(settings)) return normal;
  if (trialStartedAt === undefined) return { price: settings.trialPrice, listPrice: settings.price, offerEndsAt: null };
  const trial = trialState(trialStartedAt, now, settings.trialDays);
  if (trial.expired) return normal;
  return { price: settings.trialPrice, listPrice: settings.price, offerEndsAt: trial.expiresAt };
}

/** Lo que se enseña antes de que conteste el servidor. */
export const PRECIO_INICIAL: PrecioVigente = precioVigente(LICENSE_DEFAULTS, undefined, 0);
