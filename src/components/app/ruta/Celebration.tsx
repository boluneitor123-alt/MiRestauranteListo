'use client';

import type { CSSProperties } from 'react';
import { Icono } from '../Icono';

/** Colores del confeti: el naranja de marca y los pasteles de categorías. */
const COLORES = ['#F5A623', '#2f8a3a', '#ffd34d', '#ff8a65', '#6cc3ff', '#b388ff'];

/**
 * Piezas de confeti con valores fijos por índice (no Math.random), para que
 * el render sea estable. Cada una sale disparada desde arriba al centro y cae.
 */
function piezas(n: number) {
  return Array.from({ length: n }, (_, i) => {
    const h = (k: number) => {
      const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
      return v - Math.floor(v);
    };
    return {
      '--x': `${Math.round((h(1) - 0.5) * 110)}cqw`,
      '--x2': `${Math.round((h(2) - 0.5) * 70)}cqw`,
      '--g': `${Math.round(55 + h(3) * 45)}cqh`,
      '--r': `${Math.round(h(4) * 900 - 450)}deg`,
      '--t': `${(1.6 + h(5) * 1.2).toFixed(2)}s`,
      '--d': `${(h(6) * 0.25).toFixed(2)}s`,
      '--w': `${Math.round(7 + h(7) * 6)}px`,
      background: COLORES[i % COLORES.length],
      borderRadius: i % 3 === 0 ? '50%' : '2px',
    } as CSSProperties;
  });
}

export interface CelebrationState {
  task: string;
  /** Avance antes y después, en porcentaje. */
  from: number;
  to: number;
  /** El módulo quedó completo con esta tarea. */
  moduleDone: boolean;
  /** "3 de 6 en Concepto" o "Terminaste el módulo Concepto completo". */
  sub: string;
  /** Módulo de la lección: su icono va en la tarjeta. */
  moduleId: string;
  /** La lección es de una certificación: se sigue y se vuelve dentro de ella. */
  curso?: boolean;
  /** Terminó la primera y no ha sacado su número: lo que sigue es calcular cuánto necesita. */
  calcular?: boolean;
  /** La siguiente lección pendiente (de la ruta, o del mismo curso), si queda alguna. */
  siguiente?: { key: string; moduleId: string; title: string };
}

/**
 * Festejo de la variante 3 al completar una lección: la escena del cerro con
 * la tiendita, la tarjeta del módulo y dos salidas — seguir o volver al mapa.
 */
export function Celebration({
  state,
  onSiguiente,
  onCalcular,
  onMapa,
}: {
  state: CelebrationState;
  onSiguiente: () => void;
  onCalcular: () => void;
  onMapa: () => void;
}) {
  return (
    <div className="v3-festejo" role="dialog" aria-modal="true" aria-label="Lección completada">
      <div className="v3-confeti" aria-hidden="true">
        {piezas(state.moduleDone ? 70 : 42).map((estilo, i) => (
          <i key={i} style={estilo} />
        ))}
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="v3-festejo-escena" src="/ruta/festejo.webp" alt="" width={330} height={250} />
      <h1>{state.moduleDone ? (state.curso ? '¡Terminaste las lecciones!' : '¡Módulo completo!') : '¡Lección completada!'}</h1>
      <p>{state.calcular ? 'Ahora saca tu número: cuánto necesitas para abrir.' : state.curso ? 'Vas avanzando en tu certificación.' : 'Vas avanzando en el mapa de tu negocio.'}</p>
      <div className="v3-festejo-card">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/ruta/mod-${state.moduleId}.webp`} alt="" onError={(e) => { e.currentTarget.src = `/ruta/curso-${state.moduleId}.webp`; }} />
        <span style={{ flex: 1, minWidth: 0 }}>
          <b style={{ display: 'block', fontSize: 15, lineHeight: 1.25 }}>{state.task}</b>
          <small style={{ display: 'block', marginTop: 2, fontSize: 13, color: '#5f5f5a' }}>{state.sub}</small>
          {!state.curso && state.to > state.from ? (
            <small style={{ display: 'block', marginTop: 2, fontSize: 12.5, color: '#5f5f5a' }}>
              Tu ruta va en {state.to}%
            </small>
          ) : null}
        </span>
        <span className="v3-festejo-palomita">
          <Icono n="check" size={30} />
        </span>
      </div>
      <div className="v3-acciones">
        {state.calcular ? (
          <button type="button" className="v3-btn" onClick={onCalcular}>
            Calcular cuánto necesito <Icono n="flecha" size={18} />
          </button>
        ) : null}
        {state.siguiente ? (
          <button type="button" className={state.calcular ? 'v3-btn v3-btn-ghost' : 'v3-btn'} onClick={onSiguiente}>
            {state.curso ? 'Siguiente lección' : 'Siguiente parada'} <Icono n="flecha" size={18} />
          </button>
        ) : null}
        {state.calcular && state.siguiente ? null : (
          <button type="button" className={state.siguiente || state.calcular ? 'v3-btn v3-btn-ghost' : 'v3-btn'} onClick={onMapa}>
            {state.curso ? 'Volver a la certificación' : 'Ver mi mapa'}
          </button>
        )}
      </div>
    </div>
  );
}
