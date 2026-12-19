/**
 * Cuentas que entraron con el botón de WhatsApp: su teléfono es su usuario y
 * se guardan con un correo de marcador. Esto lo puede usar el navegador; el
 * cifrado del enlace vive en `src/server/auth/whatsapp.ts`.
 */

export const DOMINIO_WHATSAPP = 'wa.mirestaurantelisto.com';

export function correoDeMarcador(correo: string | null | undefined): boolean {
  return !!correo && correo.toLowerCase().endsWith(`@${DOMINIO_WHATSAPP}`);
}

/** El teléfono de una cuenta de WhatsApp, o `''` si la cuenta es de correo. */
export function telefonoDeMarcador(correo: string | null | undefined): string {
  return correoDeMarcador(correo) ? correo!.split('@')[0] : '';
}

/** «··· 67» para mostrar sin enseñar el número completo. */
export const ultimosDigitos = (telefono: string, n = 2) => (telefono ? `··· ${telefono.slice(-n)}` : '');
