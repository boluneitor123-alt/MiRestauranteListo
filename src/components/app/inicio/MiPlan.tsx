'use client';

import { ArrowLeft, Printer } from 'lucide-react';
import '@/app/print/print.css';
import { PlanDeApertura } from '@/components/print/PlanDeApertura';
import { alcanceDe, alcanceDeModulo, type AccessLevel } from '@/domain/access';
import type { ProjectState } from '@/domain/projectState';

/**
 * El Plan de apertura dentro de la app. En la prueba se ve completo con lo que
 * ya contestó; lo de los módulos cerrados (preguntas y respuestas) no sale.
 * Imprimirlo es de los documentos, que se abren con el pago único.
 */
export function MiPlan({ state, level, onVolver }: { state: ProjectState; level: AccessLevel; onVolver: () => void }) {
  const today = new Date();
  const date = today.toLocaleDateString('es-MX', { day: '2-digit', month: 'long', year: 'numeric' });
  const imprime = alcanceDe(level, 'documentos') !== 'cerrado';

  return (
    <div className="mrl-measure mi-plan">
      <div className="mi-plan-barra">
        <button type="button" className="hz-volver" onClick={onVolver}>
          <ArrowLeft size={18} strokeWidth={2.6} /> Inicio
        </button>
        {imprime ? (
          <a className="mi-plan-imprimir" href="/print/plan-de-apertura" target="_blank" rel="noopener">
            <Printer size={17} strokeWidth={2.4} /> Imprimir o PDF
          </a>
        ) : null}
      </div>
      <div className="doc doc-app">
        <PlanDeApertura state={state} date={date} today={today} alcanceDe={(id) => alcanceDeModulo(level, id)} />
      </div>
    </div>
  );
}
