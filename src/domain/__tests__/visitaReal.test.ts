import { describe, expect, it } from 'vitest';
import { EVENTOS } from '@/content/medicion';
import { SEGUNDOS_DE_VISITA_REAL, equiposReales, esSenalDePersona } from '@/domain/visitaReal';

const e = (name: string, deviceId = 'a', props: unknown = {}, userId: string | null = null) => ({ name, deviceId, userId, props });

describe('visita real o posible robot', () => {
  it('sólo abrir la página no es señal de persona', () => {
    for (const n of [EVENTOS.pageView, EVENTOS.visitaLanding, EVENTOS.registroIniciado, EVENTOS.initiateCheckout]) {
      expect(esSenalDePersona(e(n)), n).toBe(false);
    }
  });

  it('tocar, deslizar o escribir sí', () => {
    for (const n of [EVENTOS.visitaReal, EVENTOS.clic, EVENTOS.leadIntent, EVENTOS.registroEnviado]) {
      expect(esSenalDePersona(e(n)), n).toBe(true);
    }
  });

  it('quedarse cuenta desde el mínimo, no antes', () => {
    const t = (segundos: number) => esSenalDePersona(e(EVENTOS.tiempoEnPantalla, 'a', { segundos }));
    expect(t(SEGUNDOS_DE_VISITA_REAL - 1)).toBe(false);
    expect(t(SEGUNDOS_DE_VISITA_REAL)).toBe(true);
    expect(esSenalDePersona(e(EVENTOS.tiempoEnPantalla, 'a', null))).toBe(false);
  });

  it('con cuenta siempre es persona', () => {
    expect(esSenalDePersona(e(EVENTOS.pageView, 'a', {}, 'u1'))).toBe(true);
  });

  it('una señal basta para todo el equipo, y no contagia a otro', () => {
    const r = equiposReales([e(EVENTOS.pageView, 'a'), e(EVENTOS.clic, 'a'), e(EVENTOS.pageView, 'robot')]);
    expect([...r]).toEqual(['a']);
  });
});
