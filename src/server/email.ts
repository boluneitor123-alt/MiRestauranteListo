/**
 * Correo transaccional (README § 13 · "Correos transaccionales a crear").
 *
 * Sin `RESEND_API_KEY` no truena: registra el envío y sigue. Un fallo de correo
 * nunca puede bloquear una activación.
 */

import type { Mailer, MailTemplate } from './licensing/service';

interface Template {
  subject: string;
  body: (data: Record<string, unknown>) => string;
}

const FROM = 'MiRestauranteListo <hola@mirestaurantelisto.com>';

export const TEMPLATES: Record<MailTemplate, Template> = {
  'compra-confirmada': {
    subject: 'Tu compra de MiRestauranteListo está confirmada',
    body: (d) =>
      `Gracias por tu compra. Tu acceso de por vida ya está desbloqueado en tu cuenta.\n\n` +
      `Entra con este mismo correo en cualquier teléfono o computadora y todo se abre solo: ` +
      `no hay códigos que escribir ni límite de equipos.\n\n` +
      `Número de compra, por si lo necesitas: ${d.code}`,
  },
  'acceso-activado': {
    subject: 'Tu acceso quedó activado',
    body: () =>
      `Listo: tu acceso a MiRestauranteListo quedó activado en tu cuenta.\n\n` +
      `Si no fuiste tú, escríbenos y lo revisamos.`,
  },
  'recuperar-acceso': {
    subject: 'Cómo entrar a MiRestauranteListo',
    body: () =>
      `Tu acceso va con tu cuenta. Entra a la app con este mismo correo, en el equipo que quieras, ` +
      `y todo se abre solo.`,
  },
  'recordatorio-dia-6': {
    subject: 'Mañana termina tu prueba',
    body: () =>
      `Mañana se cierra tu prueba de MiRestauranteListo. Tu ruta, tus platillos costeados y tus ` +
      `números quedan guardados tal como los dejaste: con el pago único los recuperas completos, ` +
      `sin mensualidades.`,
  },
  'prueba-terminada': {
    subject: 'Tu prueba terminó (tus datos siguen ahí)',
    body: () =>
      `Tu prueba de MiRestauranteListo terminó. Nada se borró: al hacer el pago único recuperas ` +
      `Inicio, Mi Ruta y Mis números (Cuentas claras y Pon precio a tus platillos) tal como los dejaste.`,
  },
};

export class ResendMailer implements Mailer {
  constructor(private apiKey = process.env.RESEND_API_KEY) {}

  async send({ to, template, data }: { to: string; template: MailTemplate; data: Record<string, unknown> }) {
    const { subject, body } = TEMPLATES[template];

    if (!this.apiKey) {
      console.info(`[correo omitido: falta RESEND_API_KEY] ${template} → ${to}: ${subject}`);
      return;
    }

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ from: FROM, to, subject, text: body(data) }),
    });

    if (!response.ok) {
      throw new Error(`Resend respondió ${response.status}`);
    }
  }
}
