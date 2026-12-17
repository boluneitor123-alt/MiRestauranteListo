'use client';

import { Icono } from '../Icono';
import type { ReactNode } from 'react';

/**
 * El encabezado de la app: la marca, la campana de alertas y el avatar.
 *
 * Se repite en las pestañas que lo llevan en la entrega v2, así que vive
 * aparte para que no puedan quedar dos versiones distintas.
 */
export function Chrome({
  initial,
  hasAlerts,
  marca,
  icono,
  onOpenAlerts,
  onOpenProfile,
}: {
  /** La inicial que se pinta en el avatar. */
  initial: string;
  /** Hay una alerta que merece el punto naranja. */
  hasAlerts: boolean;
  /**
   * Nombre de la pestaña. Sin él va la marca completa, como en Inicio y en
   * Mi Ruta; con él, el nombre de la pestaña junto a su icono.
   */
  marca?: string;
  /** El icono en pastel que acompaña al nombre de la pestaña. */
  icono?: ReactNode;
  onOpenAlerts: () => void;
  onOpenProfile: () => void;
}) {
  return (
    <div className="v3-top">
      {marca ? (
        <>
          {icono}
          <div style={{ flex: 1, minWidth: 0, fontFamily: 'var(--font-heading)', fontSize: 18, fontWeight: 700 }}>{marca}</div>
        </>
      ) : (
        <div className="v3-marca">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/marca/logos/simbolo-principal.svg" alt="" width={34} height={34} />
          <span>
            Curso
            <br />
            MiRestauranteListo
          </span>
        </div>
      )}
      <button type="button" className="v3-icon-btn" onClick={onOpenAlerts} aria-label={hasAlerts ? 'Alertas (hay novedades)' : 'Alertas'}>
        <Icono n="campana" size={22} />
        {hasAlerts ? <span className="v3-dot" /> : null}
      </button>
      <button type="button" className="v3-icon-btn" onClick={onOpenProfile} aria-label={`Mi cuenta (${initial})`}>
        <Icono n="cuenta" size={22} />
      </button>
    </div>
  );
}
