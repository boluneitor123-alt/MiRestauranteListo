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
/** Alto que ocupan los botones flotantes de arriba (avance y sonido) sobre el mapa. */
const RESERVA_FLOTANTES = 112;
/** Cuánto más alto va la pintura del primer mundo (medido contra la propuesta de ChatGPT). */
const ALTO_PRIMER_MUNDO = 1.6;
/** Distancia mínima, a lo alto, entre dos paradas puestas en vueltas del camino. */
const SEPARACION_MINIMA = 104;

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
  const paradas: Array<{ tipo: 'inicio' | 'modulo' | 'meta'; id: string; etapa: string; x: number; y: number }> = [];
  const recorridoPts: Punto[] = [];
  const todoElCamino: Punto[] = [];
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
    // Lo que ocupa cada parada a lo alto: la tienda pide más que un módulo. El
    // mundo ya no es parada: su cartel va fuera del camino.
    const n = (ei === 0 ? 2 + RESERVA_FLOTANTES / POR_PARADA : 0) + mods.length + (esUltima ? 2.6 : 0) + 0.4;
    // Una sola pintura por mundo: si en el celular no caben sus paradas, se estira un poco a lo alto.
    // El primer mundo va más alto, como en el diseño: las paradas respiran y caben los botones flotantes.
    const altoImg = Math.max(anchoImg * mapa.proporcion * (ei === 0 ? ALTO_PRIMER_MUNDO : 1), n * POR_PARADA);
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
    todoElCamino.push(...pts);
    const acum = acumulado(pts);
    const L = acum[acum.length - 1];
    /*
      Las paradas del mundo se reparten parejo a lo largo del camino. Si una
      cae donde el camino se pega a la orilla, se corre un poco sobre el mismo
      camino hasta un punto donde el botón y su letrero caben completos.
    */
    const orden: Array<{ tipo: 'inicio' | 'modulo' | 'meta'; id: string }> = [
      ...(ei === 0 ? [{ tipo: 'inicio' as const, id: 'inicio' }] : []),
      ...mods.map((id) => ({ tipo: 'modulo' as const, id })),
      ...(esUltima ? [{ tipo: 'meta' as const, id: 'meta' }] : []),
    ];
    const orilla = 62;
    const enPantalla = (d: number) => {
      const [x] = puntoEn(pts, acum, d);
      return x >= orilla && x <= ancho - orilla;
    };
    // Las paradas se reparten a lo alto según lo que ocupa cada una, siguiendo el orden del camino.
    const peso = (t: string) => (t === 'meta' ? 2.6 : t === 'inicio' ? 2 : 1);
    const pesos = orden.map((o) => peso(o.tipo));
    const total = pesos.reduce((a, b) => a + b, 0);
    let k0 = 0;
    let acumPeso = 0;
    /*
      Las vueltas del camino (donde cambia de dirección) son el mejor lugar para
      una parada: ahí se ve el camino llegar y salir, como en el diseño. Si el
      mundo tiene a lo más tantas paradas como vueltas, cada una va en su vuelta
      (y en los cruces entre vueltas si hacen falta más). El último mundo, con la
      tienda al final, sigue el reparto por altura.
    */
    const vueltas: number[] = [];
    for (let k = 1; k < pts.length - 1; k += 1) {
      if ((pts[k][0] - pts[k - 1][0]) * (pts[k + 1][0] - pts[k][0]) < 0) vueltas.push(acum[k]);
    }
    const anclas: number[] = [];
    vueltas.forEach((v, i) => {
      anclas.push(v);
      if (i < vueltas.length - 1) anclas.push((v + vueltas[i + 1]) / 2);
    });
    // Sólo si quedan con aire entre una y otra; si no, se reparten por altura.
    const conAire = (ds: number[]) =>
      ds.every((d, i) => i === 0 || puntoEn(pts, acum, d)[1] - puntoEn(pts, acum, ds[i - 1])[1] >= SEPARACION_MINIMA);
    const elegidas = (lista: number[]) =>
      orden.map((_, i) => lista[Math.round((i * (lista.length - 1)) / Math.max(1, orden.length - 1))]);
    const porVueltas = !esUltima && orden.length <= vueltas.length && conAire(vueltas.slice(0, orden.length));
    const porAnclas = !esUltima && !porVueltas && orden.length <= anclas.length && conAire(elegidas(anclas));
    const fija = (i: number): number | null => {
      if (porVueltas) return vueltas[i];
      if (porAnclas) return elegidas(anclas)[i];
      return null;
    };
    orden.forEach((o, i) => {
      const centroPeso = acumPeso + pesos[i] / 2;
      acumPeso += pesos[i];
      // En el primer mundo, la franja de arriba se deja libre para los botones flotantes.
      const reserva = ei === 0 ? RESERVA_FLOTANTES : 0;
      const meta = y0 - altoImg + reserva + (altoImg - reserva) * (0.02 + 0.96 * (centroPeso / total));
      let k = k0;
      while (k < pts.length - 1 && pts[k][1] < meta) k += 1;
      const base = fija(i) ?? acum[k];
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

  /*
    El cartel de cada mundo («Define 1/13») va fuera del camino, como título
    clavado en el pasto. Se prueba a los lados del número y en diagonal, y se
    queda en el primer lugar donde no pisa el camino, ni otra parada, ni se
    sale de la pantalla. El mundo ya no es una parada del camino: así el
    recorrido de «Tu idea» al primer módulo es más corto.
  */
  const carteles = new Map<string, { x: number; y: number }>();
  {
    // El camino muestreado cada 4 px para revisar choques.
    const muestras: Punto[] = [];
    for (let i = 1; i < todoElCamino.length; i += 1) {
      const [ax, ay] = todoElCamino[i - 1];
      const [bx, by] = todoElCamino[i];
      const pasos = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 4));
      for (let j = 0; j < pasos; j += 1) muestras.push([ax + ((bx - ax) * j) / pasos, ay + ((by - ay) * j) / pasos]);
    }
    // Lo que ya ocupa espacio: cada parada como una caja (centro y medio ancho/alto).
    const ocupado = paradas.map((p) =>
      p.tipo === 'modulo'
        ? { x: p.x, y: p.y + 12, a: Math.max(36, Math.min(56, (porId.get(p.id)?.name.length ?? 12) * 3.4 + 12)), b: 54 }
        : { x: p.x, y: p.y - 20, a: 80, b: 76 },
    );
    // La franja de arriba es de los botones flotantes (avance y sonido): ningún cartel ahí.
    const libres: Array<{ x: number; y: number; a: number; b: number }> = [{ x: ancho / 2, y: RESERVA_FLOTANTES / 2, a: ancho / 2, b: RESERVA_FLOTANTES / 2 }];
    // El camino pintado mide unos 30 px de ancho: su orilla queda a ~15 px de la línea.
    const pisaCamino = (c: { x: number; y: number; a: number; b: number }, holgura = 9) =>
      muestras.some(([x, y]) => Math.abs(x - c.x) < c.a + holgura && Math.abs(y - c.y) < c.b + holgura);
    const pisaParada = (c: { x: number; y: number; a: number; b: number }) =>
      [...ocupado, ...libres].some((o) => Math.abs(o.x - c.x) < o.a + c.a + 4 && Math.abs(o.y - c.y) < o.b + c.b + 4);
    ETAPAS.forEach((etapa) => {
      // El cartel se ancla justo antes del primer módulo de su mundo.
      const primero = paradas.find((p) => p.tipo === 'modulo' && p.etapa === etapa.id);
      if (!primero) return;
      // Medio ancho del cartel: el título va en dos renglones y en el celular angosto es más chico (CSS).
      const a = ancho < 400 ? 68 : 78;
      const b = 58; // medio alto, con las patas
      const cx = primero.x;
      const cy = primero.y - 70;
      // Mejor entre la parada anterior y el primer módulo de su mundo, para que
      // el cartel quede justo donde el mundo empieza.
      const iPrimero = paradas.indexOf(primero);
      const anterior = iPrimero > 0 ? paradas[iPrimero - 1] : null;
      const lugares: Array<[number, number, number]> = [];
      for (let y = cy - 260; y <= cy + 200; y += 10)
        for (let x = a + 6; x <= ancho - a - 6; x += 6)
          lugares.push([x, y, Math.hypot(x - cx, (y - cy) * (y > cy ? 4 : 1.4))]);
      lugares.sort((u, v) => u[2] - v[2]);
      const cajas = lugares.map(([x, y]) => ({ x, y, a, b }));
      const entre = (c: { y: number }, margen = 10) => c.y <= primero.y + margen && (!anterior || c.y >= anterior.y - margen);
      const elegido =
        cajas.find((c) => entre(c) && !pisaCamino(c) && !pisaParada(c)) ??
        cajas.find((c) => entre(c) && !pisaCamino(c, 2) && !pisaParada(c)) ??
        cajas.find((c) => entre(c, 90) && !pisaCamino(c, 2) && !pisaParada(c)) ??
        cajas.find((c) => !pisaCamino(c) && !pisaParada(c)) ??
        cajas.find((c) => !pisaParada(c));
      if (elegido) {
        libres.push(elegido);
        carteles.set(etapa.id, { x: elegido.x, y: elegido.y });
      }
    });
  }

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
      {/* Botones flotantes sobre el mapa: el avance a la izquierda y el sonido a la derecha. */}
      <h1 className="sr-only">Mi ruta del restaurante</h1>
      <div className="v3-flotantes">
        <div className="v3-flota-avance" role="status" aria-label={`${progress.done} de ${progress.total} lecciones hechas`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/inicio/plan.webp" alt="" width={54} height={54} />
          <span>
            <b>
              {progress.done} de {progress.total}
            </b>
            <small>lecciones hechas</small>
          </span>
          <span className="v3-flota-barra">
            <span style={{ width: `${progress.pct}%` }} />
          </span>
        </div>
        <button
          type="button"
          className="v3-flota-sonido"
          aria-pressed={conSonido}
          aria-label={conSonido ? 'Apagar los sonidos' : 'Prender los sonidos'}
          onClick={() => ponerSonido(!conSonido)}
        >
          {conSonido ? <Volume2 size={20} strokeWidth={2.4} aria-hidden /> : <VolumeX size={20} strokeWidth={2.4} aria-hidden />}
          <span>{conSonido ? 'Sonido activo' : 'Sin sonido'}</span>
          <i aria-hidden />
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

        {ETAPAS.map((etapa) => {
          const cartel = carteles.get(etapa.id);
          if (!cartel) return null;
          const mods = etapa.mods.map((id) => porId.get(id)).filter((m): m is NonNullable<typeof m> => !!m);
          const total = mods.reduce((a, m) => a + m.total, 0);
          const hechas = mods.reduce((a, m) => a + m.done, 0);
          const nombre = etapa.titulo;
          const cerrado = mods.every((m) => alcanceDeModulo(level, m.id) === 'cerrado');
          const completo = total > 0 && hechas >= total;
          return (
            <div
              key={etapa.id}
              className="v3-cartel"
              data-estado={cerrado ? 'cerrado' : completo ? 'hecho' : 'abierto'}
              style={{ left: cartel.x, top: cartel.y }}
              role="heading"
              aria-level={2}
              aria-label={`Mundo ${etapa.n}: ${nombre}, ${hechas} de ${total} lecciones`}
            >
              <span className="v3-cartel-tabla" aria-hidden>
                <small>Mundo {etapa.n}</small>
                <b>{nombre}</b>
                <em>
                  {completo ? <Check size={14} strokeWidth={3.4} /> : null}
                  {hechas}/{total}
                </em>
              </span>
            </div>
          );
        })}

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
