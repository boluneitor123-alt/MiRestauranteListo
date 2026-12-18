'use client';

import { IMAGENES_LECCIONES } from '@/content/imagenesLecciones';
import { useEffect, useRef, useState } from 'react';
import { desbloquearAudio, sonar } from '@/lib/sonidos';
import { ArrowLeft, Bike, Check, ChevronDown, ChevronRight, ClipboardList, Lock, Megaphone, Star } from 'lucide-react';
import { ETAPAS, ROUTE_MODULES, SKIP_REASONS } from '@/content/route';
import {
  projectProgress,
  progressWithoutModule,
  type ModuleProgress,
  type ProjectProgress,
  type RouteTask,
} from '@/domain/progress';
import {
  alcanceDeModulo,
  CANDADO_TEXTO,
  sePuedeEditarModulo,
  type Alcance,
  type AccessLevel,
} from '@/domain/access';
import { Candado } from '@/components/app/Candado';
import type { ProjectState } from '@/domain/projectState';
import { Button, Card, Field, H, Muted, ProgressBar, RADIUS, Row, text } from '@/components/ui';
import { Lesson } from '../ruta/Lesson';
import { precargarLeccion } from '../ruta/useLeccion';
import { MundosDeRuta } from '../ruta/MundosDeRuta';
import { ListaModulos } from '../ruta/ListaModulos';
import { ResumenDeAvance } from '../ruta/ResumenDeAvance';
import { moduleIcon } from '../ruta/moduleIcons';
import { Chrome } from '../inicio/Chrome';
import { Escena, ColinasPie } from '../ruta/Escena';
import { Certificacion } from '../ruta/Certificacion';
import type { Certificado } from '@/domain/projectState';

type SkipFlow = { moduleId: string; step: 'motivo' | 'confirmar'; reason: string } | null;

/** El icono de tres trazos del módulo. */
function IconoModulo({ id }: { id: string }) {
  const [d1, d2, d3] = moduleIcon(id);
  return (
    <svg width={23} height={23} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={d1} />
      <path d={d2} />
      <path d={d3} />
    </svg>
  );
}

/** Mi Ruta: 14 módulos, 90 lecciones. */
export function Ruta({
  state,
  level,
  moduleId,
  openTaskKey,
  formOpen,
  onSelectModule,
  onOpenProject,
  onOpenProfile,
  onOpenAlerts,
  hasAlerts,
  onToggleTask,
  onAnswer,
  onSkipModule,
  onRestoreModule,
  onAddTask,
  onDeleteTask,
  onOpenTask,
  onOpenPaywall,
  onOpenOverview,
  onOpenTool,
  onOpenNumeros,
  onFormato,
  onCertificar,
  onRecorrido,
  onDejarPendiente,
}: {
  state: ProjectState;
  level: AccessLevel;
  /** Módulo abierto, o null cuando se ven las etapas o la lista completa. */
  moduleId: string | null;
  openTaskKey: string | null;
  formOpen: boolean;
  onSelectModule: (id: string | null) => void;
  /** Abre los datos del proyecto desde el rótulo del encabezado. */
  onOpenProject: () => void;
  onOpenProfile: () => void;
  onOpenAlerts: () => void;
  /** Hay una alerta que merece el punto naranja de la campana. */
  hasAlerts: boolean;
  onToggleTask: (key: string) => void;
  /** Guarda lo que escribió en "Tu tarea de hoy". */
  onAnswer: (key: string, texto: string) => void;
  onSkipModule: (id: string, reason: string) => void;
  onRestoreModule: (id: string) => void;
  onAddTask: (moduleId: string, title: string, hint: string) => void;
  onDeleteTask: (id: string) => void;
  onOpenTask: (key: string | null) => void;
  onOpenPaywall: () => void;
  onOpenOverview: () => void;
  /** Abre la herramienta que acompaña a un curso. */
  onOpenTool: (tool: 'delivery' | 'anuncios') => void;
  /** Abre una calculadora de Números desde su lección. */
  onOpenNumeros: (view: 'presupuesto' | 'fijos' | 'equilibrio') => void;
  /** Guarda el formato elegido en la Lección 1. */
  onFormato: (formato: string) => void;
  /** Guarda una certificación aprobada. */
  onCertificar: (cursoId: string, cert: Certificado) => void;
  /** Vuelve a mostrar el recorrido guiado. */
  onRecorrido: () => void;
  /** Deja una lección de la ruta pendiente a propósito. */
  onDejarPendiente: (key: string) => void;
}) {
  const [skipFlow, setSkipFlow] = useState<SkipFlow>(null);
  const [showForm, setShowForm] = useState(formOpen);
  const [title, setTitle] = useState('');
  const [hint, setHint] = useState('');
  // Vista de lista completa; con moduleId en null la alterna con las etapas.
  const [lista, setLista] = useState(false);
  const [stageOpen, setStageOpen] = useState<string | null>(null);
  const [resumen, setResumen] = useState(false);

  /*
    Sonidos de Mi ruta: un «pop» al tocar cualquier botón de la ruta y una
    hoja que se voltea al abrir una lección. Se escucha en todo lo que vive
    dentro de `[data-sonidos]`.
  */
  useEffect(() => {
    const alTocar = (e: PointerEvent) => {
      const el = e.target as Element | null;
      if (!el?.closest('[data-sonidos]')) return;
      desbloquearAudio();
      const boton = el.closest('button, a, [role="button"], [role="switch"], summary');
      if (boton && !boton.hasAttribute('disabled')) sonar.toque();
    };
    document.addEventListener('pointerdown', alTocar);
    return () => document.removeEventListener('pointerdown', alTocar);
  }, []);
  /** Marcar una lección: si pasa de pendiente a hecha, suena el festejo. */
  const marcar = (key: string) => {
    if (!state.done[key]) sonar.logro();
    onToggleTask(key);
  };
  const leccionAntes = useRef<string | null>(openTaskKey);
  useEffect(() => {
    if (openTaskKey && openTaskKey !== leccionAntes.current && !openTaskKey.startsWith('cert:')) sonar.hoja();
    leccionAntes.current = openTaskKey;
  }, [openTaskKey]);

  const progress = projectProgress({
    modules: ROUTE_MODULES,
    done: state.done,
    skipped: state.skipped, formato: state.settings.formato,
    extraTasks: state.extraTasks,
  });
  const elegido = progress.modules.find((m) => m.id === moduleId);
  /*
    Los mundos son el temario: una lección de la ruta se abre directo desde su
    círculo y al salir se vuelve a los mundos. La página del módulo sólo queda
    para las certificaciones.
  */
  const current =
    elegido && (elegido.course || elegido.tasks.some((t) => t.key === openTaskKey)) ? elegido : undefined;

  const abrirModulo = (id: string) => {
    onSelectModule(id);
    onOpenTask(null);
    setLista(false);
  };

  // ── Etapas y lista completa: las dos vistas sin módulo abierto ──────────
  if (!current) {
    return (
      <div className="mrl-measure" data-sonidos style={{ padding: lista ? '18px 20px' : '8px 12px 12px' }}>
        <Chrome
          initial={(state.profile.name || 'T').trim().slice(0, 1).toUpperCase()}
          hasAlerts={hasAlerts}
          onOpenAlerts={onOpenAlerts}
          onOpenProfile={onOpenProfile}
        />
        <div style={{ height: lista ? 18 : 6 }} />
        {resumen ? (
          <ResumenDeAvance progress={progress} state={state} level={level} onOpenPaywall={onOpenPaywall} onClose={() => setResumen(false)} />
        ) : null}
        {lista ? (
          <ListaModulos
            progress={progress}
            level={level}
            done={state.done}
            onSelect={abrirModulo}
            onBack={() => setLista(false)}
          />
        ) : (
          <>
            <MundosDeRuta
              progress={progress}
              level={level}
              done={state.done}
              pendientes={state.settings.pendientes}
              onOpenLesson={(moduleId, key) => {
                onSelectModule(moduleId);
                onOpenTask(key);
                setLista(false);
              }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 4, marginTop: 6 }}>
              <button type="button" className="v3-link mu-resumen" onClick={() => setResumen(true)}>
                Resumen de mi avance
              </button>
              <button type="button" className="v3-link" onClick={onRecorrido}>
                Ver recorrido de la app
              </button>

            </div>
          </>
        )}
      </div>
    );
  }

  // ── Un módulo abierto: sus lecciones ───────────────────────────────────
  // ── El examen de la certificación: casos prácticos ─────────────────────
  if (current.course && openTaskKey === `cert:${current.id}`) {
    return (
      <div className="mrl-measure v3-pantalla" data-sonidos style={{ padding: '0 20px 22px', display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 12 }}>
        <Escena tipo="leccion" moduloId={current.id} atras={current.name} onAtras={() => onOpenTask(null)} />
        <Certificacion
          cursoId={current.id}
          curso={current.name}
          nombre={state.profile.name}
          certificado={state.certificados[current.id]}
          onCertificar={(cert) => onCertificar(current.id, cert)}
          onSalir={() => onOpenTask(null)}
        />
      </div>
    );
  }

  // ── Una lección abierta: su propia pantalla, como en el rediseño ────────
  const iLeccion = current.tasks.findIndex((t) => t.key === openTaskKey);
  const leccion = iLeccion >= 0 ? current.tasks[iLeccion] : null;
  if (leccion) {
    const alcance = alcanceDeModulo(level, current.id);
    return (
      <div className="mrl-measure v3-pantalla v3-hoja" data-sonidos key={leccion.key} style={{ padding: '0 20px 22px', display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 12 }}>
        <Escena
          tipo="leccion"
          moduloId={current.id}
          atras={current.course ? current.name : 'Mi ruta'}
          onAtras={() => {
            onOpenTask(null);
            if (!current.course) onSelectModule(null);
          }}
        />
        <Lesson
          key={leccion.key}
          pantalla
          moduleName={current.name}
          title={leccion.title}
          why={leccion.why}
          next={leccion.next}
          index={iLeccion}
          total={current.tasks.length}
          level={level}
          alcance={alcance}
          moduleId={current.id}
          esPropia={!!leccion.customId}
          done={!!state.done[leccion.key]}
          respuesta={state.respuestas[leccion.key] ?? ''}
          onRespuesta={(texto) => onAnswer(leccion.key, texto)}
          tool={leccion.tool}
          formato={state.settings.formato}
          onFormato={onFormato}
          onOpenNumeros={onOpenNumeros}
          onToggle={() => marcar(leccion.key)}
          onDejarPendiente={
            current.course
              ? undefined
              : () => {
                  onDejarPendiente(leccion.key);
                  onOpenTask(null);
                  onSelectModule(null);
                }
          }
          onOpenPaywall={onOpenPaywall}
          onDelete={leccion.customId ? () => { onDeleteTask(leccion.customId as string); onOpenTask(null); } : undefined}
        />
      </div>
    );
  }

  // La lección que sigue en este módulo: la fila que se resalta con el play.
  const siguienteAqui = current.tasks.find((t) => !t.fueraDeFormato && !state.done[t.key])?.key;

  return (
    <div className="mrl-measure v3-pantalla" data-sonidos style={{ padding: '0 20px', display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 12 }}>
      <Escena
        tipo="modulo"
        moduloId={current.id}
        atras={current.course ? 'Certificaciones' : 'Mi ruta'}
        onAtras={() => {
          onSelectModule(null);
          onOpenTask(null);
        }}
      />

      <ModuleCard
        module={current}
        onSkip={() => setSkipFlow({ moduleId: current.id, step: 'motivo', reason: SKIP_REASONS[0] })}
        onRestore={() => onRestoreModule(current.id)}
      />

      {/* Aviso de muestra: distinto para un módulo de ruta que para un curso. */}
      <AvisoDelModulo level={level} module={current} onOpenPaywall={onOpenPaywall} />

      {/*
        Dos cursos traen su herramienta. Se ofrece aquí, junto a las lecciones
        que la explican, no sólo enterrada en Más.
      */}
      <ModuleTool moduleId={current.id} onOpen={onOpenTool} />

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 10 }}>
        {current.tasks.map((task, index) => {
          const alcance = alcanceDeModulo(level, current.id);
          return (
            <TaskCard
              key={task.key}
              task={task}
              index={index}
              total={current.tasks.length}
              level={level}
              alcance={alcance}
              moduleId={current.id}
              done={!!state.done[task.key]}
              respuesta={state.respuestas[task.key] ?? ''}
              formato={state.settings.formato}
              onFormato={onFormato}
              onOpenNumeros={onOpenNumeros}
              onRespuesta={(texto) => onAnswer(task.key, texto)}
              actual={task.key === siguienteAqui}
              onOpen={() => onOpenTask(task.key)}
              onToggle={() => marcar(task.key)}
              onOpenPaywall={onOpenPaywall}
              onDelete={task.customId ? () => onDeleteTask(task.customId as string) : undefined}
            />
          );
        })}
      </div>

      {current.course ? (
        <TarjetaCertificacion
          module={current}
          abierta={alcanceDeModulo(level, current.id) !== 'cerrado'}
          certificado={!!state.certificados[current.id]}
          pendientes={current.tasks.filter((t) => !t.fueraDeFormato && !state.done[t.key]).length}
          onAbrir={() => onOpenTask(`cert:${current.id}`)}
          onOpenPaywall={onOpenPaywall}
        />
      ) : null}

      {showForm ? (
        <Card style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 12 }}>
          <H size={16}>Agregar tarea a {current.name}</H>
          <Field label="Qué tienes que hacer" value={title} onChange={setTitle} placeholder="Ej. Cotizar el letrero" />
          <Field label="Pista corta (opcional)" value={hint} onChange={setHint} placeholder="Con dos proveedores" />
          <Row gap={10}>
            <Button variant="secondary" onClick={() => setShowForm(false)}>
              Cancelar
            </Button>
            <Button
              disabled={!title.trim()}
              onClick={() => {
                onAddTask(current.id, title.trim(), hint.trim());
                setTitle('');
                setHint('');
                setShowForm(false);
              }}
            >
              Agregar
            </Button>
          </Row>
        </Card>
      ) : (
        <button type="button" className="v3-agregar" onClick={() => setShowForm(true)}>
          <span aria-hidden>+</span>
          Agregar tarea a este módulo
        </button>
      )}

      <ColinasPie />

      {skipFlow ? (
        <SkipDialog
          flow={skipFlow}
          state={state}
          onChange={setSkipFlow}
          onConfirm={() => {
            onSkipModule(skipFlow.moduleId, skipFlow.reason);
            setSkipFlow(null);
          }}
          onCancel={() => setSkipFlow(null)}
        />
      ) : null}
    </div>
  );
}

/** Tarjeta del módulo activo: icono, nombre, descripción, avance y el botón de omitir. */
function ModuleCard({
  module,
  onSkip,
  onRestore,
}: {
  module: ModuleProgress;
  onSkip: () => void;
  onRestore: () => void;
}) {
  return (
    <section className="v3-modcard">
      {module.course ? (
        <Row gap={7} style={{ marginBottom: 8 }}>
          <Star size={13} fill="currentColor" strokeWidth={2.6} color="#b7860b" />
          <span style={{ fontSize: 10.5, letterSpacing: '.09em', textTransform: 'uppercase', fontWeight: 800, color: '#8a6508' }}>
            Certificación para Restauranteros
          </span>
        </Row>
      ) : null}
      <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
        <span className="v3-modcard-ico" aria-hidden>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`/ruta/${module.course ? 'curso' : 'mod'}-${module.id}.webp`}
            alt=""
          />
        </span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <h1 className="v3-modcard-h">{module.name}</h1>
          <p className="v3-modcard-p">{module.desc}</p>
        </div>
      </div>
      <div className="v3-modcard-av">
        <span className="v3-progreso" aria-hidden>
          <span style={{ width: `${module.skipped ? 0 : module.pct}%` }} />
        </span>
        <b>{module.skipped ? 'omitido' : `${module.pct}%`}</b>
      </div>

      {module.skipped ? (
        <div style={{ marginTop: 12 }}>
          <Muted size={12.5}>Motivo: {module.reason}</Muted>
          <div style={{ marginTop: 10 }}>
            <Button variant="secondary" onClick={onRestore}>
              Reactivar este módulo
            </Button>
          </div>
        </div>
      ) : (
        <button type="button" className="v3-modcard-omitir" onClick={onSkip}>
          No usaré este módulo
        </button>
      )}
    </section>
  );
}

/**
 * La certificación al pie de las lecciones: se presenta al terminar todas.
 * Los números salen del avance real del módulo.
 */
function TarjetaCertificacion({
  module,
  abierta,
  certificado,
  pendientes,
  onAbrir,
  onOpenPaywall,
}: {
  module: ModuleProgress;
  abierta: boolean;
  certificado: boolean;
  pendientes: number;
  onAbrir: () => void;
  onOpenPaywall: () => void;
}) {
  const lista = abierta && pendientes === 0;
  return (
    <section className="v3-certcard" data-estado={certificado ? 'hecho' : lista ? 'lista' : 'pendiente'}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/ruta/lec-destellos.webp" alt="" aria-hidden className="v3-certcard-dest" />
      <span className="v3-lec-chip">{certificado ? 'Certificado' : 'Tu certificación'}</span>
      <h2>{certificado ? 'Ya estás certificado' : 'Certifícate en este tema'}</h2>
      <p>
        {certificado
          ? 'Puedes ver, guardar o imprimir tu certificado cuando quieras.'
          : !abierta
            ? 'Esta certificación se abre con el pago único.'
            : pendientes > 0
              ? `Termina ${pendientes === 1 ? 'la lección que te falta' : `las ${pendientes} lecciones que te faltan`} y presenta tus casos prácticos: decisiones de la vida real de un restaurante.`
              : 'Ya terminaste las lecciones. Presenta tus casos prácticos: decisiones de la vida real de un restaurante.'}
      </p>
      {!abierta ? (
        <button type="button" className="v3-btn" onClick={onOpenPaywall}>
          Ver cómo desbloquear
        </button>
      ) : certificado ? (
        <button type="button" className="v3-btn" onClick={onAbrir}>
          Ver mi certificado
        </button>
      ) : (
        <button type="button" className="v3-btn" onClick={onAbrir} disabled={!lista}>
          Presentar certificación
        </button>
      )}
      <small style={{ display: 'block', marginTop: 8, color: '#6d6c66', fontSize: 12 }}>
        {module.total} lecciones · casos prácticos al final · constancia de MiRestauranteListo
      </small>
    </section>
  );
}

/** Los dos cursos que tienen herramienta, y cómo se anuncia cada una. */
const MODULE_TOOLS: Record<string, { tool: 'delivery' | 'anuncios'; title: string; body: string; cta: string }> = {
  delivery: {
    tool: 'delivery',
    title: 'Saca tus números de delivery',
    body: 'Con lo que aprendes en este curso, la calculadora te dice cuánto te queda por pedido después de la comisión y a cuánto deberías vender en la app.',
    cta: 'Abrir la calculadora de delivery',
  },
  ventas: {
    tool: 'anuncios',
    title: 'Revisa tu anuncio con números',
    body: 'Cuando ya tengas un anuncio corriendo, captura aquí los cinco datos del Administrador de Meta y te digo si deja dinero y qué cambiar primero.',
    cta: 'Abrir el analizador de anuncios',
  },
};

/** La herramienta que acompaña al curso, ofrecida junto a sus lecciones. */
function ModuleTool({
  moduleId,
  onOpen,
}: {
  moduleId: string;
  onOpen: (tool: 'delivery' | 'anuncios') => void;
}) {
  const entry = MODULE_TOOLS[moduleId];
  if (!entry) return null;

  return (
    <Card style={{ background: 'var(--color-neutral-200)' }}>
      <Row gap={11} align="flex-start">
        <span
          style={{
            width: 38,
            height: 38,
            flex: 'none',
            borderRadius: 13,
            display: 'grid',
            placeItems: 'center',
            background: 'var(--color-accent)',
            color: 'var(--color-bg)',
          }}
        >
          {entry.tool === 'delivery' ? (
            <Bike size={19} strokeWidth={2.6} />
          ) : (
            <Megaphone size={19} strokeWidth={2.6} />
          )}
        </span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 14.5, fontWeight: 800 }}>{entry.title}</div>
          <p className="mrl-prose" style={{ margin: '4px 0 0', fontSize: 12.6, lineHeight: 1.5, color: text(70) }}>
            {entry.body}
          </p>
        </div>
      </Row>
      <div style={{ marginTop: 12 }}>
        <Button variant="secondary" onClick={() => onOpen(entry.tool)}>
          {entry.cta}
        </Button>
      </div>
    </Card>
  );
}

/**
 * El letrero del módulo, al pie de la lista de tareas.
 *
 * Antes decía «la lección 1 está abierta»: esa regla se quitó. Ahora dice qué
 * pasa con este módulo en este nivel, y nada más — la lista de arriba ya
 * enseña los títulos y el resumen de cada tarea, que es lo que deja entender
 * el alcance de lo que se compra.
 */
function AvisoDelModulo({
  level,
  module,
  onOpenPaywall,
}: {
  level: AccessLevel;
  module: ModuleProgress;
  onOpenPaywall: () => void;
}) {
  const alcance = alcanceDeModulo(level, module.id);
  if (alcance === 'abierto') return null;

  const detalle =
    alcance === 'cerrado'
      ? module.course
        ? `Las ${module.total} lecciones de este curso se abren con el pago único.`
        : `Las ${module.total} lecciones de este módulo se abren con el pago único.`
      : 'Lo que capturaste sigue aquí y se puede leer completo. Para volver a editarlo, desbloquea.';

  return (
    <Candado
      level={level}
      motivo={alcance === 'cerrado' ? 'contenido' : 'edicion'}
      detalle={detalle}
      onOpenPaywall={onOpenPaywall}
    />
  );
}

function TaskCard({
  task,
  alcance,
  moduleId,
  done,
  actual,
  onOpen,
  onToggle,
}: {
  task: RouteTask;
  index: number;
  total: number;
  level: AccessLevel;
  alcance: Alcance;
  moduleId: string;
  done: boolean;
  respuesta: string;
  onRespuesta: (texto: string) => void;
  formato: string;
  onFormato: (formato: string) => void;
  onOpenNumeros: (view: 'presupuesto' | 'fijos' | 'equilibrio') => void;
  /** La lección que sigue en el módulo: se resalta con el play. */
  actual: boolean;
  onOpen: () => void;
  onToggle: () => void;
  onOpenPaywall: () => void;
  onDelete?: () => void;
}) {
  /* Cerrada marca el candado en la fila, pero la fila sigue abriendo: dentro
     está el resumen y el letrero. Lo que no aparece es la lección. */
  const locked = alcance === 'cerrado';

  return (
    <div className="v3-fila" data-actual={actual ? 'si' : undefined} data-hecha={done ? 'si' : undefined}>
      {actual && !done ? (
        <button type="button" className="v3-fila-play" onClick={onOpen} aria-label={`Abrir la lección: ${task.title}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/ruta/lec-play.webp" alt="" />
        </button>
      ) : (
        <button
          type="button"
          onClick={onToggle}
          aria-label={done ? 'Marcar como pendiente' : 'Marcar como completada'}
          className="v3-fila-check"
          data-hecha={done ? 'si' : undefined}
        >
          {done ? <Check size={16} color="#fff" strokeWidth={3} /> : null}
        </button>
      )}

      <button
        type="button"
        onClick={onOpen}
        /*
          Se pide la lección en cuanto el dedo toca, antes de que cambie la
          pantalla. Para cuando la lección se muestra, la respuesta casi
          siempre ya llegó y el esqueleto no alcanza a verse.
        */
        onPointerDown={() => {
          if (alcance !== 'cerrado' && !task.customId) precargarLeccion(moduleId, task.title);
        }}
        className="v3-fila-txt"
      >
        <span className="v3-fila-t">
          {task.title}
          {locked ? <Lock size={13} strokeWidth={2.8} color={text(45)} style={{ marginLeft: 6, verticalAlign: '-1px' }} /> : null}
        </span>
        <span className="v3-fila-h">{task.hint}</span>
        {task.fueraDeFormato ? <span className="v3-fila-na">No aplica a tu formato · no cuenta para tu avance</span> : null}
      </button>

      {!task.customId && IMAGENES_LECCIONES.has(task.key) ? (
        /* El dibujo de la lección: se ve antes de abrirla y dice de qué trata. */
        <button type="button" className="v3-fila-dibujo" onClick={onOpen} tabIndex={-1} aria-hidden>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/lecciones/${task.key}.webp`} alt="" width={56} height={56} loading="lazy" />
        </button>
      ) : (
        <ChevronDown size={20} strokeWidth={2.6} className="v3-fila-flecha" aria-hidden />
      )}
    </div>
  );
}

/** Flujo de omisión en 3 pasos, obligatorio en ese orden (README § 1.6). */
function SkipDialog({
  flow,
  state,
  onChange,
  onConfirm,
  onCancel,
}: {
  flow: NonNullable<SkipFlow>;
  state: ProjectState;
  onChange: (flow: SkipFlow) => void;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const module = ROUTE_MODULES.find((m) => m.id === flow.moduleId);
  const simulated = progressWithoutModule(
    { modules: ROUTE_MODULES, done: state.done, skipped: state.skipped, extraTasks: state.extraTasks },
    flow.moduleId,
  );

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 55,
        background: 'rgba(0,0,0,.35)',
        display: 'flex',
        alignItems: 'flex-end',
      }}
      onClick={onCancel}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          background: flow.step === 'confirmar' ? 'var(--color-accent-100)' : 'var(--color-surface)',
          borderRadius: `${RADIUS.sheet}px ${RADIUS.sheet}px 0 0`,
          padding: '22px 20px 28px',
          animation: 'mrlUp .22s ease both',
          maxHeight: '86%',
          overflowY: 'auto',
        }}
      >
        {flow.step === 'motivo' ? (
          <>
            <H size={19}>¿Por qué no usarás {module?.name}?</H>
            <Muted size={13} style={{ marginTop: 6 }}>
              Nos sirve para no volver a recomendártelo.
            </Muted>
            <div style={{ marginTop: 14, display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 8 }}>
              {SKIP_REASONS.map((reason) => (
                <button
                  key={reason}
                  type="button"
                  onClick={() => onChange({ ...flow, reason })}
                  style={{
                    textAlign: 'left',
                    padding: '13px 16px',
                    borderRadius: RADIUS.pill,
                    border: `1.5px solid ${flow.reason === reason ? 'var(--color-accent)' : 'var(--color-divider)'}`,
                    background: flow.reason === reason ? 'var(--color-accent-100)' : 'transparent',
                    color: 'var(--color-text)',
                    fontSize: 14,
                    fontWeight: flow.reason === reason ? 700 : 500,
                    cursor: 'pointer',
                    fontFamily: 'var(--font-body)',
                  }}
                >
                  {reason}
                </button>
              ))}
            </div>
            <Row gap={10} style={{ marginTop: 16 }}>
              <Button variant="secondary" height={46} onClick={onCancel}>
                Cancelar
              </Button>
              <Button height={46} onClick={() => onChange({ ...flow, step: 'confirmar' })}>
                Continuar
              </Button>
            </Row>
          </>
        ) : (
          <>
            <H size={19}>¿Seguro que quieres quitar este módulo?</H>
            <Muted size={13.5} style={{ marginTop: 8, color: 'var(--color-accent-900)' }}>
              Sacaremos sus {simulated.removedTasks} tareas de tu avance. Motivo: {flow.reason}. Tu avance quedaría en{' '}
              {simulated.pct}%.
            </Muted>
            <Row gap={10} style={{ marginTop: 18 }}>
              <Button variant="secondary" height={46} onClick={onCancel}>
                No
              </Button>
              <Button height={46} onClick={onConfirm}>
                Sí, quitarlo
              </Button>
            </Row>
          </>
        )}
      </div>
    </div>
  );
}

/**
 * «43 tareas · 10 módulos · 3 etapas», calculado.
 *
 * Los mini cursos no entran: no son requisitos para abrir y tienen su propia
 * cuenta en Aprende. Y ninguno de los tres números se teclea — la app ya dijo
 * «14 módulos y 90 tareas» cuando la ruta eran 10 y 43, y nadie lo notó hasta
 * que un cliente lo leyó.
 */
function resumenDeLaRuta(progress: ProjectProgress): string {
  const deLaRuta = progress.modules.filter((m) => !m.course);
  const tareas = deLaRuta.reduce((a, m) => a + m.total, 0);
  return `${tareas} tareas · ${deLaRuta.length} módulos · ${ETAPAS.length} etapas`;
}
