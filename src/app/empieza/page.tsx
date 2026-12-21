import type { Metadata } from 'next';
import { getLicenseService } from '@/server/licensing';
import { Empieza } from './Empieza';
import './empieza.css';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Empieza gratis · MiRestauranteListo',
  description: 'Tu plan para abrir tu negocio de comida, paso a paso.',
};

/**
 * `/empieza` — a donde llegan los anuncios de clics al enlace (Opción A, 21 dic 2026).
 * Video de la app por dentro arriba y el registro con su WhatsApp abajo, en una sola pantalla.
 * Los días de prueba salen del panel de admin, no se escriben aquí.
 */
export default async function EmpiezaPage() {
  const s = await (await getLicenseService()).settings();
  return <Empieza trialDays={s.trialDays} />;
}
