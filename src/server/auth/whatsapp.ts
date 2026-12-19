/**
 * Entrar con el botón de WhatsApp.
 *
 * El vendedor del Club (otro proyecto) le manda a cada persona un botón con su
 * propio enlace: `/entrar/<token>`. El token es su teléfono (y el nombre de su
 * perfil de WhatsApp) cifrado con AES-256-GCM y un secreto que comparten los
 * dos proyectos, `CURSO_ENLACE_SECRETO`. Nadie puede armar el enlace de otro
 * teléfono sin el secreto, y el enlace no deja ver el número.
 *
 * Su teléfono es su usuario: la cuenta se guarda con un correo de marcador
 * (`<teléfono>@wa.mirestaurantelisto.com`) para no tocar la estructura de la
 * base, y ese correo nunca se usa para escribirle ni se manda a Stripe.
 * Por decisión del dueño el enlace no caduca: desde ese botón se conecta.
 */

import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';

import { correoDeMarcador, DOMINIO_WHATSAPP, telefonoDeMarcador } from '@/lib/cuentaWhatsapp';

export { DOMINIO_WHATSAPP };

export interface DatosDeEnlace {
  /** Teléfono tal como lo da WhatsApp, sólo dígitos (521442…). */
  p: string;
  /** Nombre de su perfil de WhatsApp, si lo tiene. */
  n?: string;
}

function llave(secreto = process.env.CURSO_ENLACE_SECRETO): Buffer | null {
  if (!secreto || secreto.length < 16) return null;
  return createHash('sha256').update(secreto).digest();
}

export const enlaceDeWhatsappListo = () => llave() !== null;

const soloDigitos = (s: string) => s.replace(/\D/g, '');

/** El token del enlace. `null` sin secreto o con un teléfono que no se ve bien. */
export function sellarEnlace(datos: DatosDeEnlace, secreto?: string): string | null {
  const k = llave(secreto);
  const p = soloDigitos(datos.p);
  if (!k || p.length < 10 || p.length > 15) return null;
  const iv = randomBytes(12);
  const c = createCipheriv('aes-256-gcm', k, iv);
  const n = (datos.n ?? '').trim().slice(0, 60);
  const cuerpo = Buffer.concat([c.update(JSON.stringify(n ? { p, n } : { p }), 'utf8'), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), cuerpo]).toString('base64url');
}

/** Abre un token. `null` si no es nuestro, está alterado o no hay secreto. */
export function abrirEnlace(token: string, secreto?: string): DatosDeEnlace | null {
  const k = llave(secreto);
  if (!k || !/^[\w-]{40,400}$/.test(token)) return null;
  try {
    const b = Buffer.from(token, 'base64url');
    const d = createDecipheriv('aes-256-gcm', k, b.subarray(0, 12));
    d.setAuthTag(b.subarray(12, 28));
    const texto = Buffer.concat([d.update(b.subarray(28)), d.final()]).toString('utf8');
    const datos = JSON.parse(texto) as DatosDeEnlace;
    const p = soloDigitos(String(datos.p ?? ''));
    if (p.length < 10 || p.length > 15) return null;
    const n = typeof datos.n === 'string' ? datos.n.trim().slice(0, 60) : '';
    return n ? { p, n } : { p };
  } catch {
    return null;
  }
}

export const correoDeWhatsapp = (telefono: string) => `${soloDigitos(telefono)}@${DOMINIO_WHATSAPP}`;

export const esCorreoDeWhatsapp = correoDeMarcador;

/** El teléfono de una cuenta de WhatsApp, o `null` si la cuenta es de correo. */
export const telefonoDeCorreo = (correo: string | null | undefined): string | null => telefonoDeMarcador(correo) || null;

/** El correo de verdad: el de marcador no sirve para recibos ni avisos. */
export const correoReal = (correo: string | null | undefined) => (correo && !esCorreoDeWhatsapp(correo) ? correo : undefined);
