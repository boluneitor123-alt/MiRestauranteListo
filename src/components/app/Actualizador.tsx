'use client';

import { useEffect } from 'react';

const MIA = process.env.NEXT_PUBLIC_VERSION ?? 'local';
const CADA = 10 * 60 * 1000; // revisa cada 10 minutos mientras está abierta
const AUSENTE = 60 * 1000; // «se fue un rato»: la pestaña estuvo oculta 1 minuto
const QUIETO = 3 * 60 * 1000; // «no está haciendo nada»: 3 minutos sin tocar

/**
 * Recarga la app sola cuando se publica una versión nueva, para que nadie se
 * quede usando la de antes. Sólo recarga en un momento seguro, para no perder
 * nada de lo que la persona esté escribiendo:
 *
 * - cuando regresa a la pestaña después de haberse ido al menos un minuto, o
 * - cuando lleva 3 minutos sin tocar nada;
 *
 * y nunca con un campo de texto activo ni con un aviso abierto. Lo capturado
 * ya se guarda solo (caché local al instante y servidor en menos de un
 * segundo), así que tras esos márgenes no hay nada pendiente.
 */
export function Actualizador() {
  useEffect(() => {
    if (MIA === 'local') return;

    let nueva = false;
    let ocultaDesde = 0;
    let ultimoToque = Date.now();

    const hayNueva = async () => {
      if (nueva) return true;
      try {
        const r = await fetch('/api/version', { cache: 'no-store' });
        const { version } = (await r.json()) as { version?: string };
        nueva = !!version && version !== 'local' && version !== MIA;
      } catch {
        /* sin conexión: se intenta en la siguiente vuelta */
      }
      return nueva;
    };

    const seguro = () => {
      const activo = document.activeElement as HTMLElement | null;
      if (activo && (activo.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(activo.tagName))) return false;
      if (document.querySelector('[role="dialog"], [aria-modal="true"]')) return false;
      return true;
    };

    const recargar = () => {
      if (seguro()) window.location.reload();
    };

    const alCambiarVista = async () => {
      if (document.hidden) {
        ocultaDesde = Date.now();
        void hayNueva();
        return;
      }
      const fuera = ocultaDesde ? Date.now() - ocultaDesde : 0;
      ocultaDesde = 0;
      if (fuera >= AUSENTE && (await hayNueva())) recargar();
    };

    const alTocar = () => {
      ultimoToque = Date.now();
    };

    const vuelta = window.setInterval(async () => {
      if (document.hidden) return;
      if ((await hayNueva()) && Date.now() - ultimoToque >= QUIETO) recargar();
    }, CADA);

    document.addEventListener('visibilitychange', alCambiarVista);
    window.addEventListener('pointerdown', alTocar, { passive: true });
    window.addEventListener('keydown', alTocar);
    return () => {
      window.clearInterval(vuelta);
      document.removeEventListener('visibilitychange', alCambiarVista);
      window.removeEventListener('pointerdown', alTocar);
      window.removeEventListener('keydown', alTocar);
    };
  }, []);

  return null;
}
