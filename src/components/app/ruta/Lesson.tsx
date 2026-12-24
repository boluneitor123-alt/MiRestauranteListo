'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Camera, Check, ChevronDown, Clock, Lock } from 'lucide-react';
import { MINUTOS_DE_LECCION, minutosDeLeccion } from '@/content/leccionesMeta';
import { useLeccion } from './useLeccion';
import { textoDeCandado, type Alcance, type AccessLevel } from '@/domain/access';
import { money } from '@/domain/format';
import { Candado } from '@/components/app/Candado';
import { RADIUS, text } from '@/components/ui';
import { IMAGENES_LECCIONES } from '@/content/imagenesLecciones';
import { ROUTE_MODULES } from '@/content/route';

const FORMATOS: [string, string][] = [
  ['puesto', 'Puesto o food truck'],
  ['llevar', 'Local para llevar'],
  ['mesas', 'Local con mesas'],
  ['domicilio', 'Dark kitchen (a domicilio)'],
];
const TOOL_LABEL = { presupuesto: 'Presupuesto', fijos: 'Gastos fijos', equilibrio: 'Punto de equilibrio' } as const;

/** Encabezado de sección dentro de la lección. */
function Kicker({ children }: { children: string }) {
  return (
    <div style={{ fontSize: 11, letterSpacing: '.08em', textTransform: 'uppercase', fontWeight: 800, color: text(55) }}>
      {children}
    </div>
  );
}

/** Acordeón de la variante 3: icono, título, subtítulo y flecha. */
function Acordeon({
  ico,
  tono,
  titulo,
  sub,
  children,
}: {
  ico: string;
  /** Color pastel de la tarjeta (diseño de ChatGPT): azul, rosa o verde. */
  tono: 'azul' | 'rosa' | 'verde';
  titulo: string;
  sub: string;
  children: React.ReactNode;
}) {
  const [abierto, setAbierto] = useState(false);
  return (
    <section className="v3-acordeon" data-tono={tono}>
      <button type="button" aria-expanded={abierto} onClick={() => setAbierto((a) => !a)}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/ruta/lec-${ico}.webp`} alt="" aria-hidden className="v3-acordeon-ico" />
        <i className="v3-sep" aria-hidden />
        <span style={{ flex: 1, minWidth: 0 }}>
          <b>{titulo}</b>
          <small>{sub}</small>
        </span>
        <ChevronDown
          size={20}
          strokeWidth={2.4}
          style={{ flex: 'none', transform: abierto ? 'rotate(180deg)' : 'none', transition: 'transform .15s' }}
        />
      </button>
      {abierto ? <div className="v3-acordeon-cuerpo">{children}</div> : null}
    </section>
  );
}

/**
 * Lo que se ve mientras llega el contenido.
 *
 * Con la precarga al tocar la fila casi nunca alcanza a aparecer, pero con
 * datos lentos sí, y una pantalla en blanco se siente rota. Repite la forma de
 * la lección —ilustración, pasos, checklist— para que el salto sea mínimo
 * cuando el texto entra.
 */
function Esqueleto() {
  const bloque = (alto: number, ancho = '100%') => (
    <span
      aria-hidden
      style={{
        display: 'block',
        height: alto,
        width: ancho,
        borderRadius: RADIUS.small,
        background: 'var(--color-neutral-200)',
        animation: 'mrlLatido 1.2s ease-in-out infinite',
      }}
    />
  );

  return (
    <div
      role="status"
      aria-label="Cargando la lección"
      style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 12 }}
    >
      {bloque(140)}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 8 }}>
        {bloque(13, '38%')}
        {bloque(13)}
        {bloque(13, '86%')}
        {bloque(13, '64%')}
      </div>
      {bloque(70)}
    </div>
  );
}

/**
 * El hueco de imagen de una lección que todavía no trae ilustración.
 *
 * No se deja vacío ni se pinta una imagen rota: se muestra el encargo de la
 * foto, tal cual viene del campo `img` de la lección. Ese texto le dice al
 * dueño qué retratar, así que vale por sí solo.
 */
function PhotoSlot({ hint }: { hint: string }) {
  return (
    <div
      style={{
        borderRadius: RADIUS.small,
        background: 'var(--color-accent-100)',
        border: '2px dashed var(--color-accent-300)',
        padding: 14,
        display: 'flex',
        gap: 11,
        alignItems: 'flex-start',
      }}
    >
      <Camera size={18} color="var(--color-accent-700)" strokeWidth={2.4} style={{ flex: 'none', marginTop: 2 }} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            fontSize: 11,
            letterSpacing: '.08em',
            textTransform: 'uppercase',
            fontWeight: 800,
            color: 'var(--color-accent-800)',
          }}
        >
          La foto de esta lección
        </div>
        <p
          className="mrl-prose"
          style={{ margin: '5px 0 0', fontSize: 13.2, lineHeight: 1.5, color: 'var(--color-accent-900)' }}
        >
          {hint}
        </p>
      </div>
    </div>
  );
}

/**
 * Una lección completa (mensaje 2, § 4).
 *
 * Estructura fija: número y total, minutos, ilustración, por qué importa,
 * cómo hacerlo, el error típico, "ya quedó cuando…", un ejemplo con números
 * y la tarea de hoy.
 *
 * La ilustración y la tabla de ejemplo son condicionales: no todas las
 * lecciones las traen y no se inventa ninguna.
 */
/** El título con su última palabra subrayada en amarillo, como en el rediseño. */
function TituloResaltado({ texto }: { texto: string }) {
  const m = texto.match(/^(.*?)(\S+?)([?!.]*)$/);
  if (!m) return <>{texto}</>;
  return (
    <>
      {m[1]}
      <span className="v3-resalta">{m[2]}</span>
      {m[3]}
    </>
  );
}

export function Lesson({
  pantalla = false,
  atras,
  onAtras,
  enCurso = false,
  autoplay = false,
  reanudar = null,
  moduleName = '',
  title,
  why,
  next,
  index,
  total,
  level,
  alcance,
  moduleId,
  esPropia = false,
  done,
  respuesta = '',
  onRespuesta,
  tool,
  onOpenNumeros,
  formato = '',
  onFormato,
  onToggle,
  onDejarPendiente,
  onOpenPaywall,
  onDelete,
  precio = null,
  precioNormal = null,
}: {
  /** Se muestra como pantalla propia (rediseño): con su encabezado y su título. */
  pantalla?: boolean;
  /** Botón para volver, en la misma fila que la píldora (pantalla propia). */
  atras?: string;
  onAtras?: () => void;
  /** Lección de una certificación: la píldora no repite el nombre largo del curso. */
  enCurso?: boolean;
  /** El video arranca solo (la primera lección, al terminar el recorrido). */
  autoplay?: boolean;
  /** Volvió a esta lección: el video sigue en ese segundo o, si ya lo vio, se le lleva a su tarea. */
  reanudar?: { segundo: number; visto: boolean } | null;
  moduleName?: string;
  title: string;
  /** Por qué importa: vive en la tarea (CATS), no en la lección. */
  why: string;
  /** Tu tarea de hoy: también vive en la tarea. */
  next: string;
  /** Posición de la lección dentro del módulo, empezando en 0. */
  index: number;
  total: number;
  level: AccessLevel;
  alcance: Alcance;
  /** El módulo al que pertenece: el servidor valida el nivel contra él. */
  moduleId: string;
  /**
   * Una tarea que la persona agregó ella misma.
   *
   * No es de las 90, así que no tiene lección que pedir. Ni se pregunta: el
   * endpoint niega cualquier título que no sea de ese módulo —igual que niega
   * uno cerrado, para no delatar cuál es cuál— y preguntar sólo traería un 404
   * y el aviso de que algo falló.
   */
  esPropia?: boolean;
  done: boolean;
  /** Lo que escribió en "Tu tarea de hoy" (se guarda en el proyecto). */
  respuesta?: string;
  onRespuesta?: (texto: string) => void;
  /** Calculadora de Números que acompaña a la lección. */
  tool?: 'presupuesto' | 'fijos' | 'equilibrio';
  onOpenNumeros?: (view: 'presupuesto' | 'fijos' | 'equilibrio') => void;
  /** Formato elegido (solo se pregunta en la Lección 1). */
  formato?: string;
  onFormato?: (formato: string) => void;
  onToggle: () => void;
  /** Deja la lección pendiente a propósito (círculo naranja en los mundos). Sólo en la ruta. */
  onDejarPendiente?: () => void;
  onOpenPaywall: () => void;
  onDelete?: () => void;
  /** Pesos, del panel vía el entitlement. Para el botón del candado. */
  precio?: number | null;
  /** El normal, si le toca la oferta de la prueba. */
  precioNormal?: number | null;
}) {
  /*
    El contenido no viaja en el paquete: se pide a `/api/lecciones`, que revisa
    el nivel antes de contestar. Sólo los minutos vienen del cliente, porque se
    enseñan **antes** de comprar, en el letrero de la lección cerrada.
  */
  const minutos = minutosDeLeccion(title);
  /* Certificación por tipo de restaurante: sin video ni duración medida todavía. */
  const giroMod = ROUTE_MODULES.find((m) => m.id === moduleId && m.giro);
  /* Certificación por tipo de restaurante: mientras la lección no tenga contenido completo, va «En construcción». */
  const giro = giroMod && !(title in MINUTOS_DE_LECCION) ? giroMod : undefined;
  const emojiGiro = giroMod?.emoji;
  const contenido = useLeccion(moduleId, title, alcance !== 'cerrado' && !esPropia);
  const lesson = contenido.estado === 'lista' ? contenido.contenido.leccion : null;
  const art = contenido.estado === 'lista' ? contenido.contenido.arte : null;
  const video = contenido.estado === 'lista' ? contenido.contenido.video : null;

  // Arranque automático: con sonido si el navegador lo deja (viene del toque en
  // «¡A darle!»); si no, en silencio y con un botón para activar el sonido.
  const refVideo = useRef<HTMLVideoElement | null>(null);
  const [silenciado, setSilenciado] = useState(false);
  useEffect(() => {
    const v = refVideo.current;
    if (!autoplay || !v) return;
    v.scrollIntoView({ block: 'center', behavior: 'smooth' });
    // Unos segundos antes de donde lo dejó, para retomar el hilo.
    if (reanudar && reanudar.segundo > 5) {
      const ir = () => {
        if (reanudar.segundo < v.duration - 5) v.currentTime = reanudar.segundo - 3;
      };
      if (v.readyState >= 1) ir();
      else v.addEventListener('loadedmetadata', ir, { once: true });
    }
    v.play().catch(() => {
      v.muted = true;
      setSilenciado(true);
      v.play().catch(() => setSilenciado(false));
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoplay, video?.src]);

  // La respuesta se escribe en local y se guarda sola al dejar de teclear o al salir del campo.
  const [borrador, setBorrador] = useState(respuesta);
  const ultimo = useRef(respuesta);
  useEffect(() => {
    if (borrador === ultimo.current || !onRespuesta) return;
    const id = setTimeout(() => {
      ultimo.current = borrador;
      onRespuesta(borrador);
    }, 700);
    return () => clearTimeout(id);
  }, [borrador, onRespuesta]);
  const guardarYa = () => {
    if (onRespuesta && borrador !== ultimo.current) {
      ultimo.current = borrador;
      onRespuesta(borrador);
    }
  };

  /*
    Se acabó el video y no ha terminado la lección: se le lleva a «Tu tarea de
    hoy», donde escribe y toca «Guardar y terminar». Sin esto el video acaba y no
    pasa nada: el botón queda muy abajo y mucha gente no lo encuentra.
  */
  const refTarea = useRef<HTMLElement | null>(null);
  const [guiado, setGuiado] = useState(false);
  /* La lección 1 se responde con un toque: elegir su formato ya es su respuesta. */
  const refFormatos = useRef<HTMLElement | null>(null);
  const conFormatos = title === 'Define el tipo de negocio' && !!onFormato;
  const llevarASuTarea = () => {
    setGuiado(true);
    // Un respiro para que salga de pantalla completa y aparezca el aviso antes de medir.
    setTimeout(() => {
      const quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      (refFormatos.current ?? refTarea.current)?.scrollIntoView({ block: 'center', behavior: quieto ? 'auto' : 'smooth' });
    }, 350);
  };
  const terminando = useRef(false);
  const elegirFormato = (id: string) => {
    onFormato?.(id);
    // Sólo cuando ya vio el video: antes, elegir no debe saltarle la lección.
    if (!guiado || done || terminando.current) return;
    terminando.current = true;
    // Se alcanza a ver su palomita antes del festejo.
    setTimeout(() => {
      guardarYa();
      onToggle();
    }, 500);
  };
  // Volvió después de ver el video completo: directo a su tarea.
  const listo = contenido.estado === 'lista';
  useEffect(() => {
    if (reanudar?.visto && listo && !done && alcance === 'abierto') llevarASuTarea();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listo]);
  const alAcabarVideo = () => {
    if (done || alcance !== 'abierto') return;
    const v = refVideo.current as (HTMLVideoElement & { webkitExitFullscreen?: () => void; webkitDisplayingFullscreen?: boolean }) | null;
    // En pantalla completa no se vería el recuadro.
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined);
    else if (v?.webkitDisplayingFullscreen) v.webkitExitFullscreen?.();
    llevarASuTarea();
  };
  const saludo = reanudar?.visto ? 'Ya viste el video. Solo te falta esto:' : '¡Muy bien! Último paso:';

  /*
    Cerrada: no se abre el contenido. Se ve el título y el resumen en la lista,
    que es lo que deja entender el alcance de lo que se compra sin regalarlo.
  */
  const encabezado = (
    pantalla ? (
        <>
          <div className="v3-lec-arriba">
            {onAtras ? (
              <button type="button" className="v3-lec-atras" onClick={onAtras}>
                <ArrowLeft size={19} strokeWidth={2.8} aria-hidden />
                <span>{atras}</span>
              </button>
            ) : null}
            <div className="v3-lec-pill">
              Lección {index + 1} de {total}
              {enCurso ? '' : ` · ${moduleName}`}
            </div>
          </div>
          <div className="v3-lec-avance">
            <div className="v3-progreso" aria-hidden>
              <span style={{ width: `${Math.round(((index + 1) / Math.max(total, 1)) * 100)}%` }} />
            </div>
            {giro ? null : (
              <span>
                <Clock size={15} strokeWidth={2.4} aria-hidden /> {minutos} min
              </span>
            )}
          </div>
          <div className="v3-lec-cab">
            <div style={{ flex: 1, minWidth: 0 }}>
              <span className="v3-lec-chip">
                Lección {index + 1} · {moduleName}
              </span>
              <h1 className="v3-lec-h1">
                <TituloResaltado texto={title} />
              </h1>
            </div>
            <span className="v3-lec-ilustra" aria-hidden>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="v3-lec-destellos" src="/ruta/lec-destellos.webp" alt="" />
              {emojiGiro ? (
                <span className="v3-lec-emoji">{emojiGiro}</span>
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={enCurso ? `/certificaciones/ico-${moduleId}.webp` : `/ruta/mod-${moduleId}.webp`} alt="" />
              )}
            </span>
          </div>
        </>
      ) : (
        <>
          <div className="v3-lec-meta">
            <span style={{ fontSize: 14, fontWeight: 800 }}>
              Lección {index + 1} de {total}
            </span>
            <span style={{ fontSize: 13, fontWeight: 700, color: text(55) }}>{minutos} min</span>
          </div>
          <div className="v3-progreso" aria-hidden>
            <span style={{ width: `${Math.round(((index + 1) / Math.max(total, 1)) * 100)}%` }} />
          </div>
        </>
      )
  );

  if (alcance === 'cerrado') {
    // Cerrada: su encabezado (para saber qué lección es y poder volver) y el candado.
    return (
      <div style={{ marginTop: 14, display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 12 }}>
        {encabezado}
        {textoDeCandado(level, 'contenido') ? (
          // El candado vende la lección (embudo, 19 dic 2026): qué gana con ella y el precio a la vista.
          <div className="cdl">
            <p className="cdl-txt">
              <Lock size={15} strokeWidth={2.8} aria-label="Lección cerrada" className="cdl-ico" />
              <b>{why}</b> Incluye los pasos, un error común y una lista para revisar tu decisión. Toma {minutos} min.
            </p>
            <button type="button" className="hz-boton-negro cdl-boton" onClick={onOpenPaywall}>
              Ver curso completo{precio ? ' · ' : null}
              {precio && precioNormal ? <s className="ofp-tachado">{money(precioNormal)}</s> : null}
              {precio ? ` ${money(precio)}` : null}
            </button>
            {onAtras ? (
              <button type="button" className="cdp-secundario" onClick={onAtras}>
                Volver a mi prueba
              </button>
            ) : null}
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <div
      style={{
        marginTop: 14,
        animation: 'mrlUp .2s ease both',
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1fr)',
        gap: 12,
      }}
    >
      {encabezado}

      {giro ? (
        <p className="v3-construccion" role="note">
          <b>En construcción.</b> Estamos preparando el video y el contenido completo de esta lección.
        </p>
      ) : null}

      {!esPropia && contenido.estado === 'cargando' ? <Esqueleto /> : null}
      {!esPropia && contenido.estado === 'sin-contenido' ? (
        <p style={{ margin: 0, fontSize: 13, color: text(55) }}>
          No pudimos traer esta lección. Revisa tu conexión y vuelve a abrirla.
        </p>
      ) : null}

      {video ? (
        <div className="v3-lec-video-caja" data-auto={autoplay ? 'si' : undefined}>
        <video
          ref={refVideo}
          src={video.src}
          poster={video.poster}
          controls
          playsInline
          preload="metadata"
          onEnded={alAcabarVideo}
          aria-label={`Video de la lección: ${title}`}
          className="v3-lec-video"
        />
        {silenciado ? (
          <button
            type="button"
            className="v3-lec-sonido"
            onClick={() => {
              const v = refVideo.current;
              if (v) {
                v.muted = false;
                v.play().catch(() => {});
              }
              setSilenciado(false);
            }}
          >
            Toca para activar el sonido
          </button>
        ) : null}
        </div>
      ) : !esPropia && IMAGENES_LECCIONES.has(`${moduleId}${index}`) ? (
        /* Sin video: el dibujo 3D de la lección, grande, sobre su tarjeta. */
        <div className="v3-lec-hero" aria-hidden>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/lecciones/${moduleId}${index}.webp`} alt="" />
        </div>
      ) : null}

      <section className="v3-porque">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/ruta/lec-foco3d.webp" alt="" aria-hidden />
        <i className="v3-sep" aria-hidden />
        <div style={{ flex: 1, minWidth: 0 }}>
          <h2 className="v3-lec-h2">Por qué importa</h2>
          <p className="mrl-prose" style={{ margin: '2px 0 0', fontSize: 14.5, lineHeight: 1.45 }}>
            {why}
          </p>
        </div>
      </section>

      {lesson?.capturas?.length ? (
        <section className="v3-capturas">
          <h2 className="v3-lec-h2">{lesson.capturasTitulo ?? 'Así se ve en la pantalla'}</h2>
          {lesson.capturas.map((c) => (
            <figure key={c.src}>
              <a href={c.src} target="_blank" rel="noreferrer" aria-label={`Ver en grande: ${c.pie}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={c.src} alt={c.pie} loading="lazy" />
              </a>
              <figcaption>{c.pie}</figcaption>
            </figure>
          ))}
          {lesson.capturadasEl ? (
            <p className="v3-capturas-nota">
              Capturas del Administrador de anuncios tomadas el {lesson.capturadasEl}. Meta cambia sus pantallas
              seguido: si algo se ve distinto, busca el mismo nombre.
            </p>
          ) : null}
        </section>
      ) : null}

      {lesson?.s.length ? (
        <Acordeon ico="pasos" tono="azul" titulo="Pasos" sub={`${lesson.s.length} pasos para hacerlo`}>
          <ol style={{ margin: 0, padding: 0, listStyle: 'none', display: 'grid', gap: 10 }}>
            {lesson.s.map((step, i) => (
              <li key={i} style={{ display: 'flex', gap: 11, alignItems: 'flex-start' }}>
                <span
                  style={{
                    width: 24,
                    height: 24,
                    flex: 'none',
                    borderRadius: '50%',
                    background: '#ffc642',
                    color: '#111',
                    display: 'grid',
                    placeItems: 'center',
                    fontSize: 12,
                    fontWeight: 800,
                  }}
                >
                  {i + 1}
                </span>
                <span className="mrl-prose" style={{ fontSize: 14, lineHeight: 1.5 }}>
                  {step}
                </span>
              </li>
            ))}
          </ol>
        </Acordeon>
      ) : null}

      {lesson?.e ? (
        <Acordeon ico="error" tono="rosa" titulo="Error común" sub="Lo que más se pasa por alto">
          <p className="mrl-prose" style={{ margin: 0 }}>
            {lesson.e}
          </p>
        </Acordeon>
      ) : null}

      {lesson?.d.length ? (
        <Acordeon ico="check" tono="verde" titulo="Ya quedó cuando…" sub={`${lesson.d.length} cosas para revisar`}>
          <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'grid', gap: 8 }}>
            {lesson.d.map((item, i) => (
              <li key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                <span
                  style={{
                    width: 20,
                    height: 20,
                    flex: 'none',
                    borderRadius: '50%',
                    background: '#fff4d6',
                    display: 'grid',
                    placeItems: 'center',
                  }}
                >
                  <Check size={12} strokeWidth={3} color="#111" />
                </span>
                <span className="mrl-prose" style={{ fontSize: 14, lineHeight: 1.45 }}>
                  {item}
                </span>
              </li>
            ))}
          </ul>
        </Acordeon>
      ) : null}

      {/* Solo 44 de las 90 lecciones traen tabla de ejemplo. Si no la trae, no se pinta. */}
      {lesson?.x ? (
        <section className="v3-ejemplo">
          <h2 className="v3-lec-h2">{lesson.x.t}</h2>
          <div style={{ marginTop: 8 }}>
            {lesson.x.r.map(([k, v], i) => (
              <div
                key={i}
                className="mrl-amount"
                style={{
                  padding: '8px 0',
                  fontSize: 12.5,
                  borderTop: i ? '1px solid color-mix(in srgb, var(--color-text) 8%, transparent)' : 'none',
                  fontWeight: i === lesson.x!.r.length - 1 ? 700 : 400,
                }}
              >
                <span>{k}</span>
                <span>{v}</span>
              </div>
            ))}
          </div>
          <p
            className="mrl-prose"
            style={{ margin: '10px 0 0', fontSize: 12.3, lineHeight: 1.5, color: text(60) }}
          >
            {lesson.x.n}
          </p>
        </section>
      ) : null}

      {conFormatos ? (
        <section className="v3-formatos" ref={refFormatos} data-guiado={guiado && !done ? 'si' : undefined}>
          {guiado && !done ? (
            <p className="v3-tarea-guia" role="status">
              {saludo} toca el negocio que quieres abrir y terminas la lección.
            </p>
          ) : null}
          <h2 className="v3-lec-h2">¿Qué formato vas a abrir?</h2>
          <div className="v3-formatos-grid">
            {FORMATOS.map(([id, label]) => (
              <button
                key={id}
                type="button"
                className="v3-formato"
                disabled={alcance !== 'abierto'}
                onClick={() => elegirFormato(id)}
                aria-pressed={formato === id}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/ruta/fmt-${id}.webp`} alt="" aria-hidden />
                <span>{label}</span>
                {formato === id ? (
                  <i className="v3-formato-ok" aria-hidden>
                    <Check size={14} strokeWidth={4} />
                  </i>
                ) : null}
              </button>
            ))}
          </div>
          <p style={{ margin: '6px 0 0', fontSize: 12, color: text(55) }}>
            Con esto marcamos las lecciones que no aplican a tu formato.
          </p>
        </section>
      ) : null}

      {tool && onOpenNumeros ? (
        <button type="button" className="v3-btn-calc" onClick={() => onOpenNumeros(tool)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/ruta/tool-${tool}.webp`} alt="" aria-hidden />
          <span>Abrir mi calculadora: {TOOL_LABEL[tool]}</span>
        </button>
      ) : null}

      <section className="v3-tarea" ref={refTarea} data-guiado={guiado && !done && !conFormatos ? 'si' : undefined}>
        {guiado && !done && !conFormatos ? (
          <p className="v3-tarea-guia" role="status">
            {saludo} escribe tu respuesta y toca «Guardar y terminar».
          
          </p>
        ) : null}
        <div className="v3-tarea-cab">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/ruta/lec-lapiz.webp" alt="" aria-hidden className="v3-tarea-ico" />
          <i className="v3-sep" aria-hidden />
          <div style={{ flex: 1, minWidth: 0 }}>
            <h2 className="v3-lec-h2">
              Tu tarea de hoy
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/ruta/lec-destellos.webp" alt="" aria-hidden />
            </h2>
            <p className="mrl-prose" style={{ margin: '2px 0 0', fontSize: 14.5, lineHeight: 1.45 }}>
              {next}
            </p>
          </div>
        </div>
        {onRespuesta && !esPropia ? (
          <label style={{ display: 'block', marginTop: 12 }}>
            <span style={{ display: 'block', fontSize: 12, fontWeight: 700, color: text(60), marginBottom: 6 }}>
              {conFormatos ? 'Si quieres, escribe más detalles.' : 'Escribe aquí tu respuesta.'} Se guarda en tu Resumen de mi avance.
            </span>
            <textarea
              value={borrador}
              onChange={(e) => setBorrador(e.target.value)}
              onBlur={guardarYa}
              readOnly={alcance !== 'abierto'}
              rows={3}
              maxLength={2000}
              placeholder="Escribe lo que decidiste o lo que hiciste…"
              style={{
                width: '100%',
                minHeight: 88,
                resize: 'vertical',
                borderRadius: 14,
                border: '1.5px solid #f0d58a',
                background: 'var(--color-surface)',
                color: 'var(--color-text)',
                padding: '10px 12px',
                fontSize: 16,
                lineHeight: 1.45,
                fontFamily: 'var(--font-body)',
              }}
            />
          </label>
        ) : null}
        {alcance === 'abierto' && !done ? (
          <button
            type="button"
            className="v3-btn v3-btn-listo v3-tarea-guardar"
            // Al terminar suena el festejo (logro); el «pop» de botón se lo quitamos para no encimarlos.
            data-sin-sonido=""
            onClick={() => {
              guardarYa();
              onToggle();
            }}
          >
            <Check size={22} strokeWidth={3.6} aria-hidden /> {onRespuesta && !esPropia ? 'Guardar y terminar' : 'Ya la terminé'}
          </button>
        ) : null}
      </section>

      {alcance === 'abierto' && done ? (
        <button
          type="button"
          className="v3-btn v3-btn-ghost"
          onClick={() => {
            guardarYa();
            onToggle();
          }}
        >
          Marcar como pendiente
        </button>
      ) : null}
      {alcance === 'abierto' && !done && onDejarPendiente ? (
        <button
          type="button"
          className="v3-btn v3-btn-ghost v3-btn-pendiente"
          onClick={() => {
            guardarYa();
            onDejarPendiente();
          }}
        >
          Dejar pendiente
        </button>
      ) : null}
      {alcance === 'abierto' ? null : (
        /* Sólo lectura: la lección se lee completa y lo marcado se conserva.
           Lo único que se apaga es el botón. */
        <Candado level={level} motivo="edicion" onOpenPaywall={onOpenPaywall} />
      )}

      {onDelete ? (
        <button
          type="button"
          onClick={onDelete}
          style={{
            border: 'none',
            background: 'transparent',
            color: 'var(--color-accent-800)',
            fontSize: 12.5,
            fontWeight: 700,
            cursor: 'pointer',
            fontFamily: 'var(--font-body)',
          }}
        >
          Eliminar esta tarea
        </button>
      ) : null}
    </div>
  );
}
