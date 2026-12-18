'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, FileDown } from 'lucide-react';
import { ETAPAS } from '@/content/route';
import type { ProjectProgress } from '@/domain/progress';
import type { ProjectState } from '@/domain/projectState';
import { alcanceDe, type AccessLevel } from '@/domain/access';
import { FORMATOS_V3 } from './MapaDeRuta';

/**
 * "Resumen de mi avance" como documento para presentar a socios potenciales.
 *
 * Sólo lleva lo que la persona ya escribió: una lección sin respuesta no sale,
 * ni su título. Así el documento no adelanta lo que viene en la ruta.
 * Diseño tomado de la propuesta de ChatGPT (reporte editorial, crema y carbón,
 * naranja de acento y un color por mundo).
 *
 * "Presentar en PDF" usa la impresión del navegador: el documento se copia
 * aparte y la hoja de impresión esconde todo lo demás.
 */

/** Color de cada mundo, el mismo de sus zonas en Mi ruta. */
const COLOR_MUNDO = ['#F5A623', '#3FA9E6', '#43B98C'];

const NOMBRE_DE_FABRICA = 'Mi negocio';
const GIRO_DE_FABRICA = 'Otro';

export function ResumenDeAvance({
  progress,
  state,
  level,
  onOpenPaywall,
  onClose,
}: {
  progress: ProjectProgress;
  state: ProjectState;
  level: AccessLevel;
  onOpenPaywall: () => void;
  onClose: () => void;
}) {
  const [montado, setMontado] = useState(false);
  useEffect(() => setMontado(true), []);

  const respuestas = state.respuestas;
  const porId = new Map(progress.modules.map((m) => [m.id, m]));
  const mundos = ETAPAS.map((e, i) => ({
    ...e,
    color: COLOR_MUNDO[i % COLOR_MUNDO.length],
    modulos: e.mods
      .map((id) => porId.get(id))
      .filter((m): m is NonNullable<typeof m> => !!m && !m.skipped)
      .map((m) => ({ ...m, escritas: m.tasks.filter((t) => respuestas[t.key]?.trim()) }))
      .filter((m) => m.escritas.length > 0),
  })).filter((e) => e.modulos.length > 0);

  const fecha = new Date().toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' });
  const proyecto = state.project.name.trim() && state.project.name !== NOMBRE_DE_FABRICA ? state.project.name.trim() : 'Mi restaurante';
  const quien = [state.profile.name.trim(), state.profile.city.trim()].filter(Boolean);
  const formato = FORMATOS_V3.find((f) => f.id === state.settings.formato)?.label;
  const giro = state.project.giro && state.project.giro !== GIRO_DE_FABRICA ? state.project.giro : '';
  const puedeImprimir = alcanceDe(level, 'documentos') !== 'cerrado';

  const documento = (
    <article className="rd">
      <header className="rd-cinta">
        <span className="rd-raya" aria-hidden />
        <span className="rd-kicker">Resumen de avance del proyecto</span>
        <span className="rd-fecha">{fecha}</span>
      </header>

      <h1 className="rd-titulo">{proyecto}</h1>
      {quien.length ? <p className="rd-quien">{quien.join('  ·  ')}</p> : null}

      <div className="rd-datos">
        {formato || giro ? (
          <Dato etiqueta="Formato del negocio">
            <b className="rd-dato-grande">{formato || giro}</b>
            {formato && giro ? <span className="rd-dato-sub">{giro}</span> : null}
          </Dato>
        ) : null}
        <Dato etiqueta="Avance de la ruta">
          <span className="rd-avance">
            <b className="rd-pct">{progress.pct}%</b>
            <span className="rd-dato-sub">
              {progress.done} de {progress.total} lecciones
            </span>
          </span>
          <span className="rd-barra" aria-hidden>
            <span style={{ width: `${progress.pct}%` }} />
          </span>
        </Dato>
      </div>

      {mundos.length === 0 ? (
        <p className="rd-vacio">
          Aquí se va armando tu documento. Abre una lección, escribe tu tarea de hoy y aparecerá en esta página.
        </p>
      ) : (
        <>
          <section className="rd-indice">
            <h2>Contenido</h2>
            <ol>
              {mundos.map((m, i) => (
                <li key={m.id}>
                  <span className="rd-punto" style={{ background: m.color }} aria-hidden />
                  <span className="rd-indice-nom">{m.titulo}</span>
                  <span className="rd-indice-num">{String(i + 1).padStart(2, '0')}</span>
                </li>
              ))}
            </ol>
          </section>

          {mundos.map((m, i) => (
            <section key={m.id} className="rd-seccion" style={{ ['--c' as string]: m.color }}>
              <h2 className="rd-sec-titulo">
                <span className="rd-sec-num">{String(i + 1).padStart(2, '0')}</span>
                <span className="rd-sec-barra" aria-hidden />
                {m.titulo}
              </h2>
              {m.modulos.map((mod) => (
                <div key={mod.id} className="rd-modulo">
                  <h3 className="rd-mod-nom">{mod.name}</h3>
                  {mod.escritas.map((t) => (
                    <div key={t.key} className="rd-qa">
                      <h4>{t.title}</h4>
                      <p>{respuestas[t.key].trim()}</p>
                    </div>
                  ))}
                </div>
              ))}
            </section>
          ))}
        </>
      )}

      <footer className="rd-pie">
        <span>Hecho con MiRestauranteListo</span>
        <span>{fecha}</span>
      </footer>
    </article>
  );

  return (
    <>
      <div className="rd-pantalla" role="dialog" aria-modal="true" aria-label="Resumen de mi avance">
        <div className="rd-barra-sup">
          <button type="button" className="rd-btn rd-btn-volver" onClick={onClose}>
            <ArrowLeft size={18} strokeWidth={2.6} aria-hidden /> Volver
          </button>
          <button
            type="button"
            className="rd-btn rd-btn-pdf"
            onClick={() => (puedeImprimir ? window.print() : onOpenPaywall())}
            disabled={mundos.length === 0}
          >
            <FileDown size={18} strokeWidth={2.4} aria-hidden /> Presentar en PDF
          </button>
        </div>
        {!puedeImprimir ? <p className="rd-aviso">Descargar el PDF se abre con el pago único.</p> : null}
        <div className="rd-hoja">{documento}</div>
      </div>
      {/* Copia sólo para imprimir: fuera de la app, para que salga completa en varias hojas. */}
      {montado ? createPortal(<div className="rd-impresion">{documento}</div>, document.body) : null}
    </>
  );
}

function Dato({ etiqueta, children }: { etiqueta: string; children: ReactNode }) {
  return (
    <div className="rd-dato">
      <span className="rd-dato-et">{etiqueta}</span>
      {children}
    </div>
  );
}
