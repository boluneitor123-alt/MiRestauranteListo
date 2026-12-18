import { describe, expect, it } from 'vitest';
import { nivel, puntos, racha } from '../logros';

describe('logros de certificaciones', () => {
  it('puntos y nivel salen de lecciones y certificados', () => {
    expect(puntos(12, 1)).toBe(220);
    expect(nivel(220)).toEqual({ nivel: 1, enNivel: 220, meta: 500 });
    expect(nivel(1050).nivel).toBe(3);
  });
  it('la racha cuenta días seguidos hasta hoy o ayer', () => {
    const hoy = new Date(2026, 11, 18);
    expect(racha(['2026-12-16', '2026-12-17', '2026-12-18'], hoy)).toBe(3);
    expect(racha(['2026-12-16', '2026-12-17'], hoy)).toBe(2);
    expect(racha(['2026-12-15'], hoy)).toBe(0);
    expect(racha([], hoy)).toBe(0);
  });
});
