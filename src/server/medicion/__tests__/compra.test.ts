import { describe, expect, it, vi } from 'vitest';
// La primera vez reserva; la segunda, la base no contesta: Meta igual recibe el mismo id.
let veces = 0;
vi.mock('@/server/licensing/prismaStore', () => ({
  getPrisma: () => ({ metaEvent: { create: async () => { if (veces++) throw new Error('sin base'); } } }),
}));

import { esLlaveRepetida, mandarCompra } from '../compra';

/*
  Reservar el evento en `meta_events` puede fallar por dos razones muy
  distintas, y confundirlas cuesta caro:

  - `P2002`, llave repetida: el mismo webhook llegó dos veces. Correcto no
    mandar nada.
  - Cualquier otra: la tabla no existe porque falta correr la migración, o la
    base no responde. Ahí Meta no recibe una sola compra, y llamarlo "ya
    enviado" manda a buscar del lado equivocado. Pasó: la primera versión
    devolvía "ya-enviado" para todo.
*/
describe('el duplicado se distingue del problema', () => {
  it('P2002 es el mismo webhook otra vez', () => {
    expect(esLlaveRepetida({ code: 'P2002' })).toBe(true);
  });

  it('la tabla inexistente NO es un duplicado', () => {
    expect(esLlaveRepetida({ code: 'P2021' })).toBe(false);
  });

  it('ni la base caída, ni un error suelto, ni nada', () => {
    expect(esLlaveRepetida({ code: 'P1001' })).toBe(false);
    expect(esLlaveRepetida(new Error('boom'))).toBe(false);
    expect(esLlaveRepetida(undefined)).toBe(false);
    expect(esLlaveRepetida(null)).toBe(false);
    expect(esLlaveRepetida('P2002')).toBe(false);
  });
});

describe('la compra lleva el id del cobro', () => {
  it('es el mismo en cada reintento, con monto, moneda y código de prueba', async () => {
    vi.stubEnv('FB_CAPI_ACCESS_TOKEN', 'x');
    vi.stubEnv('NEXT_PUBLIC_FB_PIXEL_ID', '123');
    vi.stubEnv('DATABASE_URL', '');
    const mandado: Array<{ data: Array<Record<string, unknown>>; test_event_code?: string }> = [];
    vi.stubGlobal('fetch', async (_: string, init: { body: string }) => {
      mandado.push(JSON.parse(init.body));
      return new Response('{}');
    });
    const pago = { reserva: 'r', pagoId: 'mp_9', cuando: 1000, monto: 99, moneda: 'mxn', atribucion: { prueba: 'TEST1' } };
    await mandarCompra(pago);
    await mandarCompra(pago);
    expect(mandado.map((m) => m.data[0].event_id)).toEqual(['mp_9', 'mp_9']);
    expect(mandado[0].data[0].custom_data).toMatchObject({ value: 99, currency: 'MXN' });
    expect(mandado[0].test_event_code).toBe('TEST1');
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });
});
