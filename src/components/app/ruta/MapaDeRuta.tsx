'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Lock } from 'lucide-react';
import { ETAPAS } from '@/content/route';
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

/** Cada mundo tiene su paisaje: fondo y sus 12 piezas dibujadas en ChatGPT. */
const MUNDOS: Record<string, { fondo: [string, string]; piezas: string }> = {
  define: { fondo: ['#d8eec2', '#c4e3a6'], piezas: 'm1' },
  construye: { fondo: ['#f5e6c6', '#ecd5a6'], piezas: 'm2' },
  abre: { fondo: ['#d9e8f6', '#c3d9ef'], piezas: 'm3' },
};

/** Columnas del zigzag, en % del ancho: el camino serpentea como en Mario World. */
const ZIGZAG = [77, 50, 23, 50];
const Y_MUNDO = 172;
const Y_MODULO = 150;

interface Parada {
  tipo: 'mundo' | 'modulo';
  id: string;
  x: number;
  y: number;
  etapa: string;
}

/** Catmull-Rom a Bézier: el camino pasa exactamente por el centro de cada parada. */
function caminoSuave(pts: Array<[number, number]>): string {
  if (pts.length < 2) return '';
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i += 1) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(2)},${c1[1].toFixed(1)} ${c2[0].toFixed(2)},${c2[1].toFixed(1)} ${p2[0]},${p2[1]}`;
  }
  return d;
}

const pieza = (set: string, n: number) => `/ruta/${set}-${String((((n % 12) + 12) % 12) + 1).padStart(2, '0')}.webp`;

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
    El trazo del mapa: arriba "Tu idea", luego cada mundo grande y sus módulos
    en zigzag, y abajo la apertura. Las x van en % del ancho y las y en px, así
    el mapa se estira a lo ancho sin mover nada del camino.
  */
  const paradas: Parada[] = [];
  let y = 64;
  const inicio: [number, number] = [20, 34];
  ETAPAS.forEach((etapa, ei) => {
    y += ei ? 40 : 30;
    paradas.push({ tipo: 'mundo', id: etapa.id, x: 50, y, etapa: etapa.id });
    y += Y_MUNDO;
    let i = 0;
    etapa.mods.forEach((id) => {
      if (!porId.has(id)) return;
      paradas.push({ tipo: 'modulo', id, x: ZIGZAG[i % ZIGZAG.length], y, etapa: etapa.id });
      i += 1;
      y += Y_MODULO;
    });
  });
  const yFinal = y + 40;
  const alto = yFinal + 150;
  const puntos: Array<[number, number]> = [inicio, ...paradas.map((p): [number, number] => [p.x, p.y]), [50, yFinal]];
  const iActual = paradas.findIndex((p) => p.tipo === 'modulo' && p.id === actual);
  const recorrido = iActual >= 0 ? puntos.slice(0, iActual + 2) : todoHecho ? puntos : [];
  const trazo = caminoSuave(puntos);

  // Bandas de color: cada mundo va desde un poco antes de su nodo hasta el siguiente.
  const mundos = paradas.filter((p) => p.tipo === 'mundo');
  const bandas = mundos.map((m, i) => ({
    etapa: m.etapa,
    top: i ? m.y - 96 : 0,
    bottom: i < mundos.length - 1 ? mundos[i + 1].y - 96 : alto,
  }));

  // Adornos: del lado libre de cada parada, con las piezas de su mundo sin repetir.
  const adornos: Array<{ src: string; left: number; top: number; w: number }> = [];
  const usadas: Record<string, number> = {};
  const siguiente = (etapa: string) => {
    const set = MUNDOS[etapa]?.piezas ?? 'm1';
    usadas[etapa] = (usadas[etapa] ?? 0) + 1;
    return pieza(set, usadas[etapa] * 7);
  };
  paradas.forEach((p) => {
    if (p.tipo === 'mundo') {
      adornos.push({ src: siguiente(p.etapa), left: 3, top: p.y - 46, w: 70 });
      adornos.push({ src: siguiente(p.etapa), left: 78, top: p.y - 6, w: 70 });
    } else if (p.x > 60) adornos.push({ src: siguiente(p.etapa), left: 6, top: p.y - 34, w: 66 });
    else if (p.x < 40) adornos.push({ src: siguiente(p.etapa), left: 76, top: p.y - 34, w: 66 });
    else {
      adornos.push({ src: siguiente(p.etapa), left: 2, top: p.y - 64, w: 52 });
      adornos.push({ src: siguiente(p.etapa), left: 84, top: p.y + 14, w: 52 });
    }
  });

  // Al abrir, el mapa baja solo hasta donde vas (como Candy Crush) si quedó fuera de la vista.
  const aquiRef = useRef<HTMLButtonElement | null>(null);
  useEffect(() => {
    const el = aquiRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (r.bottom > window.innerHeight - 150) el.scrollIntoView({ block: 'center' });
  }, []);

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
      </div>

      <div className="v3-mundo" style={{ height: alto }}>
        {bandas.map((b) => (
          <div
            key={b.etapa}
            aria-hidden
            className="v3-mundo-banda"
            style={{
              top: b.top,
              height: b.bottom - b.top,
              background: `linear-gradient(${MUNDOS[b.etapa]?.fondo[0]}, ${MUNDOS[b.etapa]?.fondo[1]})`,
            }}
          />
        ))}
        {adornos.map((d, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={i} className="v3-deco" src={d.src} alt="" style={{ left: `${d.left}%`, top: d.top, width: d.w }} />
        ))}

        <svg className="v3-camino" viewBox={`0 0 100 ${alto}`} preserveAspectRatio="none" aria-hidden>
          <path d={trazo} className="v3-camino-borde" vectorEffect="non-scaling-stroke" />
          <path d={trazo} className="v3-camino-tierra" vectorEffect="non-scaling-stroke" />
          <path d={trazo} className="v3-camino-linea" vectorEffect="non-scaling-stroke" />
          {recorrido.length > 1 ? (
            <path d={caminoSuave(recorrido)} className="v3-camino-hecho" vectorEffect="non-scaling-stroke" />
          ) : null}
        </svg>

        <div className="v3-parada v3-inicio2" style={{ left: `${inicio[0]}%`, top: inicio[1] }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/ruta/pin.webp" alt="" width={34} height={42} />
          <span className="v3-parada-nom">Tu idea</span>
        </div>

        {paradas.map((p) => {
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
                style={{ left: `${p.x}%`, top: p.y }}
                role="heading"
                aria-level={2}
                aria-label={`Mundo ${etapa.n}: ${nombre}, ${hechas} de ${total} lecciones`}
              >
                <span className="v3-mundo-num">{completo ? <Check size={44} strokeWidth={3.4} /> : etapa.n}</span>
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
              style={{ left: `${p.x}%`, top: p.y }}
              onClick={() => onSelectModule(m.id)}
              aria-label={`${m.name}: ${m.done} de ${m.total} lecciones${e === 'cerrado' ? ', se abre con el pago único' : ''}`}
            >
              <span className="v3-nodo-c">
                {e === 'actual' ? <span className="v3-aqui">¡Aquí vas!</span> : null}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/ruta/mod-${m.id}.webp`} alt="" width={48} height={48} />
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

        <div className="v3-parada v3-meta" style={{ left: '50%', top: yFinal }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={todoHecho ? '/ruta/tienda-abierta.webp' : '/ruta/tienda-cerrada.webp'}
            alt={todoHecho ? 'Tu restaurante abierto' : 'Tu restaurante, todavía cerrado'}
            width={150}
            height={120}
          />
          <span className="v3-mundo-nom">¡Apertura!</span>
        </div>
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
