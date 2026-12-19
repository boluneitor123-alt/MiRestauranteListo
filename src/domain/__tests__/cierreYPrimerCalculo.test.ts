import { describe, expect, it } from 'vitest';
import { cierreDePrueba } from '../access';
import { calculoPropio } from '../primerCalculo';
import { emptyProjectState } from '../projectState';

const H = 3_600_000;
const now = 1_800_000_000_000;

describe('cierre de la prueba', () => {
  it('aviso el penúltimo día, pantalla el último, nada antes ni al vencer', () => {
    const t = (horas: number, expired = false) => ({ expiresAt: now + horas * H, expired });
    expect(cierreDePrueba('prueba', t(72), now)).toBeNull();
    expect(cierreDePrueba('prueba', t(47), now)?.fase).toBe('aviso');
    expect(cierreDePrueba('prueba', t(23), now)?.fase).toBe('ultimo');
    expect(cierreDePrueba('prueba', t(-1, true), now)).toBeNull();
    expect(cierreDePrueba('licencia', t(23), now)).toBeNull();
    expect(cierreDePrueba('prueba', t(23), now)?.vence.getTime()).toBe(now + 23 * H);
  });
});

describe('primer cálculo propio', () => {
  it('cuenta solo lo que la persona capturó', () => {
    const s = emptyProjectState();
    expect(calculoPropio(s)).toBeNull();
    expect(calculoPropio({ ...s, fixed: s.fixed.map((c, i) => (i === 0 ? { ...c, amount: 8000 } : c)) })).toBe('clientes');
    expect(calculoPropio({ ...s, budget: s.budget.map((c, i) => (i === 0 ? { ...c, amount: 30000 } : c)) })).toBe('inversion');
    const plato = { id: 'd', name: 'Taco', price: 25, ingredients: [{ id: 'i', name: 'Tortilla', qty: 2, unit: 'pz' as never, unitPrice: 1.5 }] };
    expect(calculoPropio({ ...s, dishes: [plato] })).toBe('platillo');
    expect(calculoPropio({ ...s, dishes: [{ ...plato, ingredients: [{ ...plato.ingredients[0], unitPrice: 0 }] }] })).toBeNull();
  });
});
