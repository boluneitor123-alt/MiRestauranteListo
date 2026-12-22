/**
 * Página /empieza: registro con su WhatsApp y un video arriba (Opción A, 21 dic 2026).
 * A ella llegan los anuncios de clics al enlace.
 */

/**
 * Lo que acepta al marcar la casilla (opcional desde el diseño B, 21 dic 2026). Si cambia el texto, cambia la versión.
 * Sin la casilla igual se registra: solo le llega su acceso, sin consejos, recordatorios ni promociones.
 */
export const PERMISO_WEB_VERSION = 'curso-permiso-web-2026-12-21c';
export const PERMISO_WEB_TEXTO =
  'Quiero recibir consejos gratis. Acepto consejos, recordatorios y promociones de MiRestauranteListo por WhatsApp. Opcional · Cancela escribiendo BAJA.';

export const EMPIEZA = {
  marca: 'MiRestauranteListo',
  bajada: 'Curso para abrir tu negocio de comida',
  etiquetaVideo: 'Mira la app por dentro',
  sonido: 'Activar sonido',
  sinSonido: 'Quitar sonido',
  titulo: ['Tu plan para abrir tu ', 'negocio de comida', ', paso a paso'] as const,
  campo: 'Tu WhatsApp (10 dígitos)',
  boton: 'Empezar gratis',
  enviando: 'Abriendo tu curso…',
  errorNumero: 'Revisa tu número: son 10 dígitos, sin lada.',
  errorPermiso: 'Marca la casilla para poder mandarte tu acceso.',
  errorGeneral: 'No pudimos abrir tu curso. Intenta otra vez en un momento.',
  yaTienes: 'Ya tienes cuenta con ese número. Te mandamos tu acceso por WhatsApp: toca «Abrir mi curso» en el mensaje.',
  noLlego: '¿No te llegó? Escríbenos y te lo mandamos al momento.',
  abrirWhatsapp: 'Abrir WhatsApp',
} as const;

/** El WhatsApp del vendedor del curso. El código del mensaje lo manda con el vendedor del curso. */
export const WHATSAPP_CURSO = '524428222945';
export const MENSAJE_NO_LLEGO = 'Hola, quiero entrar a mi curso (MRL-curso-web)';
export const enlaceWhatsapp = () => `https://wa.me/${WHATSAPP_CURSO}?text=${encodeURIComponent(MENSAJE_NO_LLEGO)}`;
