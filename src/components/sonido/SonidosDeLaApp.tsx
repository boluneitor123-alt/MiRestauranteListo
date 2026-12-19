'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { instalarSonidoGlobal } from '@/lib/sonidos';

/** Las páginas donde cada botón suena: la app y lo que la rodea (entrar, pagar, admin). */
const CON_SONIDO = ['/app', '/cuenta', '/pago', '/admin'];

/** Instala el sonido de botones en las páginas de la app (no en la página de venta). */
export function SonidosDeLaApp() {
  const ruta = usePathname() ?? '';
  const activo = CON_SONIDO.some((p) => ruta === p || ruta.startsWith(`${p}/`));
  useEffect(() => (activo ? instalarSonidoGlobal() : undefined), [activo]);
  return null;
}
