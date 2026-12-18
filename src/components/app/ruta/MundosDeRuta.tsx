'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import { Check, Clock, Lock, Star } from 'lucide-react';
import { ETAPAS } from '@/content/route';
import type { ModuleProgress, ProjectProgress, RouteTask } from '@/domain/progress';
import { alcanceDeModulo, type AccessLevel } from '@/domain/access';
import { NOMBRES_CORTOS } from '@/content/nombresCortos';

/**
 * Mi ruta en tres mundos, al estilo de Duolingo, sin scroll.
 *
 * Cada mundo (una etapa de `ETAPAS`) cabe completo en una pantalla y se cambia
 * de página, no se baja: con las pestañas de arriba o deslizando el dedo.
 * Dentro, cada módulo es una zona —la primera, la base del mundo, resaltada—
 * y sus lecciones son botones redondos en fila. Como en Duolingo, el nivel que
 * sigue brilla y se toca para empezar: no hace falta otro botón.
 *
 * Si en la pantalla no cabe la portada del mundo junto con todas sus zonas, la
 * portada se esconde: las zonas mandan.
 *
 * Nada se teclea: mundos, zonas, niveles y avance salen de `ETAPAS` y del
 * progreso real.
 */

/** Cara y sombra de cada zona, en el orden en que aparecen en el mundo. */
const BANDAS: Array<[string, string]> = [
  ['#F5A623', '#C97F0A'],
  ['#3FA9E6', '#2681B6'],
  ['#EF6F86', '#C24A61'],
  ['#43B98C', '#2B8E68'],
  ['#8E6FE0', '#6A4DB8'],
  ['#F08A3C', '#C2631C'],
];

type EstadoNivel = 'hecho' | 'actual' | 'pausa' | 'pendiente' | 'na';

export function MundosDeRuta({
  progress,
  level,
  done,
  pendientes,
  onOpenLesson,
}: {
  progress: ProjectProgress;
  level: AccessLevel;
  /** Lecciones hechas, por clave. */
  done: Readonly<Record<string, boolean>>;
  /** Lecciones que dejó pendientes a propósito: van en naranja. */
  pendientes: readonly string[];
  onOpenLesson: (moduleId: string, key: string) => void;
}) {
  const porId = new Map(progress.modules.map((m) => [m.id, m]));
  const mundos = ETAPAS.map((e) => ({
    ...e,
    modulos: e.mods.map((id) => porId.get(id)).filter((m): m is ModuleProgress => !!m),
  }));

  // Abre en el mundo donde va la persona; con todo hecho, en el último.
  const dondeVa = progress.nextTask
    ? Math.max(0, mundos.findIndex((m) => m.modulos.some((x) => x.id === progress.nextTask?.moduleId)))
    : mundos.length - 1;
  const [mi, setMi] = useState(dondeVa);
  const [sentido, setSentido] = useState<'izq' | 'der'>('der');
  const toque = useRef<{ x: number; y: number } | null>(null);
  const caja = useRef<HTMLDivElement | null>(null);
  const [sinPortada, setSinPortada] = useState(false);

  // ¿Cabe todo sobre la barra de abajo? Si no, fuera la portada (antes de pintar).
  useLayoutEffect(() => {
    const medir = () => {
      const el = caja.current;
      if (!el) return;
      const nav = document.querySelector('.mrl-nav');
      const limite = (nav ? nav.getBoundingClientRect().top : window.innerHeight) - 8;
      const portada = el.querySelector('.mu-portada') as HTMLElement | null;
      const titulo = el.querySelector('.mu-titulo') as HTMLElement | null;
      const visible = !!portada && !portada.hidden;
      // Lo que mediría la página con la portada puesta.
      const altoPortada = Math.min(150, Math.max(70, window.innerHeight * 0.13)) + 6;
      const conPortada = visible
        ? el.getBoundingClientRect().bottom
        : el.getBoundingClientRect().bottom + altoPortada - (titulo ? titulo.offsetHeight + 6 : 0);
      setSinPortada(conPortada > limite);
    };
    medir();
    window.addEventListener('resize', medir);
    return () => window.removeEventListener('resize', medir);
  }, [mi]);

  const irA = (i: number) => {
    if (i < 0 || i >= mundos.length || i === mi) return;
    setSentido(i > mi ? 'der' : 'izq');
    setMi(i);
  };

  const mundo = mundos[mi];
  if (!mundo) return null;

  const total = mundo.modulos.reduce((a, m) => a + (m.skipped ? 0 : m.total), 0);
  const hechos = mundo.modulos.reduce((a, m) => a + (m.skipped ? 0 : m.done), 0);
  const enPausa = new Set(pendientes);
  // La estrella va en la primera lección sin hacer que no se dejó pendiente a propósito.
  const siguiente =
    progress.modules
      .filter((m) => !m.course && !m.skipped)
      .flatMap((m) => m.tasks)
      .find((t) => !t.fueraDeFormato && !done[t.key] && !enPausa.has(t.key))?.key ?? progress.nextTask?.key;

  const estadoDe = (t: RouteTask): EstadoNivel => {
    if (t.fueraDeFormato) return 'na';
    if (done[t.key]) return 'hecho';
    if (enPausa.has(t.key)) return 'pausa';
    if (t.key === siguiente) return 'actual';
    return 'pendiente';
  };

  return (
    <div
      className="mu"
      ref={caja}
      onTouchStart={(e) => {
        toque.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }}
      onTouchEnd={(e) => {
        const t = toque.current;
        toque.current = null;
        if (!t) return;
        const dx = e.changedTouches[0].clientX - t.x;
        const dy = e.changedTouches[0].clientY - t.y;
        // Deslizar a los lados cambia de mundo; un toque o un gesto vertical, no.
        if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) irA(mi + (dx < 0 ? 1 : -1));
      }}
    >
      <h1 className="sr-only">Mi ruta del restaurante</h1>

      <nav className="mu-tabs" aria-label="Mundos">
        {mundos.map((m, i) => (
          <button key={m.id} type="button" className="mu-tab" aria-current={i === mi ? 'page' : undefined} onClick={() => irA(i)}>
            <b>Mundo {m.n}</b>
            <span>{m.titulo.split(' ')[0]}</span>
          </button>
        ))}
      </nav>

      <div className="mu-pagina" key={mundo.id} data-sentido={sentido}>
        <section className="mu-portada" hidden={sinPortada}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/ruta/mundo-${mundo.id}.webp`} alt="" className="mu-portada-img" />
          <div className="mu-portada-txt">
            <h2>{mundo.titulo}</h2>
            <span className="mu-barra" aria-hidden>
              <span style={{ width: `${total ? Math.round((hechos / total) * 100) : 0}%` }} />
            </span>
            <small role="status">
              {hechos} de {total} niveles
            </small>
          </div>
        </section>

        {sinPortada ? (
          <div className="mu-titulo">
            <h2>{mundo.titulo}</h2>
            <small role="status">
              {hechos} de {total}
            </small>
          </div>
        ) : null}

        <div className="mu-zonas">
          {mundo.modulos.map((mod, zi) => {
            const [cara, sombra] = BANDAS[zi % BANDAS.length];
            const cerrado = alcanceDeModulo(level, mod.id) === 'cerrado';
            return (
              <section
                key={mod.id}
                className="mu-zona"
                data-base={zi === 0 ? 'si' : undefined}
                data-omitido={mod.skipped ? 'si' : undefined}
                style={{ ['--cara' as string]: cara, ['--sombra' as string]: sombra }}
              >
                <div className="mu-zona-nom">
                  <span>
                    {zi === 0 ? <small>Base · </small> : null}
                    {mod.name}
                  </span>
                  <b>{mod.skipped ? 'omitido' : `${mod.done}/${mod.total}`}</b>
                </div>
                <div className="mu-fila">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/ruta/mod-${mod.id}.webp`} alt="" aria-hidden className="mu-zona-ico" />
                <div className="mu-niveles" data-nombres={mod.tasks.some((t) => !mod.skipped && ['hecho', 'actual', 'pausa'].includes(estadoDe(t))) ? 'si' : undefined}>
                  {mod.tasks.map((t, ti) => {
                    const e = mod.skipped ? 'na' : estadoDe(t);
                    const abierto = e === 'hecho' || e === 'actual' || e === 'pausa';
                    return (
                      <span key={t.key} className="mu-nivel" data-estado={e}>
                        {/* El nombre sólo se ve en las lecciones ya desbloqueadas. */}
                        {abierto ? <span className="mu-nivel-nom" aria-hidden>{NOMBRES_CORTOS[t.title] ?? t.title}</span> : null}
                      <button
                        type="button"
                        className="mu-nodo"
                        data-estado={e}
                        data-alto={ti % 2 ? 'si' : undefined}
                        title={t.title}
                        onClick={() => onOpenLesson(mod.id, t.key)}
                        aria-label={`${t.title}${e === 'hecho' ? ', hecha' : e === 'actual' ? ', la que sigue' : e === 'pausa' ? ', pendiente' : ''}${cerrado ? ', se abre con el pago único' : ''}`}
                      >
                        {e === 'hecho' ? (
                          <Check size={20} strokeWidth={3.6} aria-hidden />
                        ) : e === 'pausa' ? (
                          <Clock size={19} strokeWidth={3} aria-hidden />
                        ) : e === 'actual' ? (
                          <Star size={20} fill="currentColor" strokeWidth={0} aria-hidden />
                        ) : (
                          <Lock size={15} strokeWidth={3} aria-hidden />
                        )}
                      </button>
                      </span>
                    );
                  })}
                </div>
                </div>
              </section>
            );
          })}
        </div>
      </div>

    </div>
  );
}
