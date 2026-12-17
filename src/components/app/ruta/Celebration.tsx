'use client';

import { Icono } from '../Icono';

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
  /** La siguiente lección pendiente de la ruta, si queda alguna. */
  siguiente?: { key: string; moduleId: string; title: string };
}

/**
 * Festejo de la variante 3 al completar una lección: la escena del cerro con
 * la tiendita, la tarjeta del módulo y dos salidas — seguir o volver al mapa.
 */
export function Celebration({
  state,
  onSiguiente,
  onMapa,
}: {
  state: CelebrationState;
  onSiguiente: () => void;
  onMapa: () => void;
}) {
  return (
    <div className="v3-festejo" role="dialog" aria-modal="true" aria-label="Lección completada">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="v3-festejo-escena" src="/ruta/festejo.webp" alt="" width={330} height={250} />
      <h1>{state.moduleDone ? '¡Módulo completo!' : '¡Lección completada!'}</h1>
      <p>Vas avanzando en el mapa de tu negocio.</p>
      <div className="v3-festejo-card">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/ruta/mod-${state.moduleId}.webp`} alt="" onError={(e) => { e.currentTarget.src = `/ruta/curso-${state.moduleId}.webp`; }} />
        <span style={{ flex: 1, minWidth: 0 }}>
          <b style={{ display: 'block', fontSize: 15, lineHeight: 1.25 }}>{state.task}</b>
          <small style={{ display: 'block', marginTop: 2, fontSize: 13, color: '#5f5f5a' }}>{state.sub}</small>
          {state.to > state.from ? (
            <small style={{ display: 'block', marginTop: 2, fontSize: 12.5, color: '#5f5f5a' }}>
              Tu ruta va en {state.to}%
            </small>
          ) : null}
        </span>
        <Icono n="check" size={30} />
      </div>
      <div className="v3-acciones">
        {state.siguiente ? (
          <button type="button" className="v3-btn" onClick={onSiguiente}>
            Siguiente parada <Icono n="flecha" size={18} />
          </button>
        ) : null}
        <button type="button" className={state.siguiente ? 'v3-btn v3-btn-ghost' : 'v3-btn'} onClick={onMapa}>
          Ver mi mapa
        </button>
      </div>
    </div>
  );
}
