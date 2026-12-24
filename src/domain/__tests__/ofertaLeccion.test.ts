import { describe, expect, it } from 'vitest';
import { diaLocal } from '../logros';
import { loQueQueda, tocaOferta } from '../ofertaLeccion';

const H = 3_600_000;
const now = new Date(2026, 11, 24, 12).getTime();
const ok = { level: 'prueba' as const, trial: { expiresAt: now + 90 * H, expired: false }, hayOferta: true, hechas: 3, vistaEl: null, now };

describe('la oferta al terminar una lección', () => {
  it('sale desde la tercera lección, una vez al día', () => {
    expect(tocaOferta(ok)).toBe(true);
    expect(tocaOferta({ ...ok, hechas: 2 })).toBe(false);
    expect(tocaOferta({ ...ok, vistaEl: diaLocal(new Date(now)) })).toBe(false);
    expect(tocaOferta({ ...ok, vistaEl: diaLocal(new Date(now - 24 * H)) })).toBe(true);
  });
  it('nunca a quien pagó, a quien se le venció ni sin oferta en el panel', () => {
    expect(tocaOferta({ ...ok, level: 'licencia' })).toBe(false);
    expect(tocaOferta({ ...ok, level: 'bloqueado' })).toBe(false);
    expect(tocaOferta({ ...ok, trial: { expiresAt: now - 1, expired: false } })).toBe(false);
    expect(tocaOferta({ ...ok, hayOferta: false })).toBe(false);
  });
  it('dice lo que de verdad queda', () => {
    expect(loQueQueda(now + 90 * H, now)).toBe('Te quedan 4 días');
    expect(loQueQueda(now + 24 * H, now)).toBe('Te queda 1 día');
    expect(loQueQueda(now + 5 * H - 1, now)).toBe('Te quedan 5 horas');
    expect(loQueQueda(now + 60_000, now)).toBe('Te queda 1 hora');
  });
});
