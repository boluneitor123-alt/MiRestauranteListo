import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

/* Lo que se manda después de contestar se guarda aquí para poder esperarlo. */
const luego: Array<Promise<unknown>> = [];
vi.mock('next/server', async (original) => ({
  ...(await original<typeof import('next/server')>()),
  after: (f: () => Promise<unknown>) => void luego.push(f()),
}));

import { POST } from '@/app/api/registro/whatsapp/route';
import { EVENTOS } from '@/content/medicion';
import { codigoDePrueba, idUnico } from '../registro';

type Mandado = { event_name: string; event_id: string; test?: string; user_data: Record<string, unknown> };
let aMeta: Mandado[] = [];
let alClub: string[] = [];

const registrar = async (telefono: string, acepta: boolean, cookie = '') => {
  const r = await POST(
    new Request('https://curso.example/api/registro/whatsapp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', cookie: `_fbp=fb.1.1.1${cookie}`, 'user-agent': 'prueba' },
      body: JSON.stringify({ telefono, acepta, deviceId: 'd1' }),
    }),
  );
  const cuerpo = (await r.json()) as { existe?: boolean; eventos: { registro?: string; marketing?: string | null } };
  await Promise.all(luego.splice(0));
  return { ...cuerpo, sesion: r.headers.get('set-cookie') };
};
const cuantos = (n: string) => aMeta.filter((e) => e.event_name === n);

beforeEach(() => {
  aMeta = [];
  alClub = [];
  vi.stubEnv('DATABASE_URL', '');
  vi.stubEnv('NEXT_PUBLIC_FB_PIXEL_ID', '123');
  vi.stubEnv('FB_CAPI_ACCESS_TOKEN', 'x');
  vi.stubEnv('CURSO_ENLACE_SECRETO', 'secreto-de-prueba-largo');
  vi.stubGlobal('fetch', async (url: string, init: { body: string }) => {
    const b = JSON.parse(init.body);
    if (String(url).includes('graph.facebook.com')) aMeta.push({ ...b.data[0], test: b.test_event_code });
    else alClub.push(b.telefono);
    return new Response(JSON.stringify({ ok: true }));
  });
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('CompleteRegistration: una vez por cuenta nueva', () => {
  it('sin aceptar marketing: cuenta el registro y nada más', async () => {
    const r = await registrar('4421230001', false);
    expect(cuantos('CompleteRegistration')).toHaveLength(1);
    expect(cuantos('MarketingAutorizado')).toHaveLength(0);
    expect(r.eventos.marketing).toBeNull();
    // El navegador recibe el MISMO id que ya se mandó: Meta los une.
    expect(r.eventos.registro).toBe(aMeta[0].event_id);
  });

  it('aceptando marketing: el registro y la autorización, cada uno con su id', async () => {
    const r = await registrar('4421230002', true);
    expect(cuantos('CompleteRegistration').map((e) => e.event_id)).toEqual([r.eventos.registro]);
    expect(cuantos('MarketingAutorizado').map((e) => e.event_id)).toEqual([r.eventos.marketing]);
    expect(r.eventos.registro).not.toBe(r.eventos.marketing);
  });

  it('una cuenta que ya existía no es registro ni abre sesión', async () => {
    await registrar('4421230003', false);
    aMeta = [];
    for (const acepta of [false, true]) {
      const r = await registrar('4421230003', acepta);
      expect(r.existe).toBe(true);
      expect(r.eventos.registro).toBeUndefined();
      expect(r.sesion).toBeNull();
    }
    expect(cuantos('CompleteRegistration')).toHaveLength(0);
  });

  it('dos toques al mismo tiempo cuentan uno', async () => {
    const r = await Promise.all([registrar('4421230004', false), registrar('4421230004', false)]);
    await Promise.all(luego.splice(0));
    expect(r.filter((x) => x.eventos.registro)).toHaveLength(1);
    expect(cuantos('CompleteRegistration')).toHaveLength(1);
  });

  it('no le manda el teléfono a Meta, y un número de prueba no recibe WhatsApp', async () => {
    await registrar('2000000007', true, '; mrl_prueba_meta=TEST4821');
    expect(aMeta[0].user_data.ph).toBeUndefined();
    expect(aMeta[0].user_data.em).toBeUndefined();
    expect(aMeta.every((e) => e.test === 'TEST4821')).toBe(true);
    expect(alClub).toEqual([]);
    await registrar('4421230005', false);
    expect(alClub).toEqual(['524421230005']);
  });
});

describe('ids', () => {
  it('son fijos por cuenta y distintos por evento', () => {
    expect(idUnico(EVENTOS.completeRegistration, 'u')).toBe(idUnico(EVENTOS.completeRegistration, 'u'));
    expect(idUnico(EVENTOS.completeRegistration, 'u')).not.toBe(idUnico(EVENTOS.primeraLeccionTerminada, 'u'));
  });
  it('sólo acepta códigos de prueba de Meta', () => {
    expect(codigoDePrueba('a=1; mrl_prueba_meta=TEST99')).toBe('TEST99');
    expect(codigoDePrueba('mrl_prueba_meta=<x>')).toBeUndefined();
  });
});
