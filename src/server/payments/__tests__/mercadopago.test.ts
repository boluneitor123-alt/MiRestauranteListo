import { createHmac } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { codificarReferencia, decodificarReferencia, firmaValida, interpretarPago, refMP } from '../mercadopago';

describe('Mercado Pago', () => {
  it('acepta la firma oficial y rechaza una alterada', () => {
    const secreto = 'sec';
    const ts = '1704908010';
    const v1 = createHmac('sha256', secreto).update(`id:123;request-id:abc;ts:${ts};`).digest('hex');
    expect(firmaValida(`ts=${ts},v1=${v1}`, 'abc', '123', secreto)).toBe(true);
    expect(firmaValida(`ts=${ts},v1=${v1}`, 'abc', '124', secreto)).toBe(false);
    expect(firmaValida(null, 'abc', '123', secreto)).toBe(false);
  });

  it('solo da acceso cuando el pago está aprobado (OXXO pendiente no cuenta)', () => {
    const base = { id: 1, transaction_amount: 1 };
    expect(interpretarPago({ ...base, status: 'approved' })).toBe('pago');
    expect(interpretarPago({ ...base, status: 'pending', payment_type_id: 'ticket' })).toBe('ignorar');
    expect(interpretarPago({ ...base, status: 'refunded' })).toBe('reembolso');
  });

  it('la referencia ida y vuelta', () => {
    expect(decodificarReferencia(codificarReferencia({ deviceId: 'd1', userId: 'u1' }))).toEqual({ deviceId: 'd1', userId: 'u1' });
    expect(decodificarReferencia('basura')).toBeNull();
    expect(refMP(9)).toBe('mp_9');
  });
});
