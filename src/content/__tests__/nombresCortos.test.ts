import { describe, expect, it } from 'vitest';
import { CATS } from '../route';
import { NOMBRES_CORTOS } from '../nombresCortos';

describe('nombres cortos de la ruta', () => {
  const ruta = CATS.filter((c) => !c.course).flatMap((c) => c.tasks.map((t) => t.t));
  it('cada lección de la ruta tiene su nombre corto, de 12 caracteres o menos', () => {
    for (const t of ruta) {
      expect(NOMBRES_CORTOS[t], t).toBeTruthy();
      expect(NOMBRES_CORTOS[t].length, t).toBeLessThanOrEqual(12);
    }
  });
  it('no sobra ninguno ni se repiten', () => {
    expect(Object.keys(NOMBRES_CORTOS).sort()).toEqual([...ruta].sort());
    expect(new Set(Object.values(NOMBRES_CORTOS)).size).toBe(ruta.length);
  });
});
