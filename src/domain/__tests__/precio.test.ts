import { describe, expect, it } from 'vitest';
import { precioVigente } from '../precio';

const DIA = 86_400_000;
const s = { price: 2450, trialPrice: 1450, trialDays: 7 };
const T0 = 1_800_000_000_000;

describe('precio de oferta durante la prueba', () => {
  it('vale hasta el último instante de la prueba y ni uno más', () => {
    const fin = T0 + 7 * DIA;
    expect(precioVigente(s, T0, T0)).toEqual({ price: 1450, listPrice: 2450, offerEndsAt: fin });
    expect(precioVigente(s, T0, fin - 1).price).toBe(1450);
    expect(precioVigente(s, T0, fin)).toEqual({ price: 2450, listPrice: null, offerEndsAt: null });
  });
  it('quien no ha abierto su prueba la alcanza, sin fecha inventada', () => {
    expect(precioVigente(s, undefined, T0)).toEqual({ price: 1450, listPrice: 2450, offerEndsAt: null });
  });
  it('con 0, o si no es menor, no hay oferta', () => {
    for (const trialPrice of [0, 2450, 3000]) expect(precioVigente({ ...s, trialPrice }, T0, T0)).toEqual({ price: 2450, listPrice: null, offerEndsAt: null });
  });
  it('usa los días de prueba del panel', () => {
    expect(precioVigente({ ...s, trialDays: 3 }, T0, T0 + 4 * DIA).price).toBe(2450);
  });
});
