'use client';

import { useEffect, useState } from 'react';
import { ArrowLeft, Check, Lock, X } from 'lucide-react';
import { ROUTE_MODULES } from '@/content/route';
import { projectProgress, type ModuleProgress } from '@/domain/progress';
import { alcanceDeModulo, type AccessLevel } from '@/domain/access';
import type { ProjectState } from '@/domain/projectState';
import { nivel as nivelDe, puntos as puntosDe, racha as rachaDe } from '@/domain/logros';
import { Chrome } from '../inicio/Chrome';
import { sonidoActivo } from '@/lib/sonidos';

/**
 * Certificaciones como tablero de logros (propuesta 3 de ChatGPT): arriba el
 * nivel, la racha y los puntos; abajo "Tus retos", un cuadro por curso. Al
 * tocar un reto se abre su tarjeta en una ventana (propuesta 2), con su
 * ilustración, su avance y el botón para seguir.
 *
 * Nivel, puntos y racha salen de `domain/logros` con lo que la persona hizo;
 * los cursos y sus conteos, de `ROUTE_MODULES` y del avance real.
 */

/** Nombre corto y color de cada reto en el tablero. */
const RETOS: Record<string, { corto: string; fondo: string; tinta: string }> = {
  ventas: { corto: 'Ventas', fondo: '#FFE97A', tinta: '#7A5A00' },
  metaads: { corto: 'Meta Ads', fondo: '#FFE97A', tinta: '#7A5A00' },
  maps: { corto: 'Maps', fondo: '#CFE6FB', tinta: '#1F5F96' },
  delivery: { corto: 'Reparto', fondo: '#CFF2E2', tinta: '#1D7352' },
  contratar: { corto: 'Personal', fondo: '#E3D9F8', tinta: '#5A3E9E' },
  regla: { corto: 'Permisos', fondo: '#FBD9E1', tinta: '#9A2F4A' },
  finanzas: { corto: 'Dinero', fondo: '#CFF2E2', tinta: '#1D7352' },
  diseno: { corto: 'Cocina', fondo: '#CFE6FB', tinta: '#1F5F96' },
};
const RETO_DE_FABRICA = { corto: '', fondo: '#eeebe6', tinta: '#5c564e' };

/**
 * Sonido de cada escena (efectos de ElevenLabs) y cuándo suena, en ms desde
 * que se abre: coincide con el momento en que llegan los dibujos (el saludo,
 * cuando se juntan las manos).
 */
const SONIDO_ESCENA: Record<string, number> = {
  ventas: 300,
  metaads: 420,
  maps: 380,
  delivery: 320,
  contratar: 640,
  regla: 420,
  finanzas: 380,
  diseno: 300,
};

/** Fondo de la escena animada de cada curso en su tarjeta. */
const ESCENA: Record<string, string> = {
  ventas: '#FFE7A3',
  metaads: '#BFE2FF',
  maps: '#C6ECFF',
  delivery: '#BDF2DA',
  contratar: '#E2D3FA',
  regla: '#FFD2DF',
  finanzas: '#C9F3B9',
  diseno: '#FFD8BE',
};

type Estado = 'certificado' | 'cerrado' | 'curso' | 'nuevo';

/** «Dueño de una Cafetería» → «Cafetería»: en el catálogo el título ya dice que son para dueños. */
const corto = (nombre: string) => {
  const r = nombre.replace(/^Dueño de (una|un) /, '');
  return r.charAt(0).toUpperCase() + r.slice(1);
};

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
  const cursos = progress.modules.filter((m) => m.course && !m.giro);
  const certificados = state.certificados ?? {};
  const nCert = cursos.filter((m) => certificados[m.id]).length;
  const pts = puntosDe(progress.cursos.done, nCert);
  const nv = nivelDe(pts);
  const dias = rachaDe(state.settings.actividad);
  const [abierto, setAbierto] = useState<string | null>(null);
  // Los sonidos pesan poco: se piden al entrar para que suenen a tiempo.
  useEffect(() => {
    if (!sonidoActivo()) return;
    Object.keys(SONIDO_ESCENA).forEach((id) => {
      const a = new Audio();
      a.preload = 'auto';
      a.src = `/sonidos/cert-${id}.mp3`;
    });
  }, []);

  const estadoDe = (m: ModuleProgress): Estado =>
    certificados[m.id] ? 'certificado' : alcanceDeModulo(level, m.id) === 'cerrado' ? 'cerrado' : m.done > 0 ? 'curso' : 'nuevo';
  const elegido = cursos.find((m) => m.id === abierto);
  // Las certificaciones por tipo de restaurante: su propio catálogo, detrás del botón de abajo.
  const giros = progress.modules.filter((m) => m.giro);
  const [catalogo, setCatalogo] = useState(false);

  if (catalogo) {
    return (
      <div className="mrl-measure lg" style={{ padding: '8px 16px 12px' }}>
        <Chrome
          initial={(state.profile.name || 'T').trim().slice(0, 1).toUpperCase()}
          hasAlerts={hasAlerts}
          onOpenAlerts={onOpenAlerts}
          onOpenProfile={onOpenProfile}
        />
        <button type="button" className="lg-volver" onClick={() => setCatalogo(false)}>
          <ArrowLeft size={18} strokeWidth={2.8} aria-hidden /> Certificaciones
        </button>
        <header className="lg-cab lg-cat-cab">
          <h1>Certifícate como dueño de…</h1>
          <p>Lo que solo se aprende en cada tipo de restaurante. Elige el negocio que quieres abrir.</p>
        </header>
        <div className="lg-giros">
          {giros.map((m) => (
            <button
              key={m.id}
              type="button"
              className="lg-giro"
              onClick={() => onSelect(m.id)}
              aria-label={`${m.name}: en construcción, ${m.done} de ${m.total} lecciones`}
            >
              {alcanceDeModulo(level, m.id) === 'cerrado' ? (
                <span className="lg-reto-ok lg-reto-lock" aria-hidden>
                  <Lock size={11} strokeWidth={3} />
                </span>
              ) : null}
              <span className="lg-giro-ico" aria-hidden>
                {m.emoji}
              </span>
              <span className="lg-reto-txt">
                <b>{corto(m.name)}</b>
                <small>
                  En construcción · {m.done}/{m.total}
                </small>
              </span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mrl-measure lg" style={{ padding: '8px 16px 12px' }}>
      <Chrome
        initial={(state.profile.name || 'T').trim().slice(0, 1).toUpperCase()}
        hasAlerts={hasAlerts}
        onOpenAlerts={onOpenAlerts}
        onOpenProfile={onOpenProfile}
      />

      <header className="lg-cab">
        <h1>Certificaciones</h1>
      </header>

      {/* Para qué sirve la página, integrado como banner: tres pasos con su dibujo. */}
      <div className="lg-banner" role="note">
        <span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/certificaciones/ico-ventas.webp" alt="" aria-hidden />
          Mira los videos
        </span>
        <i aria-hidden>›</i>
        <span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/certificaciones/ico-regla.webp" alt="" aria-hidden />
          Resuelve casos
        </span>
        <i aria-hidden>›</i>
        <span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/certificaciones/medalla.webp" alt="" aria-hidden />
          Gana tu constancia
        </span>
        <small>Son extra: no cuentan para el avance de tu ruta.</small>
      </div>

      <section className="lg-panel" aria-label="Tus logros">
        <div className="lg-panel-arriba">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/certificaciones/guia.webp" alt="" className="lg-guia" />
          <div className="lg-panel-datos">
            <b className="lg-nivel">Nivel {nv.nivel}</b>
            <span className="lg-racha">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/certificaciones/fuego.webp" alt="" aria-hidden />
              {dias === 1 ? '1 día de racha' : `${dias} días de racha`}
            </span>
            <span className="lg-xp" aria-hidden>
              <span style={{ width: `${Math.round((nv.enNivel / nv.meta) * 100)}%` }} />
            </span>
            <small>
              {nv.enNivel} / {nv.meta} puntos
            </small>
          </div>
        </div>
        <div className="lg-panel-abajo">
          <span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/certificaciones/medalla.webp" alt="" aria-hidden />
            <b>
              {nCert} de {cursos.length}
            </b>
            <small>certificaciones</small>
          </span>
          <i aria-hidden />
          <span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/certificaciones/estrella.webp" alt="" aria-hidden />
            {nCert < cursos.length ? (
              <>
                <b>Próxima meta</b>
                <small>{nCert + 1 === 1 ? '1 constancia' : `${nCert + 1} constancias`}</small>
              </>
            ) : (
              <>
                <b>¡Todas!</b>
                <small>certificaciones completas</small>
              </>
            )}
          </span>
        </div>
      </section>

      <h2 className="lg-retos-t">Tus retos</h2>
      <div className="lg-retos">
        {cursos.map((m) => {
          const r = RETOS[m.id] ?? RETO_DE_FABRICA;
          const e = estadoDe(m);
          return (
            <button
              key={m.id}
              type="button"
              className="lg-reto"
              data-estado={e}
              style={{ background: r.fondo, color: r.tinta }}
              onClick={() => setAbierto(m.id)}
              aria-label={`${m.name}: ${m.done} de ${m.total} lecciones`}
            >
              {e === 'certificado' ? (
                <span className="lg-reto-ok" aria-hidden>
                  <Check size={13} strokeWidth={4} />
                </span>
              ) : e === 'cerrado' ? (
                <span className="lg-reto-ok lg-reto-lock" aria-hidden>
                  <Lock size={11} strokeWidth={3} />
                </span>
              ) : null}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/certificaciones/ico-${m.id}.webp`}
                alt=""
                aria-hidden
                onError={(ev) => {
                  ev.currentTarget.src = `/ruta/curso-${m.id}.webp`;
                }}
              />
              <span className="lg-reto-txt">
                <b>{m.name}</b>
                <small>
                  {m.done}/{m.total}
                </small>
              </span>
            </button>
          );
        })}
      </div>

      <button type="button" className="lg-continuar lg-por-giro" onClick={() => setCatalogo(true)}>
        <span aria-hidden>⭐</span> Certifícate por tipo de restaurante
      </button>

      {elegido ? (
        <TarjetaEmergente
          modulo={elegido}
          estado={estadoDe(elegido)}
          onCerrar={() => setAbierto(null)}
          onAbrir={() => {
            setAbierto(null);
            onSelect(elegido.id);
          }}
        />
      ) : null}
    </div>
  );
}

/** La tarjeta del curso (propuesta 2), en ventana emergente. */
function TarjetaEmergente({
  modulo: m,
  estado,
  onCerrar,
  onAbrir,
}: {
  modulo: ModuleProgress;
  estado: Estado;
  onCerrar: () => void;
  onAbrir: () => void;
}) {
  // El sonido de la escena, si la persona no apagó los sonidos.
  useEffect(() => {
    if (!sonidoActivo() || !(m.id in SONIDO_ESCENA)) return;
    const audio = new Audio(`/sonidos/cert-${m.id}.mp3`);
    audio.volume = 0.8;
    const t = window.setTimeout(() => void audio.play().catch(() => {}), SONIDO_ESCENA[m.id]);
    return () => {
      window.clearTimeout(t);
      audio.pause();
    };
  }, [m.id]);

  useEffect(() => {
    const alTeclear = (e: KeyboardEvent) => e.key === 'Escape' && onCerrar();
    window.addEventListener('keydown', alTeclear);
    return () => window.removeEventListener('keydown', alTeclear);
  }, [onCerrar]);
  const etiqueta = { certificado: 'Certificado', cerrado: 'Con el pago único', curso: 'En curso', nuevo: 'Sin empezar' }[estado];
  const boton = { certificado: 'Ver mi certificado', cerrado: 'Ver qué incluye', curso: 'Continuar', nuevo: 'Empezar' }[estado];

  return (
    <div className="lg-modal" role="dialog" aria-modal="true" aria-label={m.name} onClick={onCerrar}>
      <article className="lg-tarjeta" data-estado={estado} onClick={(e) => e.stopPropagation()}>
        <button type="button" className="lg-cerrar" onClick={onCerrar} aria-label="Cerrar">
          <X size={20} strokeWidth={3} aria-hidden />
        </button>
        {/*
          La escena se arma en capas (dibujos de ChatGPT sin fondo): el
          emprendedor entra desde la izquierda y sus cosas desde la derecha.
        */}
        <div className="lg-ilus" style={{ background: ESCENA[m.id] ?? '#eaf5fd' }}>
          <span className="lg-piso" aria-hidden />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="lg-obj" data-persona={m.id === 'contratar' ? 'si' : undefined} src={`/certificaciones/${m.id}-obj.webp`} alt="" aria-hidden />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="lg-per" src={`/certificaciones/${m.id}-per.webp`} alt="" aria-hidden />
        </div>
        <div className="lg-cuerpo">
          <h2>{m.name}</h2>
          <span className="lg-estado">
            {estado === 'cerrado' ? <Lock size={12} strokeWidth={3} aria-hidden /> : null}
            {etiqueta}
          </span>
          <span className="lg-lecciones">
            {m.done} de {m.total} lecciones
          </span>
          <span className="lg-barra" aria-hidden>
            <span style={{ width: `${m.pct}%` }} />
          </span>
          <button type="button" className="lg-btn" onClick={onAbrir}>
            {boton}
          </button>
        </div>
      </article>
    </div>
  );
}
