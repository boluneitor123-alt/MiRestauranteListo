'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { EVENTOS, espejo } from '@/content/medicion';
import { SEGUNDOS_DE_VISITA_REAL } from '@/domain/visitaReal';

/**
 * Qué toca y cuánto se queda en cada pantalla, para el perfil del alumno en el
 * panel. Sólo va a nuestra bitácora, nunca al píxel.
 *
 * Nunca se guarda lo que escribe: de un campo sólo se anota cuál tocó.
 */

let pantalla = '';
let desde = 0;
/** Con la pantalla abierta y olvidada no se cuentan horas. */
const TOPE_MS = 30 * 60_000;

const visible = () => document.visibilityState === 'visible';

function cerrarTramo(): void {
  if (!pantalla || !desde) return;
  const segundos = Math.round(Math.min(Date.now() - desde, TOPE_MS) / 1000);
  desde = 0;
  if (segundos >= 1) espejo(EVENTOS.tiempoEnPantalla, { pantalla, segundos });
}

/** Avisa en qué pantalla está. Cadena vacía: no se mide (panel, impresión). */
export function fijarPantalla(nueva: string): void {
  if (typeof window === 'undefined' || nueva === pantalla) return;
  cerrarTramo();
  pantalla = nueva;
  desde = nueva && visible() ? Date.now() : 0;
}

/** El nombre de lo que tocó, corto y sin números largos (teléfonos). */
export function nombreDeToque(objetivo: Element): string {
  const limpio = (s?: string | null) => (s ?? '').replace(/\s+/g, ' ').trim().replace(/\+?\d[\d\s-]{6,}\d/g, '…').slice(0, 60);
  if (objetivo.closest('video')) return 'Video';
  const campo = objetivo.closest('input:not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit]), textarea, select');
  if (campo) {
    const de = limpio(campo.getAttribute('aria-label')) || limpio(campo.getAttribute('placeholder'));
    return de ? `Campo: ${de}` : 'Un campo para escribir';
  }
  const boton = objetivo.closest('button, a, summary, label, [role=button], [role=tab], [role=switch], input');
  if (!boton) return '';
  return (
    limpio(boton.getAttribute('aria-label')) ||
    limpio((boton as HTMLElement).innerText) ||
    limpio(boton.getAttribute('title')) ||
    limpio(boton.querySelector('img')?.getAttribute('alt')) ||
    'Un botón sin nombre'
  );
}

export function SeguimientoUso() {
  const ruta = usePathname();

  // Dentro de /app la pantalla la dice la app (pestaña o lección); fuera, la dirección.
  useEffect(() => {
    if (/^\/(admin|print)/.test(ruta)) fijarPantalla('');
    else if (!ruta.startsWith('/app')) fijarPantalla(ruta);
  }, [ruta]);

  useEffect(() => {
    let ultimo = 0;
    const alTocar = (e: MouseEvent) => {
      if (!pantalla || !e.isTrusted || !(e.target instanceof Element)) return;
      // Tocar una etiqueta dispara además el clic de su casilla: es un solo toque.
      if (e.timeStamp - ultimo < 80) return;
      ultimo = e.timeStamp;
      espejo(EVENTOS.clic, { boton: nombreDeToque(e.target), pantalla });
    };
    const alCambiarVista = () => {
      if (visible()) desde = pantalla && !desde ? Date.now() : desde;
      else cerrarTramo();
    };
    document.addEventListener('click', alTocar, true);
    document.addEventListener('visibilitychange', alCambiarVista);
    window.addEventListener('pagehide', cerrarTramo);
    return () => {
      document.removeEventListener('click', alTocar, true);
      document.removeEventListener('visibilitychange', alCambiarVista);
      window.removeEventListener('pagehide', cerrarTramo);
    };
  }, []);

  /*
    Una vez por carga y sólo fuera de la app: la primera señal de que hay una
    persona. Sin ella, el panel la cuenta como posible robot.
  */
  useEffect(() => {
    if (/^\/(admin|print|app)/.test(window.location.pathname)) return;
    const senales = ['pointerdown', 'touchstart', 'wheel', 'keydown'] as const;
    let vistos = 0;
    const quitar = () => {
      senales.forEach((s) => document.removeEventListener(s, alMoverse, true));
      clearInterval(reloj);
    };
    const avisar = (como: string) => {
      quitar();
      espejo(EVENTOS.visitaReal, { como });
    };
    function alMoverse(e: Event) {
      if (e.isTrusted) avisar('movimiento');
    }
    const reloj = setInterval(() => {
      if (visible() && ++vistos >= SEGUNDOS_DE_VISITA_REAL) avisar('tiempo');
    }, 1000);
    senales.forEach((s) => document.addEventListener(s, alMoverse, { capture: true, passive: true }));
    return quitar;
  }, []);

  return null;
}
