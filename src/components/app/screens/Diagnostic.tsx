'use client';

import { AlertTriangle } from 'lucide-react';
import type { Diagnosis } from '@/domain/diagnosis';

/** Resultado del diagnóstico (README § 1.4). */
export function Diagnostic({
  diagnosis,
  giro,
  hasTemplate,
  onEnter,
  onLoadTemplate,
}: {
  diagnosis: Diagnosis;
  giro: string;
  hasTemplate: boolean;
  onEnter: () => void;
  onLoadTemplate: () => void;
}) {
  const { progress, gaps, risks, nextStep } = diagnosis;

  return (
    <div className="ob ob-diag">
      <div className="ob-hola">
        <div>
          <span className="ob-kicker" style={{ marginTop: 0 }}>Tu diagnóstico</span>
          <b>{progress.pct}% listo</b>
          <span>
            {progress.level} · {progress.done} de {progress.total} tareas
          </span>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/recorrido/guia-estrella.webp" alt="" />
      </div>

      <h1 className="ob-pregunta" style={{ fontSize: 'calc(20 * var(--u))' }}>Lo que más te falta</h1>
      <div className="ob-faltas">
        {gaps.map((gap) => (
          <div key={gap.n} className="ob-falta">
            <span className="ob-falta-n">{gap.n}</span>
            <div>
              <b>{gap.title}</b>
              <span>{gap.body}</span>
            </div>
          </div>
        ))}
      </div>

      {risks.length > 0 ? (
        <>
          <h1 className="ob-pregunta" style={{ fontSize: 'calc(20 * var(--u))' }}>Riesgos detectados</h1>
          <div className="ob-faltas">
            {risks.map((risk) => (
              <div key={risk} className="ob-riesgo">
                <AlertTriangle size={18} strokeWidth={2.6} style={{ flexShrink: 0 }} />
                <span>{risk}</span>
              </div>
            ))}
          </div>
        </>
      ) : null}

      <div className="ob-siguiente">
        <span className="ob-kicker" style={{ marginTop: 0 }}>Tu siguiente paso</span>
        <b>{nextStep.title}</b>
        <span>{nextStep.body}</span>
      </div>

      <div className="ob-pie">
        <button type="button" className="ob-continuar" onClick={onEnter}>
          Entrar a mi tablero
        </button>
        {hasTemplate ? (
          <button type="button" className="ob-secundario" onClick={onLoadTemplate}>
            Cargar plantilla de {giro}
          </button>
        ) : null}
        <p className="ob-ayuda" style={{ marginTop: 10, fontSize: 12.5, textAlign: 'center' }}>
          Tu diagnóstico se recalcula solo cada vez que completas una tarea o capturas un número.
        </p>
      </div>
    </div>
  );
}
