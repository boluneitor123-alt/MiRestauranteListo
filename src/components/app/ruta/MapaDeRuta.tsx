'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Lock, Volume2, VolumeX } from 'lucide-react';
import { alCambiarSonido, audioListo, empezarCorriente, pararCorriente, ponerSonido, sonar, sonidoActivo } from '@/lib/sonidos';
import { ETAPAS } from '@/content/route';
import { MAPAS_RUTA } from '@/content/mapaRuta';
import type { ProjectProgress } from '@/domain/progress';
import { alcanceDeModulo, type AccessLevel } from '@/domain/access';
import { Sheet } from '@/components/ui';
import { Icono } from '../Icono';

/** Los formatos de la Lección 1, con su icono de la hoja de interfaz. */
export const FORMATOS_V3: Array<{ id: string; label: string; ico: string }> = [
  { id: 'puesto', label: 'Puesto', ico: 'puesto' },
  { id: 'llevar', label: 'Para llevar', ico: 'llevar' },
  { id: 'mesas', label: 'Con mesas', ico: 'mesas' },
  { id: 'domicilio', label: 'Cocina a domicilio', ico: 'domicilio' },
];

type Estado = 'hecho' | 'actual' | 'cerrado' | 'pendiente';

/** Alto que pide cada parada sobre el camino (nodo + su letrero). */
const POR_PARADA = 116;

type Punto = [number, number];

/** Punto a la distancia `d` sobre la polilínea (en px), interpolado. */
function puntoEn(pts: Punto[], acum: number[], d: number): Punto {
  let i = acum.findIndex((a) => a >= d);
  if (i <= 0) return pts[Math.max(0, i)];
  const t = (d - acum[i - 1]) / Math.max(acum[i] - acum[i - 1], 0.0001);
  return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t];
}

function acumulado(pts: Punto[]): number[] {
  const a = [0];
  for (let i = 1; i < pts.length; i += 1) a.push(a[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return a;
}

/**
 * Mi ruta como mapa (variante 3 · Mapa del Negocio): de "Tu idea" a la
 * apertura, con las tres etapas como paradas y sus módulos como estaciones.
 *
 * Las etapas y sus módulos salen de `ETAPAS`; los conteos, del avance real.
 */
export function MapaDeRuta({
  progress,
  level,
  formato,
  onFormato,
  onSelectModule,
  onContinuar,
}: {
  progress: ProjectProgress;
  level: AccessLevel;
  formato: string;
  onFormato: (formato: string) => void;
  onSelectModule: (id: string) => void;
  onContinuar: () => void;
}) {
  const [eligiendo, setEligiendo] = useState(false);
  const actual = progress.nextTask?.moduleId;
  const porId = new Map(progress.modules.map((m) => [m.id, m]));
  const todoHecho = progress.total > 0 && progress.done >= progress.total;
  const fmt = FORMATOS_V3.find((f) => f.id === formato);

  const estado = (id: string): Estado => {
    const m = porId.get(id);
    if (!m) return 'pendiente';
    if (alcanceDeModulo(level, id) === 'cerrado') return 'cerrado';
    if (m.total > 0 && m.done >= m.total) return 'hecho';
    if (id === actual) return 'actual';
    return 'pendiente';
  };

  /*
    El mapa es la pintura de ChatGPT de cada mundo, una debajo de otra. Si un
    mundo tiene más paradas de las que caben en su pintura, la pintura se
    repite (en espejo, para que no se note) y el camino sigue. Las paradas se
    reparten sobre el centro del camino, que sale de `MAPAS_RUTA`.
  */
  const cajaRef = useRef<HTMLDivElement | null>(null);
  const [ancho, setAncho] = useState(360);
  useEffect(() => {
    const el = cajaRef.current;
    if (!el) return;
    const medir = () => setAncho(el.clientWidth || 360);
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const tramos: Array<{ etapa: string; src: string; top: number; left: number; w: number; alto: number; espejo: boolean }> = [];
  const paradas: Array<{ tipo: 'inicio' | 'mundo' | 'modulo' | 'meta'; id: string; etapa: string; x: number; y: number }> = [];
  const recorridoPts: Punto[] = [];
  /*
    Las pinturas se pidieron con el camino entrando y saliendo recto al centro,
    así empatan. MARGEN deja correrlas a los lados si alguna no coincide
    (hoy en 0). Antes: cada pintura un poco más ancha que la pantalla
    para poder correrla a los lados: así el camino que sale de una pintura
    entra justo donde empieza el de la siguiente, sin escalón.
  */
  const MARGEN = 0;
  const anchoImg = ancho * (1 + 2 * MARGEN);
  let y0 = 0;
  let salida: number | null = null;
  let llegoActual = false;
  ETAPAS.forEach((etapa, ei) => {
    const mapa = MAPAS_RUTA[etapa.id as keyof typeof MAPAS_RUTA] ?? MAPAS_RUTA.define;
    const mods = etapa.mods.filter((id) => porId.has(id));
    const esUltima = ei === ETAPAS.length - 1;
    // Lo que ocupa cada parada a lo alto: el mundo y la tienda piden más que un módulo.
    const n = (ei === 0 ? 2 : 0) + 1.8 + mods.length + (esUltima ? 2.6 : 0) + 0.4;
    // Una sola pintura por mundo: si en el celular no caben sus paradas, se estira un poco a lo alto.
    const altoImg = Math.max(anchoImg * mapa.proporcion, n * POR_PARADA);
    const copias = 1;
    const pts: Punto[] = [];
    for (let c = 0; c < copias; c += 1) {
      // Espejo o no: el que deje la entrada más cerca de la salida anterior.
      const entraNormal = mapa.entra * anchoImg;
      const entraEspejo = (1 - mapa.entra) * anchoImg;
      const objetivo = salida ?? ancho / 2 + MARGEN * ancho;
      const espejo =
        salida === null ? false : Math.abs(entraEspejo - MARGEN * ancho - salida) < Math.abs(entraNormal - MARGEN * ancho - salida);
      const entra = espejo ? entraEspejo : entraNormal;
      const max = MARGEN * ancho;
      const left = salida === null ? -max : Math.max(-2 * max, Math.min(0, objetivo - entra));
      tramos.push({ etapa: etapa.id, src: mapa.src, top: y0, left, w: anchoImg, alto: altoImg, espejo });
      mapa.camino.forEach(([x, y]) => pts.push([left + (espejo ? 1 - x : x) * anchoImg, y0 + y * altoImg]));
      salida = left + (espejo ? 1 - mapa.sale : mapa.sale) * anchoImg;
      y0 += altoImg;
    }
    const acum = acumulado(pts);
    const L = acum[acum.length - 1];
    /*
      Las paradas del mundo se reparten parejo a lo largo del camino. Si una
      cae donde el camino se pega a la orilla, se corre un poco sobre el mismo
      camino hasta un punto donde el botón y su letrero caben completos.
    */
    const orden: Array<{ tipo: 'inicio' | 'mundo' | 'modulo' | 'meta'; id: string }> = [
      ...(ei === 0 ? [{ tipo: 'inicio' as const, id: 'inicio' }] : []),
      { tipo: 'mundo', id: etapa.id },
      ...mods.map((id) => ({ tipo: 'modulo' as const, id })),
      ...(esUltima ? [{ tipo: 'meta' as const, id: 'meta' }] : []),
    ];
    const orilla = 62;
    const enPantalla = (d: number) => {
      const [x] = puntoEn(pts, acum, d);
      return x >= orilla && x <= ancho - orilla;
    };
    // Las paradas se reparten a lo alto según lo que ocupa cada una, siguiendo el orden del camino.
    const peso = (t: string) => (t === 'mundo' ? 1.8 : t === 'meta' ? 2.6 : t === 'inicio' ? 2 : 1);
    const pesos = orden.map((o) => peso(o.tipo));
    const total = pesos.reduce((a, b) => a + b, 0);
    let k0 = 0;
    let acumPeso = 0;
    orden.forEach((o, i) => {
      const centroPeso = acumPeso + pesos[i] / 2;
      acumPeso += pesos[i];
      const meta = y0 - altoImg + altoImg * (0.02 + 0.96 * (centroPeso / total));
      let k = k0;
      while (k < pts.length - 1 && pts[k][1] < meta) k += 1;
      const base = acum[k];
      let d = base;
      for (let j = 1; j <= 40 && !enPantalla(d); j += 1) {
        const paso = j * 0.006 * L;
        if (enPantalla(base + paso)) d = base + paso;
        else if (enPantalla(base - paso) && base - paso > acum[k0]) d = base - paso;
      }
      k0 = Math.max(k0, acum.findIndex((a) => a >= d));
      const [x, y] = puntoEn(pts, acum, d);
      paradas.push({ tipo: o.tipo, id: o.id, etapa: etapa.id, x, y });
      if (o.tipo === 'modulo' && !llegoActual && o.id === actual) {
        recorridoPts.push(...pts.filter((_, k) => acum[k] <= d), [x, y]);
        llegoActual = true;
      }
    });
    if (!llegoActual) recorridoPts.push(...pts);
  });
  const alto = y0;
  const recorrido = actual || todoHecho ? recorridoPts : [];

  // Al abrir, el mapa baja solo hasta donde vas (como Candy Crush) si quedó fuera de la vista.
  const aquiRef = useRef<HTMLButtonElement | null>(null);
  const bajo = useRef(false);
  useEffect(() => {
    const el = aquiRef.current;
    if (!el || bajo.current || ancho === 360) return;
    bajo.current = true;
    const r = el.getBoundingClientRect();
    if (r.bottom > window.innerHeight - 150) el.scrollIntoView({ block: 'center' });
  }, [ancho]);

  /*
    Sonido. El murmullo de las flechas suena mientras el mapa está en pantalla
    y la pestaña a la vista; el botón flotante hace una burbuja en sus primeras
    subidas y luego se calla para no cansar.
  */
  const [conSonido, setConSonido] = useState(true);
  useEffect(() => {
    setConSonido(sonidoActivo());
    return alCambiarSonido(setConSonido);
  }, []);
  const hayFlechas = recorrido.length > 1;
  const periodo = Math.max(4, (acumulado(recorrido).at(-1) ?? 0) / 45);
  useEffect(() => {
    if (!conSonido || !hayFlechas) return;
    const arrancar = () => {
      if (document.visibilityState === 'visible') empezarCorriente(periodo);
    };
    const visibilidad = () => (document.visibilityState === 'visible' ? arrancar() : pararCorriente());
    if (audioListo()) arrancar();
    document.addEventListener('pointerdown', arrancar, { once: true });
    document.addEventListener('visibilitychange', visibilidad);
    let subidas = 0;
    const burbujas = window.setInterval(() => {
      if (!audioListo() || document.visibilityState !== 'visible') return;
      sonar.burbuja();
      if (++subidas >= 4) window.clearInterval(burbujas);
    }, 3200);
    return () => {
      document.removeEventListener('pointerdown', arrancar);
      document.removeEventListener('visibilitychange', visibilidad);
      window.clearInterval(burbujas);
      pararCorriente();
    };
  }, [conSonido, hayFlechas, periodo]);

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 14 }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, justifyContent: 'space-between' }}>
        <h1 className="v3-h1" style={{ flex: 1, minWidth: 0 }}>
          Mi ruta del restaurante
        </h1>
        <button type="button" className="v3-chip v3-chip-y" onClick={() => setEligiendo(true)} aria-label="Cambiar el formato de tu restaurante">
          <Icono n={fmt?.ico ?? 'puesto'} size={18} />
          {fmt ? fmt.label : 'Tu formato'}
        </button>
      </div>
      <p className="v3-bajada" style={{ marginTop: -6 }}>
        Sigue el mapa, completa las lecciones y llega a la apertura de tu restaurante.
      </p>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <span className="v3-chip">
          <Icono n="cursos" size={17} />
          {progress.total} lecciones
        </span>
        <span className="v3-chip">
          <Icono n="pasos" size={17} />
          {progress.modules.filter((m) => !m.course).length} módulos
        </span>
        <span className="v3-chip">
          <Icono n="check" size={17} />
          {progress.done} hechas
        </span>
        <button
          type="button"
          className="v3-chip v3-chip-sonido"
          aria-pressed={conSonido}
          aria-label={conSonido ? 'Apagar los sonidos' : 'Prender los sonidos'}
          onClick={() => ponerSonido(!conSonido)}
        >
          {conSonido ? <Volume2 size={17} strokeWidth={2.4} aria-hidden /> : <VolumeX size={17} strokeWidth={2.4} aria-hidden />}
          {conSonido ? 'Sonido' : 'Sin sonido'}
        </button>
      </div>

      <div className="v3-mundo" ref={cajaRef} style={{ height: alto }}>
        {tramos.map((t, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={i}
            className="v3-mundo-pintura"
            src={t.src}
            alt=""
            style={{ top: t.top, left: t.left, width: t.w, height: t.alto, transform: t.espejo ? 'scaleX(-1)' : undefined }}
          />
        ))}

        {recorrido.length > 1 ? (
          <svg className="v3-camino" viewBox={`0 0 ${ancho} ${alto}`} aria-hidden>
            <polyline points={recorrido.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')} className="v3-camino-hecho" />
            {/* Flechas que fluyen por el tramo recorrido, hacia donde vas. */}
            {(() => {
              const d = `M${recorrido.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' L')}`;
              const largo = acumulado(recorrido).at(-1) ?? 0;
              const cuantas = Math.max(2, Math.min(14, Math.round(largo / 110)));
              const dur = Math.max(4, largo / 45);
              return Array.from({ length: cuantas }, (_, i) => (
                <g key={i} className="v3-flecha">
                  <path d="M-7,-8 L5,0 L-7,8" />
                  <animateMotion dur={`${dur.toFixed(1)}s`} begin={`${(-(dur * i) / cuantas).toFixed(2)}s`} repeatCount="indefinite" rotate="auto" path={d} />
                </g>
              ));
            })()}
          </svg>
        ) : null}

        {paradas.map((p) => {
          if (p.tipo === 'inicio') {
            return (
              <div key="inicio" className="v3-parada v3-mundo-nodo v3-inicio-mundo" style={{ left: p.x, top: p.y }} role="heading" aria-level={2}>
                <span className="v3-mundo-num v3-inicio-num">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/ruta/pin.webp" alt="" width={58} height={72} />
                </span>
                <span className="v3-mundo-nom">
                  Tu idea<small>inicio</small>
                </span>
              </div>
            );
          }
          if (p.tipo === 'meta') {
            return (
              <div key="meta" className="v3-parada v3-meta" style={{ left: p.x, top: p.y }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={todoHecho ? '/ruta/tienda-abierta.webp' : '/ruta/tienda-cerrada.webp'}
                  alt={todoHecho ? 'Tu restaurante abierto' : 'Tu restaurante, todavía cerrado'}
                  width={140}
                  height={112}
                />
                <span className="v3-mundo-nom">¡Apertura!</span>
              </div>
            );
          }
          if (p.tipo === 'mundo') {
            const etapa = ETAPAS.find((e) => e.id === p.etapa)!;
            const mods = etapa.mods.map((id) => porId.get(id)).filter((m): m is NonNullable<typeof m> => !!m);
            const total = mods.reduce((a, m) => a + m.total, 0);
            const hechas = mods.reduce((a, m) => a + m.done, 0);
            const nombre = etapa.name.charAt(0) + etapa.name.slice(1).toLowerCase();
            const cerrado = mods.every((m) => alcanceDeModulo(level, m.id) === 'cerrado');
            const completo = total > 0 && hechas >= total;
            return (
              <div
                key={p.id}
                className="v3-parada v3-mundo-nodo"
                data-estado={cerrado ? 'cerrado' : completo ? 'hecho' : 'abierto'}
                style={{ left: p.x, top: p.y }}
                role="heading"
                aria-level={2}
                aria-label={`Mundo ${etapa.n}: ${nombre}, ${hechas} de ${total} lecciones`}
              >
                <span className="v3-mundo-num">{completo ? <Check size={40} strokeWidth={3.4} /> : etapa.n}</span>
                <span className="v3-mundo-nom">
                  {nombre}
                  <small>
                    {hechas}/{total}
                  </small>
                </span>
              </div>
            );
          }
          const m = porId.get(p.id)!;
          const e = estado(m.id);
          return (
            <button
              key={p.id}
              ref={e === 'actual' ? aquiRef : undefined}
              type="button"
              className="v3-parada v3-nodo"
              data-estado={e}
              style={{ left: p.x, top: p.y }}
              onClick={() => onSelectModule(m.id)}
              aria-label={`${m.name}: ${m.done} de ${m.total} lecciones${e === 'cerrado' ? ', se abre con el pago único' : ''}`}
            >
              <span className="v3-nodo-c">
                {e === 'actual' ? <span className="v3-aqui">¡Aquí vas!</span> : null}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/ruta/mod-${m.id}.webp`} alt="" width={46} height={46} />
                {e === 'hecho' ? (
                  <span className="v3-mod-badge" data-tipo="hecho">
                    <Check size={14} strokeWidth={3.4} />
                  </span>
                ) : e === 'cerrado' ? (
                  <span className="v3-mod-badge">
                    <Lock size={12} strokeWidth={2.8} />
                  </span>
                ) : null}
              </span>
              <span className="v3-parada-nom">
                {m.name}
                <small>
                  {m.done}/{m.total}
                </small>
              </span>
            </button>
          );
        })}
      </div>

      <button type="button" className="v3-btn v3-btn-flota" onClick={onContinuar} disabled={!progress.nextTask}>
        {progress.nextTask ? 'Continuar ruta' : 'Ruta completa'}
        <ArrowRight size={19} strokeWidth={2.6} aria-hidden />
      </button>

      {eligiendo ? (
        <Sheet title="¿Qué restaurante vas a abrir?" onClose={() => setEligiendo(false)}>
          <p style={{ margin: '0 0 12px', fontSize: 14, lineHeight: 1.45 }}>
            Las lecciones que no aplican a tu formato se marcan y no cuentan para tu avance.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10 }}>
            {FORMATOS_V3.map((f) => (
              <button
                key={f.id}
                type="button"
                className="v3-chip"
                aria-pressed={formato === f.id}
                onClick={() => {
                  onFormato(f.id);
                  setEligiendo(false);
                }}
                style={{
                  minHeight: 64,
                  justifyContent: 'flex-start',
                  whiteSpace: 'normal',
                  textAlign: 'left',
                  borderRadius: 16,
                  ...(formato === f.id ? { background: 'var(--v3-y-soft)', borderColor: 'var(--v3-ink)' } : {}),
                }}
              >
                <Icono n={f.ico} size={22} />
                {f.label}
              </button>
            ))}
          </div>
        </Sheet>
      ) : null}
    </div>
  );
}
