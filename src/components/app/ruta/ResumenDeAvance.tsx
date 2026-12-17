'use client';

import { Check } from 'lucide-react';
import type { ProjectProgress } from '@/domain/progress';
import { Muted, ProgressBar, RADIUS, Sheet, text } from '@/components/ui';

/**
 * "Resumen de mi avance": lo que lleva hecho y lo que escribió en cada lección,
 * módulo por módulo. Sale de lo que ya está guardado en su proyecto; no calcula nada nuevo.
 */
export function ResumenDeAvance({
  progress,
  done,
  respuestas,
  onClose,
}: {
  progress: ProjectProgress;
  done: Record<string, boolean>;
  respuestas: Record<string, string>;
  onClose: () => void;
}) {
  const modulos = progress.modules.filter((m) => !m.skipped && m.tasks.some((t) => done[t.key] || respuestas[t.key]));
  return (
    <Sheet title="Resumen de mi avance" onClose={onClose} z={60}>
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 14 }}>
        <div>
          <Muted size={13}>
            Tu ruta: {progress.done} de {progress.total} lecciones · {progress.pct}%
          </Muted>
          <div style={{ marginTop: 8 }}>
            <ProgressBar pct={progress.pct} />
          </div>
        </div>
        {modulos.length === 0 ? (
          <p style={{ margin: 0, fontSize: 14, lineHeight: 1.5, color: text(65) }}>
            Aquí se van juntando tus respuestas. Abre una lección, escribe tu tarea de hoy y márcala como completada.
          </p>
        ) : (
          modulos.map((m) => (
            <section key={m.id} style={{ border: '1px solid var(--color-border)', borderRadius: RADIUS.small, padding: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'baseline' }}>
                <strong style={{ fontFamily: 'var(--font-heading)', fontSize: 16 }}>{m.name}</strong>
                <span style={{ fontSize: 12, fontWeight: 700, color: text(55), whiteSpace: 'nowrap' }}>
                  {m.done} de {m.total}
                </span>
              </div>
              <ul style={{ listStyle: 'none', margin: '8px 0 0', padding: 0, display: 'grid', gap: 10 }}>
                {m.tasks
                  .filter((t) => done[t.key] || respuestas[t.key])
                  .map((t) => (
                    <li key={t.key}>
                      <div style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: 13.5, fontWeight: 700 }}>
                        {done[t.key] ? <Check size={15} strokeWidth={3} color="var(--color-accent-2-600)" /> : null}
                        {t.title}
                      </div>
                      {respuestas[t.key] ? (
                        <p className="mrl-prose" style={{ margin: '4px 0 0', fontSize: 13.5, lineHeight: 1.5, whiteSpace: 'pre-wrap', color: text(80) }}>
                          {respuestas[t.key]}
                        </p>
                      ) : (
                        <Muted size={12.5}>Sin respuesta escrita.</Muted>
                      )}
                    </li>
                  ))}
              </ul>
            </section>
          ))
        )}
      </div>
    </Sheet>
  );
}
