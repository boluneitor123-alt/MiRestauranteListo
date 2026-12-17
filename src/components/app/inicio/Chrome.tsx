'use client';

import { Bell } from 'lucide-react';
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
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      {marca ? (
        <>
          {icono}
          <div style={{ flex: 1, minWidth: 0, fontFamily: 'var(--font-body)', fontSize: 17, fontWeight: 800, letterSpacing: '-.01em' }}>{marca}</div>
        </>
      ) : (
        // Logotipo oficial de MiRestauranteListo (Identidad 1.0): el SVG ya trae las letras en curvas.
        <div style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center' }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="mrl-logo mrl-logo-claro" src="/marca/logos/horizontal-principal.svg" alt="MiRestauranteListo" width={177} height={30} style={{ height: 30, width: 'auto', maxWidth: '100%' }} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="mrl-logo mrl-logo-oscuro" src="/marca/logos/horizontal-oscuro.svg" alt="MiRestauranteListo" width={177} height={30} style={{ height: 30, width: 'auto', maxWidth: '100%' }} />
        </div>
      )}
      <button
        type="button"
        onClick={onOpenAlerts}
        aria-label="Alertas"
        style={{
          position: 'relative',
          width: 44,
          height: 44,
          flex: 'none',
          border: 'none',
          borderRadius: '50%',
          background: 'none',
          color: 'var(--color-text)',
          display: 'grid',
          placeItems: 'center',
          cursor: 'pointer',
          padding: 0,
        }}
      >
        <Bell size={21} strokeWidth={2.2} />
        {hasAlerts ? (
          <span
            style={{
              position: 'absolute',
              top: 6,
              right: 7,
              width: 9,
              height: 9,
              borderRadius: '50%',
              background: 'var(--color-accent)',
              border: '1.5px solid var(--color-bg)',
            }}
          />
        ) : null}
      </button>
      <button
        type="button"
        onClick={onOpenProfile}
        aria-label="Mi perfil"
        style={{
          width: 44,
          height: 44,
          flex: 'none',
          border: 'none',
          borderRadius: '50%',
          background: 'var(--color-accent-2-200)',
          color: 'var(--color-accent-2-900)',
          display: 'grid',
          placeItems: 'center',
          fontFamily: 'var(--font-heading)',
          fontSize: 16,
          cursor: 'pointer',
        }}
      >
        {initial}
      </button>
    </div>
  );
}
