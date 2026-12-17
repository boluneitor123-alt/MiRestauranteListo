'use client';

import { useState } from 'react';
import { ArrowRight, Check, Lock } from 'lucide-react';
import { ETAPAS } from '@/content/route';
import type { ProjectProgress } from '@/domain/progress';
import { alcanceDeModulo, type AccessLevel } from '@/domain/access';
import { Sheet } from '@/components/ui';
import { Icono } from '../Icono';

/** Los formatos de la Lección 1, con su icono de la hoja de interfaz. */
export const FORMATOS_V3: Array<{ id: string; label: string; ico: string }> = [
  { id: 'puesto', label: 'Puesto', ico: 'puesto' },
  { id: 'llevar', label: 'Para llevar', ico: 'llevar' },
  { id: 'mesas', label: 'Con mesas', ico: 'mesas' },
  { id: 'domicilio', label: 'Cocina a domicilio', ico: 'domicilio' },
];

type Estado = 'hecho' | 'actual' | 'cerrado' | 'pendiente';

/** Árboles y arbustos del mapa: van detrás, en las orillas, sin tapar módulos. */
const DECO: Array<{ src: string; style: React.CSSProperties }> = [
  { src: 'arbol-1', style: { right: 6, top: 54, width: 54 } },
  { src: 'arbusto-1', style: { left: -6, top: 300, width: 58 } },
  { src: 'arbol-2', style: { right: -4, top: 430, width: 40 } },
  { src: 'flores', style: { left: 4, top: 560, width: 50 } },
  { src: 'arbol-3', style: { left: -8, bottom: 120, width: 60 } },
  { src: 'arbusto-2', style: { right: 2, bottom: 40, width: 56 } },
];

/**
 * Mi ruta como mapa (variante 3 · Mapa del Negocio): de "Tu idea" a la
 * apertura, con las tres etapas como paradas y sus módulos como estaciones.
 *
 * Las etapas y sus módulos salen de `ETAPAS`; los conteos, del avance real.
 */
export function MapaDeRuta({
  progress,
  level,
  formato,
  onFormato,
  onSelectModule,
  onContinuar,
}: {
  progress: ProjectProgress;
  level: AccessLevel;
  formato: string;
  onFormato: (formato: string) => void;
  onSelectModule: (id: string) => void;
  onContinuar: () => void;
}) {
  const [eligiendo, setEligiendo] = useState(false);
  const actual = progress.nextTask?.moduleId;
  const porId = new Map(progress.modules.map((m) => [m.id, m]));
  const todoHecho = progress.total > 0 && progress.done >= progress.total;
  const fmt = FORMATOS_V3.find((f) => f.id === formato);

  const estado = (id: string): Estado => {
    const m = porId.get(id);
    if (!m) return 'pendiente';
    if (alcanceDeModulo(level, id) === 'cerrado') return 'cerrado';
    if (m.total > 0 && m.done >= m.total) return 'hecho';
    if (id === actual) return 'actual';
    return 'pendiente';
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 14 }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, justifyContent: 'space-between' }}>
        <h1 className="v3-h1" style={{ flex: 1, minWidth: 0 }}>
          Mi ruta del restaurante
        </h1>
        <button type="button" className="v3-chip v3-chip-y" onClick={() => setEligiendo(true)} aria-label="Cambiar el formato de tu restaurante">
          <Icono n={fmt?.ico ?? 'puesto'} size={18} />
          {fmt ? fmt.label : 'Tu formato'}
        </button>
      </div>
      <p className="v3-bajada" style={{ marginTop: -6 }}>
        Sigue el mapa, completa las lecciones y llega a la apertura de tu restaurante.
      </p>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <span className="v3-chip">
          <Icono n="cursos" size={17} />
          {progress.total} lecciones
        </span>
        <span className="v3-chip">
          <Icono n="pasos" size={17} />
          {progress.modules.filter((m) => !m.course).length} módulos
        </span>
        <span className="v3-chip">
          <Icono n="check" size={17} />
          {progress.done} hechas
        </span>
      </div>

      <div className="v3-mapa">
        {DECO.map((d) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={d.src} className="v3-deco" src={`/ruta/${d.src}.webp`} alt="" style={d.style} />
        ))}

        <div className="v3-inicio">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/ruta/pin.webp" alt="" width={34} height={42} />
          <span className="v3-etiqueta">
            Tu idea
            <br />
            (inicio)
          </span>
        </div>

        {ETAPAS.map((etapa) => {
          const mods = etapa.mods.map((id) => porId.get(id)).filter((m): m is NonNullable<typeof m> => !!m);
          const total = mods.reduce((a, m) => a + m.total, 0);
          const hechas = mods.reduce((a, m) => a + m.done, 0);
          const nombre = etapa.name.charAt(0) + etapa.name.slice(1).toLowerCase();
          return (
            <section key={etapa.id} className="v3-etapa" aria-label={`Etapa ${etapa.n}: ${nombre}`}>
              <div className="v3-etapa-cab" role="heading" aria-level={2}>
                <span className="v3-etapa-num">{etapa.n}</span>
                {nombre} · {total}
                <small>
                  {hechas}/{total}
                </small>
              </div>
              <div className="v3-modulos" style={{ padding: '2px 18px 6px' }}>
                {mods.map((m) => {
                  const e = estado(m.id);
                  return (
                    <button
                      key={m.id}
                      type="button"
                      className="v3-mod"
                      data-estado={e}
                      onClick={() => onSelectModule(m.id)}
                      aria-label={`${m.name}: ${m.done} de ${m.total} lecciones${e === 'cerrado' ? ', se abre con el pago único' : ''}`}
                    >
                      <span className="v3-mod-ico">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={`/ruta/mod-${m.id}.webp`} alt="" width={52} height={52} />
                        {e === 'hecho' ? (
                          <span className="v3-mod-badge">
                            <Check size={14} strokeWidth={3.4} />
                          </span>
                        ) : e === 'cerrado' ? (
                          <span className="v3-mod-badge">
                            <Lock size={12} strokeWidth={2.8} />
                          </span>
                        ) : null}
                      </span>
                      <span className="v3-mod-nom">{m.name}</span>
                      <span className="v3-mod-av">
                        {m.done}/{m.total}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}

        <div className="v3-final">
          <span className="v3-etiqueta">¡Apertura!</span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={todoHecho ? '/ruta/tienda-abierta.webp' : '/ruta/tienda-cerrada.webp'} alt={todoHecho ? 'Tu restaurante abierto' : 'Tu restaurante, todavía cerrado'} width={160} height={128} />
        </div>
      </div>

      <button type="button" className="v3-btn" onClick={onContinuar} disabled={!progress.nextTask}>
        {progress.nextTask ? 'Continuar ruta' : 'Ruta completa'}
        <ArrowRight size={19} strokeWidth={2.6} aria-hidden />
      </button>

      {eligiendo ? (
        <Sheet title="¿Qué restaurante vas a abrir?" onClose={() => setEligiendo(false)}>
          <p style={{ margin: '0 0 12px', fontSize: 14, lineHeight: 1.45 }}>
            Las lecciones que no aplican a tu formato se marcan y no cuentan para tu avance.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10 }}>
            {FORMATOS_V3.map((f) => (
              <button
                key={f.id}
                type="button"
                className="v3-chip"
                aria-pressed={formato === f.id}
                onClick={() => {
                  onFormato(f.id);
                  setEligiendo(false);
                }}
                style={{
                  minHeight: 64,
                  justifyContent: 'flex-start',
                  whiteSpace: 'normal',
                  textAlign: 'left',
                  borderRadius: 16,
                  ...(formato === f.id ? { background: 'var(--v3-y-soft)', borderColor: 'var(--v3-ink)' } : {}),
                }}
              >
                <Icono n={f.ico} size={22} />
                {f.label}
              </button>
            ))}
          </div>
        </Sheet>
      ) : null}
    </div>
  );
}
