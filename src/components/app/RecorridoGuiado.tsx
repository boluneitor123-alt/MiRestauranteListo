'use client';

import { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { ROUTE_MODULES } from '@/content/route';
import { precargarLeccion } from './ruta/useLeccion';

/** La lección con la que arranca todo: la primera de Concepto («Qué abrir»). */
export const PRIMERA_LECCION = { modulo: 'concepto', key: 'concepto0' } as const;

/**
 * Recorrido guiado de la app, al estilo de los tutoriales de Duolingo.
 *
 * Un guía (el emprendedor de las portadas, ilustrado por ChatGPT) explica en
 * pocos pasos las tres herramientas: Mi ruta, Certificaciones y Mis números.
 * Cada paso ilumina la parte de la pantalla de la que habla; lo demás se
 * oscurece. Se ve solo una vez; después se puede repetir desde Mi ruta.
 */

export const RECORRIDO_VISTO = 'mrl.recorrido.v1';

/**
 * El recorrido se ve una vez por **cuenta**, no por navegador: si alguien crea
 * otra cuenta en el mismo equipo, también le sale. La llave vieja (sin cuenta)
 * sólo cuenta para quien ya traía avance.
 */
export function llaveDeRecorrido(cuenta?: string | null): string {
  return cuenta ? `${RECORRIDO_VISTO}:${cuenta}` : RECORRIDO_VISTO;
}

type Pose = 'saluda' | 'abajo' | 'estrella' | 'festeja' | 'birrete' | 'dinero';

interface Paso {
  /** Lo que se ilumina (el primero que exista); sin él, la tarjeta va al centro. */
  objetivo?: string | string[];
  /** Fondo negro en vez del velo de siempre (el paso final). */
  oscuro?: boolean;
  /** Forma de la luz: círculo para botones y lecciones, píldora para barras. */
  forma?: 'circulo' | 'pildora';
  pose: Pose;
  titulo: string;
  texto: string;
}

const PASOS: Paso[] = [
  {
    pose: 'saluda',
    titulo: '¡Bienvenido a MiRestauranteListo!',
    texto: 'Te enseño en un minuto cómo usar la app para abrir tu restaurante paso a paso.',
  },
  {
    objetivo: '.mu-tabs',
    forma: 'pildora',
    pose: 'abajo',
    titulo: 'Tu ruta tiene 3 etapas',
    texto: 'Define tu idea, construye tu negocio y abre tu restaurante. Cambia de etapa aquí o deslizando el dedo a los lados.',
  },
  {
    // Si la que sigue no está en la etapa abierta, se ilumina el primer círculo.
    objetivo: ['.mu-nodo[data-estado="actual"]', '.mu-nodo'],
    forma: 'circulo',
    pose: 'estrella',
    titulo: 'Cada círculo es una lección',
    texto: 'La estrella es la que sigue: tócala para empezar. Las que termines se pintan de verde.',
  },
  {
    objetivo: '.mrl-nav [data-herramienta="ruta"]',
    forma: 'circulo',
    pose: 'abajo',
    titulo: 'Mi ruta',
    texto: 'Tu camino completo para abrir, de la idea al primer mes. Aquí siempre ves dónde vas.',
  },
  {
    objetivo: '.mrl-nav [data-herramienta="cursos"]',
    forma: 'circulo',
    pose: 'birrete',
    titulo: 'Certificaciones',
    texto: 'Cursos para dominar temas clave de tu restaurante. Al terminar cada uno te llevas tu constancia.',
  },
  {
    objetivo: '.mrl-nav [data-herramienta="numeros"]',
    forma: 'circulo',
    pose: 'dinero',
    titulo: 'Mis números',
    texto: 'Tu inversión, tus gastos y el precio de tus platillos, con calculadoras hechas para restaurantes.',
  },
  {
    objetivo: '.mu-resumen',
    forma: 'pildora',
    pose: 'estrella',
    titulo: 'Tu documento para socios',
    texto: 'Lo que escribes en cada lección se va juntando aquí, listo para presentarlo en PDF.',
  },
  {
    // El círculo con su nombre encima, y todo lo demás en negro.
    objetivo: `.mu-nivel:has(.mu-nodo[data-key="${PRIMERA_LECCION.key}"])`,
    oscuro: true,
    forma: 'circulo',
    pose: 'festeja',
    titulo: '¡Iniciemos con tu primera lección!',
    texto: 'Qué abrir: aquí empieza todo. Toca «¡A darle!» y te la abro con su video.',
  },
];

function buscar(objetivo: Paso['objetivo']): HTMLElement | null {
  for (const sel of objetivo ? ([] as string[]).concat(objetivo) : []) {
    const el = document.querySelector(sel) as HTMLElement | null;
    if (el) return el;
  }
  return null;
}

type Caja = { top: number; left: number; width: number; height: number; radio: string };

export function RecorridoGuiado({ onTerminar, cuenta }: { onTerminar: (empezar: boolean) => void; cuenta?: string | null }) {
  const [i, setI] = useState(0);
  const [caja, setCaja] = useState<Caja | null>(null);
  const paso = PASOS[i];

  const medir = useCallback(() => {
    if (!paso.objetivo) return setCaja(null);
    const el = buscar(paso.objetivo);
    if (!el) return setCaja(null);
    const r = el.getBoundingClientRect();
    if (!r.width) return setCaja(null);
    if (paso.forma === 'circulo') {
      // Un círculo que envuelve todo el objetivo, centrado en él.
      const d = Math.max(r.width, r.height) + 8;
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      return setCaja({ top: cy - d / 2, left: cx - d / 2, width: d, height: d, radio: '50%' });
    }
    setCaja({ top: r.top - 6, left: r.left - 6, width: r.width + 12, height: r.height + 12, radio: '999px' });
  }, [paso]);

  useLayoutEffect(() => {
    const el = buscar(paso.objetivo);
    el?.scrollIntoView({ block: 'center', behavior: 'auto' });
    medir();
  }, [paso, medir]);

  useEffect(() => {
    window.addEventListener('resize', medir);
    window.addEventListener('scroll', medir, true);
    return () => {
      window.removeEventListener('resize', medir);
      window.removeEventListener('scroll', medir, true);
    };
  }, [medir]);

  const ultimo = i === PASOS.length - 1;
  const [saliendo, setSaliendo] = useState(false);

  // En el último paso se pide ya la primera lección, para que abra sin esperar.
  useEffect(() => {
    if (!ultimo) return;
    const t = ROUTE_MODULES.find((m) => m.id === PRIMERA_LECCION.modulo)?.tasks[0];
    if (t) precargarLeccion(PRIMERA_LECCION.modulo, t.title);
  }, [ultimo]);

  const terminar = (empezar: boolean) => {
    try {
      window.localStorage.setItem(llaveDeRecorrido(cuenta), '1');
      window.localStorage.setItem(RECORRIDO_VISTO, '1');
    } catch {
      // Sin almacenamiento, el recorrido simplemente podrá volver a salir.
    }
    if (!empezar) return onTerminar(false);
    // El círculo de «Qué abrir» crece y la lección se abre encima.
    setSaliendo(true);
    window.setTimeout(() => onTerminar(true), 650);
  };

  // La tarjeta va arriba del objetivo si éste está en la mitad de abajo; si no, abajo.
  const alto = typeof window === 'undefined' ? 800 : window.innerHeight;
  const arriba = caja ? caja.top + caja.height / 2 > alto / 2 : false;
  const posTarjeta: React.CSSProperties = !caja
    ? { top: '50%', transform: 'translate(-50%, -50%)' }
    : arriba
      ? { bottom: Math.max(12, alto - caja.top + 12) }
      : { top: caja.top + caja.height + 12 };

  return (
    <div className="rg" data-oscuro={paso.oscuro ? 'si' : undefined} data-saliendo={saliendo ? 'si' : undefined} role="dialog" aria-modal="true" aria-label="Recorrido de la app">
      {caja ? (
        <>
          {/* El velo lleva un hueco con la misma forma redonda que la luz: sin esquinas cuadradas. */}
          <svg className="rg-velo-svg" width="100%" height="100%" aria-hidden>
            <defs>
              <mask id="rg-hueco">
                <rect width="100%" height="100%" fill="#fff" />
                <rect x={caja.left} y={caja.top} width={caja.width} height={caja.height} rx={Math.min(caja.width, caja.height) / 2} fill="#000" />
              </mask>
            </defs>
            <rect className="rg-velo-relleno" width="100%" height="100%" mask="url(#rg-hueco)" />
          </svg>
          <div className="rg-fundido" aria-hidden />
          <div className="rg-luz" style={{ top: caja.top, left: caja.left, width: caja.width, height: caja.height, borderRadius: caja.radio }} aria-hidden />
        </>
      ) : (
        <div className="rg-velo" style={{ inset: 0 }} aria-hidden />
      )}
      <div className="rg-tarjeta" key={i} style={posTarjeta}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/recorrido/guia-${paso.pose}.webp`} alt="" className="rg-guia" />
        <div className="rg-txt">
          <h2>{paso.titulo}</h2>
          <p>{paso.texto}</p>
        </div>
        <div className="rg-pie">
          <span className="rg-puntos" aria-label={`Paso ${i + 1} de ${PASOS.length}`}>
            {PASOS.map((_, k) => (
              <i key={k} data-on={k === i ? 'si' : undefined} />
            ))}
          </span>
          {!ultimo ? (
            <button type="button" className="rg-saltar" onClick={() => terminar(false)}>
              Saltar
            </button>
          ) : null}
          <button type="button" className="rg-sig" onClick={() => (ultimo ? terminar(true) : setI(i + 1))}>
            {ultimo ? '¡A darle!' : i === 0 ? 'Empezar' : 'Siguiente'}
          </button>
        </div>
      </div>
    </div>
  );
}
