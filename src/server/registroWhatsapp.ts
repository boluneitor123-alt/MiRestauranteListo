/**
 * Registro desde la página /empieza: le pide al Club (que tiene el WhatsApp)
 * que le mande su acceso con la plantilla aprobada y que guarde su permiso.
 *
 * Va firmado con CURSO_ENLACE_SECRETO, el mismo que usan los dos proyectos:
 * HMAC-SHA256(secreto, "registro:" + minuto + ":" + teléfono).
 */

import { createHmac } from 'node:crypto';
import { PERMISO_WEB_TEXTO, PERMISO_WEB_VERSION } from '@/content/empieza';

const clubUrl = () => (process.env.CLUB_URL || 'https://www.mirestaurantelisto.com').replace(/\/$/, '');

export function firmaRegistro(telefono: string, minuto: number, secreto: string): string {
  return createHmac('sha256', secreto).update(`registro:${minuto}:${telefono}`).digest('hex');
}

export type AvisoAlClub = { ok: boolean; motivo?: string };

/** `nueva`: se acaba de crear su cuenta. `false`: ya existía y solo pide su acceso. */
/** `soloAcceso`: no marcó la casilla (o pidió su acceso desde Iniciar sesión): se le manda el acceso, sin permiso de mensajes. */
export async function avisarAlClub(input: { telefono: string; nueva: boolean; origen: string; soloAcceso?: boolean }): Promise<AvisoAlClub> {
  const secreto = process.env.CURSO_ENLACE_SECRETO;
  if (!secreto || secreto.length < 16) return { ok: false, motivo: 'sin-secreto' };
  const m = Math.floor(Date.now() / 60_000);
  try {
    const r = await fetch(`${clubUrl()}/api/ventas/curso/registro`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
      body: JSON.stringify({
        telefono: input.telefono,
        nueva: input.nueva,
        origen: input.origen.slice(0, 40),
        ...(input.soloAcceso ? {} : { permiso: { texto: PERMISO_WEB_TEXTO, version: PERMISO_WEB_VERSION } }),
        m,
        f: firmaRegistro(input.telefono, m, secreto),
      }),
    });
    const body = (await r.json().catch(() => ({}))) as { ok?: boolean; motivo?: string };
    return { ok: !!body.ok, motivo: body.motivo ?? (r.ok ? undefined : `http-${r.status}`) };
  } catch {
    return { ok: false, motivo: 'sin-conexion' };
  }
}
