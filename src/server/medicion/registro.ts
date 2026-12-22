/**
 * Lo que se mide una sola vez por cuenta: el registro, la autorización de
 * marketing y la primera lección. Ver `MEDICION.md`.
 *
 * El registro sale de aquí y de ningún otro lado: sólo cuando la base acaba de
 * crear la cuenta, sin importar la puerta (página, correo, Google o WhatsApp).
 * El navegador repite el mismo evento con el MISMO id y Meta cuenta uno.
 */

import { after } from 'next/server';
import { createHash } from 'node:crypto';
import { EVENTOS, type EventoMedicion } from '@/content/medicion';
import { getPrisma } from '@/server/licensing/prismaStore';
import { enviarACapi, type DatosDePersona } from './capi';
import { esLlaveRepetida } from './compra';
import { registrarEvento } from './eventos';

const PREFIJO: Partial<Record<EventoMedicion, string>> = {
  [EVENTOS.completeRegistration]: 'reg',
  [EVENTOS.marketingAutorizado]: 'mkt',
  [EVENTOS.primeraLeccionTerminada]: 'lec1',
};

/** El mismo id siempre para la misma cuenta y evento; no deja ver el id de la cuenta. */
export const idUnico = (evento: EventoMedicion, userId: string): string =>
  `${PREFIJO[evento] ?? 'ev'}_${createHash('sha256').update(`${evento}:${userId}`).digest('hex').slice(0, 32)}`;

/** Código de «Probar eventos» de Meta, si quien navega lo trae (ver `recordarPrueba`). */
export const codigoDePrueba = (cookies: string | null): string | undefined =>
  cookies?.match(/(?:^|;)\s*mrl_prueba_meta\s*=\s*(TEST\d{1,10})(?:;|$)/)?.[1];

/** Lo que la petición sabe del navegador. Meta no recibe el teléfono: el aviso de privacidad no lo menciona. */
export function personaDePeticion(request: Request, extra: { userId: string; email?: string; fbc?: string }): DatosDePersona {
  const cookies = request.headers.get('cookie');
  const de = (n: string) => cookies?.match(new RegExp(`(?:^|;)\\s*${n}\\s*=\\s*([^;]+)`))?.[1];
  return {
    userId: extra.userId,
    email: extra.email,
    fbp: de('_fbp'),
    fbc: de('_fbc') ?? extra.fbc,
    ip: request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || undefined,
    userAgent: request.headers.get('user-agent') ?? undefined,
  };
}

/** `false` sólo si ya se había contado. Si la tabla falla, se manda: el id fijo hace que Meta no lo duplique. */
async function reservar(id: string, evento: EventoMedicion): Promise<boolean> {
  if (!process.env.DATABASE_URL) return true;
  try {
    await getPrisma().metaEvent.create({ data: { id, eventName: evento } });
    return true;
  } catch (error) {
    if (esLlaveRepetida(error)) return false;
    console.error('[medicion] no se pudo reservar el evento', evento, error);
    return true;
  }
}

/**
 * Mide `evento` una sola vez en la vida de la cuenta. Devuelve el id para que
 * el navegador mande el suyo igual, o `null` si ya se había contado.
 * Nunca lanza ni hace esperar: Meta se avisa después de contestar.
 */
export async function medirUnaVezPorCuenta(input: {
  evento: EventoMedicion;
  request: Request;
  userId: string;
  email?: string;
  fbc?: string;
  url?: string;
  datos?: Record<string, unknown>;
  bitacora?: { deviceId?: string; path?: string; source?: string; props?: Record<string, unknown> };
}): Promise<string | null> {
  const id = idUnico(input.evento, input.userId);
  try {
    if (!(await reservar(id, input.evento))) return null;
    if (input.bitacora) {
      await registrarEvento({ name: input.evento, userId: input.userId, ...input.bitacora }).catch(() => undefined);
    }
    const cuando = Date.now();
    const persona = personaDePeticion(input.request, input);
    const prueba = codigoDePrueba(input.request.headers.get('cookie'));
    const urlDeOrigen = input.url ?? input.request.headers.get('referer') ?? undefined;
    after(async () => {
      const r = await enviarACapi({ nombre: input.evento, eventId: id, cuando, urlDeOrigen, persona, datos: input.datos, codigoDePrueba: prueba });
      if (r.ok) return;
      console.warn(`[medicion] ${input.evento} no llegó a Meta:`, r.motivo, r.detalle);
      if (process.env.DATABASE_URL) {
        await getPrisma().metaEvent.update({ where: { id }, data: { ok: false, detail: r.detalle ?? r.motivo } }).catch(() => undefined);
      }
    });
  } catch (error) {
    console.warn('[medicion] se ignora:', error);
  }
  return id;
}
