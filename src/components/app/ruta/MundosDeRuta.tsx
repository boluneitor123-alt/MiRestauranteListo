'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import { ArrowRight, BarChart3, Check, ChevronDown, Clock, Lock, Map as MapIcon, Star } from 'lucide-react';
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

type EstadoNivel = 'hecho' | 'actual' | 'pausa' | 'pendiente' | 'cerrada' | 'na';

/**
 * Mi ruta por etapas, en abanico, sin scroll.
 *
 * Arriba las tres etapas de `ETAPAS`. Dentro, cada fase (módulo) es una
 * tarjeta: la que está abierta se despliega y muestra sus lecciones en
 * círculos; las demás quedan plegadas, con su ícono y su contador, para ver
 * todo el camino y pasar de fase en fase. Abrir una cierra la otra.
 *
 * Nunca hay scroll: si no cabe, primero se va la portada y luego la fase
 * abierta se compacta en una sola fila.
 */
export function MundosDeRuta({
  progress,
  level,
  done,
  pendientes,
  onOpenLesson,
  onResumen,
  onRecorrido,
  enfocar,
}: {
  progress: ProjectProgress;
  level: AccessLevel;
  /** Lecciones hechas, por clave. */
  done: Readonly<Record<string, boolean>>;
  /** Lecciones que dejó pendientes a propósito: van en naranja. */
  pendientes: readonly string[];
  onOpenLesson: (moduleId: string, key: string) => void;
  onResumen: () => void;
  onRecorrido: () => void;
  /** Durante el recorrido: módulo que debe quedar abierto (la etapa se elige sola). */
  enfocar?: string;
}) {
  const porId = new Map(progress.modules.map((m) => [m.id, m]));
  const mundos = ETAPAS.map((e) => ({
    ...e,
    modulos: e.mods.map((id) => porId.get(id)).filter((m): m is ModuleProgress => !!m),
  }));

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

  // Abre en la etapa donde va la persona; con todo hecho, en la última.
  const moduloSiguiente = progress.modules.find((m) => m.tasks.some((t) => t.key === siguiente))?.id;
  const dondeVa = moduloSiguiente
    ? Math.max(0, mundos.findIndex((m) => m.modulos.some((x) => x.id === moduloSiguiente)))
    : mundos.length - 1;
  const faseInicial = (i: number): string | undefined => {
    const mods = mundos[i]?.modulos ?? [];
    return (
      mods.find((m) => m.id === moduloSiguiente)?.id ??
      mods.find((m) => !m.skipped && m.done < m.total)?.id ??
      mods[0]?.id
    );
  };
  const [mi, setMi] = useState(dondeVa);
  const [abierta, setAbierta] = useState<string | undefined>(() => faseInicial(dondeVa));
  const [sentido, setSentido] = useState<'izq' | 'der'>('der');
  const toque = useRef<{ x: number; y: number } | null>(null);
  const caja = useRef<HTMLDivElement | null>(null);
  // 0: todo; 1: sin portada; 2: la fase abierta en una fila; 3: las plegadas de dos en dos.
  const [apretado, setApretado] = useState(0);

  // Se vuelve a medir desde cero al cambiar de etapa o de fase, al cambiar el
  // tamaño de la pantalla y cuando ya cargó todo (la barra de abajo y las imágenes).
  const [medida, setMedida] = useState(0);
  useLayoutEffect(() => {
    setApretado(0);
  }, [mi, abierta, medida]);

  // ¿Cabe sobre la barra de abajo? Si no, se aprieta un paso más (antes de pintar).
  useLayoutEffect(() => {
    const el = caja.current;
    if (!el) return;
    const nav = document.querySelector('.mrl-nav');
    const limite = (nav ? nav.getBoundingClientRect().top : window.innerHeight) - 6;
    if (el.getBoundingClientRect().bottom > limite && apretado < 3) setApretado(apretado + 1);
  });

  useLayoutEffect(() => {
    const otra = () => setMedida((n) => n + 1);
    window.addEventListener('resize', otra);
    window.addEventListener('load', otra);
    const tiempos = [250, 900].map((ms) => window.setTimeout(otra, ms));
    return () => {
      window.removeEventListener('resize', otra);
      window.removeEventListener('load', otra);
      tiempos.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  // El recorrido pide un módulo: se abre su etapa y su abanico.
  useLayoutEffect(() => {
    if (!enfocar) return;
    const i = mundos.findIndex((m) => m.modulos.some((x) => x.id === enfocar));
    if (i < 0) return;
    setMi(i);
    setAbierta(enfocar);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enfocar]);

  const irA = (i: number) => {
    if (i < 0 || i >= mundos.length || i === mi) return;
    setSentido(i > mi ? 'der' : 'izq');
    setMi(i);
    setAbierta(faseInicial(i));
  };

  const mundo = mundos[mi];
  if (!mundo) return null;

  const total = mundo.modulos.reduce((a, m) => a + (m.skipped ? 0 : m.total), 0);
  const hechos = mundo.modulos.reduce((a, m) => a + (m.skipped ? 0 : m.done), 0);
  const sinPortada = apretado >= 1;

  return (
    <div
      className="mu"
      ref={caja}
      data-apretado={apretado}
      onTouchStart={(e) => {
        toque.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }}
      onTouchEnd={(e) => {
        const t = toque.current;
        toque.current = null;
        if (!t) return;
        const dx = e.changedTouches[0].clientX - t.x;
        const dy = e.changedTouches[0].clientY - t.y;
        // Deslizar a los lados cambia de etapa; un toque o un gesto vertical, no.
        if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) irA(mi + (dx < 0 ? 1 : -1));
      }}
    >
      <h1 className="sr-only">Mi ruta del restaurante</h1>

      <nav className="mu-tabs" aria-label="Etapas">
        {mundos.map((m, i) => (
          <button key={m.id} type="button" className="mu-tab" aria-current={i === mi ? 'page' : undefined} onClick={() => irA(i)}>
            <b>Etapa {m.n}</b>
            <span>{m.titulo.split(' ')[0]}</span>
          </button>
        ))}
      </nav>

      <div className="mu-pagina" key={mundo.id} data-sentido={sentido}>
        {sinPortada ? (
          <div className="mu-titulo">
            <h2>{mundo.titulo}</h2>
            <small role="status">
              {hechos} de {total} lecciones
            </small>
          </div>
        ) : (
          <section className="mu-portada">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/ruta/mundo-${mundo.id}.webp`} alt="" className="mu-portada-img" />
            <div className="mu-portada-txt">
              <h2>{mundo.titulo}</h2>
              <span className="mu-barra" aria-hidden>
                <span style={{ width: `${total ? Math.round((hechos / total) * 100) : 0}%` }} />
              </span>
              <small role="status">
                {hechos} de {total} lecciones
              </small>
            </div>
          </section>
        )}

        <div className="mu-zonas">
          {mundo.modulos.map((mod, zi) => {
            const [cara, sombra] = BANDAS[zi % BANDAS.length];
            const cerrado = alcanceDeModulo(level, mod.id) === 'cerrado';
            const abiertaEsta = mod.id === abierta;
            const completo = !mod.skipped && mod.total > 0 && mod.done >= mod.total;
            const sigue = abiertaEsta ? mod.tasks.find((t) => t.key === siguiente) : undefined;
            return (
              <section
                key={mod.id}
                className="mu-zona"
                data-abierta={abiertaEsta ? 'si' : undefined}
                data-completo={completo ? 'si' : undefined}
                data-omitido={mod.skipped ? 'si' : undefined}
                style={{ ['--cara' as string]: cara, ['--sombra' as string]: sombra }}
              >
                <button
                  type="button"
                  className="mu-zona-cab"
                  aria-expanded={abiertaEsta}
                  onClick={() => setAbierta(abiertaEsta ? undefined : mod.id)}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/ruta/mod-${mod.id}.webp`} alt="" aria-hidden className="mu-zona-ico" />
                  <span className="mu-zona-nom">{mod.name}</span>
                  <b className="mu-zona-cuenta">{mod.skipped ? 'omitido' : `${mod.done}/${mod.total}`}</b>
                  {completo ? (
                    <span className="mu-zona-ok" aria-hidden>
                      <Check size={14} strokeWidth={4} />
                    </span>
                  ) : null}
                  <ChevronDown size={20} strokeWidth={2.8} className="mu-zona-flecha" aria-hidden />
                </button>
                {abiertaEsta ? (
                  <div className="mu-abanico">
                    <div className="mu-niveles" data-filas={mod.tasks.filter((t) => !t.fueraDeFormato).length > 3 ? 'dos' : 'una'}>
                      {mod.tasks.filter((t) => !t.fueraDeFormato).map((t, ti) => {
                        // Lo que no aplica a su formato no se enseña: no cuenta y no lo va a hacer.
                        const base = mod.skipped ? 'na' : estadoDe(t);
                        // Candado sólo donde de verdad no abre (prueba o licencia vencida); con el pago único no hay ninguno.
                        const e: EstadoNivel = cerrado && base !== 'hecho' ? 'cerrada' : base;
                        // El nombre se ve en todas las lecciones que sí puede abrir.
                        const visible = e !== 'cerrada' && e !== 'na';
                        return (
                          <span
                            key={t.key}
                            className="mu-nivel"
                            data-estado={e}
                            style={{ animationDelay: `${ti * 45}ms` }}
                          >
                            {/* El nombre sólo se ve en las lecciones ya desbloqueadas. */}
                            <span className="mu-nivel-nom" aria-hidden>
                              {visible ? NOMBRES_CORTOS[t.title] ?? t.title : ''}
                            </span>
                            <button
                              type="button"
                              className="mu-nodo"
                              data-estado={e}
                              data-key={t.key}
                              title={t.title}
                              onClick={() => onOpenLesson(mod.id, t.key)}
                              aria-label={`${t.title}${e === 'hecho' ? ', hecha' : e === 'actual' ? ', la que sigue' : e === 'pausa' ? ', pendiente' : ''}${cerrado ? ', se abre con el pago único' : ''}`}
                            >
                              {e === 'hecho' ? (
                                <Check size={22} strokeWidth={3.6} aria-hidden />
                              ) : e === 'pausa' ? (
                                <Clock size={21} strokeWidth={3} aria-hidden />
                              ) : e === 'actual' ? (
                                <Star size={22} fill="currentColor" strokeWidth={0} aria-hidden />
                              ) : e === 'cerrada' ? (
                                <Lock size={16} strokeWidth={3} aria-hidden />
                              ) : (
                                <b className="mu-nodo-n" aria-hidden>{ti + 1}</b>
                              )}
                            </button>
                            {e === 'actual' ? <span className="mu-aqui">Vas aquí</span> : null}
                          </span>
                        );
                      })}
                    </div>
                    {sigue ? (
                      <button type="button" className="mu-seguir" onClick={() => onOpenLesson(mod.id, sigue.key)}>
                        Continuar con {NOMBRES_CORTOS[sigue.title] ?? sigue.title}
                        <ArrowRight size={18} strokeWidth={3} aria-hidden />
                      </button>
                    ) : null}
                  </div>
                ) : null}
              </section>
            );
          })}
        </div>
      </div>

      <div className="mu-pie">
        <button type="button" className="v3-link mu-resumen" onClick={onResumen}>
          <BarChart3 size={17} strokeWidth={2.4} aria-hidden />
          Mi avance
        </button>
        <button type="button" className="v3-link" onClick={onRecorrido}>
          <MapIcon size={17} strokeWidth={2.4} aria-hidden />
          Recorrido de la app
        </button>
      </div>
    </div>
  );
}
