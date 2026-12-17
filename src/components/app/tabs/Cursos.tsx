'use client';

import { Check, Lock } from 'lucide-react';
import { ROUTE_MODULES } from '@/content/route';
import { projectProgress } from '@/domain/progress';
import { alcanceDeModulo, type AccessLevel } from '@/domain/access';
import type { ProjectState } from '@/domain/projectState';
import { Chrome } from '../inicio/Chrome';

/**
 * Cursos: los cursos extendidos, cada uno con su icono de la variante 3.
 * Salen de `ROUTE_MODULES` (los que tienen `course`); los conteos, del avance.
 */
export function Cursos({
  state,
  level,
  hasAlerts,
  onOpenAlerts,
  onOpenProfile,
  onSelect,
}: {
  state: ProjectState;
  level: AccessLevel;
  hasAlerts: boolean;
  onOpenAlerts: () => void;
  onOpenProfile: () => void;
  onSelect: (moduleId: string) => void;
}) {
  const progress = projectProgress({
    modules: ROUTE_MODULES,
    done: state.done,
    skipped: state.skipped,
    formato: state.settings.formato,
    extraTasks: state.extraTasks,
  });
  const cursos = progress.modules.filter((m) => m.course);

  return (
    <div className="mrl-measure" style={{ padding: '18px 20px', display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 14 }}>
      <Chrome
        initial={(state.profile.name || 'T').trim().slice(0, 1).toUpperCase()}
        hasAlerts={hasAlerts}
        onOpenAlerts={onOpenAlerts}
        onOpenProfile={onOpenProfile}
      />
      <div style={{ marginTop: 4 }}>
        <h1 className="v3-h1">Certificaciones para Restauranteros</h1>
        <p className="v3-bajada">
          Cada una se mete de lleno en un tema y termina con casos prácticos de la vida real. Apruébalos y te
          llevas tu certificado. Son extra: no cuentan para el avance de tu ruta.
        </p>
      </div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <span className="v3-chip">{cursos.length} certificaciones</span>
        <span className="v3-chip">{progress.cursos.total} lecciones</span>
        <span className="v3-chip">{Object.keys(state.certificados ?? {}).length} certificados</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 10 }}>
        {cursos.map((m) => {
          const cerrado = alcanceDeModulo(level, m.id) === 'cerrado';
          return (
            <button key={m.id} type="button" className="v3-card" onClick={() => onSelect(m.id)}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/ruta/curso-${m.id}.webp`} alt="" width={58} height={58} />
              <span style={{ flex: 1, minWidth: 0 }}>
                <b>{m.name}</b>
                <small>
                  {m.done} de {m.total} lecciones
                  {state.certificados?.[m.id] ? ' · certificado' : cerrado ? ' · se abre con el pago único' : ''}
                </small>
                {level === 'prueba' && !cerrado ? <span className="v3-abierta">Abierta en tu prueba</span> : null}
                <span className="v3-barra" aria-hidden>
                  <span style={{ width: `${m.pct}%` }} />
                </span>
              </span>
              {state.certificados?.[m.id] ? (
                <span className="v3-medalla" aria-label="Certificado">
                  <Check size={16} strokeWidth={3.2} />
                </span>
              ) : cerrado ? (
                <Lock size={18} strokeWidth={2.4} aria-label="Cerrado" />
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
