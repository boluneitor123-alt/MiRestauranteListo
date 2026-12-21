import { describe, expect, it } from 'vitest';
import { agruparTelefono, telefonoMx } from '../telefono';

describe('telefonoMx', () => {
  it('acepta 10 dígitos con o sin espacios', () => {
    expect(telefonoMx('442 123 4567')).toBe('524421234567');
    expect(telefonoMx('(442) 123-4567')).toBe('524421234567');
  });
  it('acepta con lada 52 y con el 1 viejo', () => {
    expect(telefonoMx('+52 442 123 4567')).toBe('524421234567');
    expect(telefonoMx('5214421234567')).toBe('524421234567');
  });
  it('rechaza lo que no es un celular de México', () => {
    expect(telefonoMx('12345')).toBeNull();
    expect(telefonoMx('0442123456')).toBeNull();
    expect(telefonoMx('5555555555')).toBeNull();
    expect(telefonoMx('')).toBeNull();
    expect(telefonoMx('+1 415 555 1234 5')).toBeNull();
  });
});

describe('agruparTelefono', () => {
  it('agrupa de 3-3-4 y corta a 10', () => {
    expect(agruparTelefono('44212345678')).toBe('442 123 4567');
    expect(agruparTelefono('442')).toBe('442');
    expect(agruparTelefono('4421')).toBe('442 1');
  });
});
