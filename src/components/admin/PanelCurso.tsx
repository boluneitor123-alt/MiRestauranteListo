'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, Clock, MessageCircle, Users } from 'lucide-react';
import { SEGUNDOS_DE_VISITA_REAL } from '@/domain/visitaReal';
import type { Embudo, FilaActivacion, FilaActividad, Resumen } from '@/server/admin/embudoCurso';
import type { ConversacionMonitor, VentasWhatsapp } from '@/server/admin/ventasWhatsapp';
import { Camino, Dias, Embudo as Barras, PageHeader, Section, Stat } from './mesa';

/**
 * Las pestañas del panel del curso que se arman con la bitácora real, con el
 * mismo acomodo que sus equivalentes del Club: Ventas por WhatsApp, Activación,
 * Embudo de la página y Bitácora.
 */

type Llamar = (path: string, init?: RequestInit) => Promise<Record<string, unknown>>;
type Encabezado = { llamar: Llamar; titulo: string; subtitulo: string };

const fecha = (iso: string | null) =>
  iso ? new Date(iso).toLocaleString('es-MX', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'America/Mexico_City' }) : '—';
const fechaCorta = (iso: string) => new Date(iso).toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: '2-digit', timeZone: 'America/Mexico_City' });
const hace = (iso: string | null) => {
  if (!iso) return 'nunca';
  const min = Math.round((Date.now() - new Date(iso).getTime()) / 60_000);
  if (min < 1) return 'ahorita';
  if (min < 60) return `hace ${min} min`;
  const h = Math.round(min / 60);
  if (h < 24) return `hace ${h} h`;
  const d = Math.round(h / 24);
  return d === 1 ? 'ayer' : `hace ${d} días`;
};
const wa = (tel: string) => `https://wa.me/${tel.replace(/\D/g, '')}`;

/** Se recarga sola cada `cada` ms mientras la pestaña está a la vista. */
function useVivo(cargar: () => Promise<void>, cada: number) {
  useEffect(() => {
    void cargar();
    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible') void cargar();
    }, cada);
    return () => window.clearInterval(id);
  }, [cargar, cada]);
}

const Cargando = () => <p className="muted" style={{ margin: 0, fontSize: 14 }}>Cargando…</p>;

/* ── Monitor del WhatsApp (solo lectura) ─────────────────────────────── */
const hora = (iso: string) => new Date(iso).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Mexico_City' });

function MonitorWhatsapp({ llamar }: { llamar: Llamar }) {
  const [horas, setHoras] = useState(48);
  const [convs, setConvs] = useState<ConversacionMonitor[] | null>(null);
  const [conectado, setConectado] = useState(true);
  const [abierta, setAbierta] = useState('');
  const [actualizado, setActualizado] = useState('');
  const fin = useRef<HTMLDivElement>(null);
  const cargar = useCallback(async () => {
    const r = await llamar(`/api/admin/curso?vista=monitor&horas=${horas}`).catch(() => null);
    if (r?.ok) {
      const m = r.monitor as { conectado: boolean; conversaciones: ConversacionMonitor[] };
      setConectado(m.conectado);
      setConvs(m.conversaciones);
      setActualizado(new Date().toISOString());
    }
  }, [llamar, horas]);
  useVivo(cargar, 8_000);

  const llave = (c: ConversacionMonitor) => `${c.vendedor}:${c.phone}`;
  const actual = convs?.find((c) => llave(c) === abierta) ?? null;
  const nMsgs = actual?.mensajes.length ?? 0;
  useEffect(() => {
    fin.current?.scrollIntoView({ block: 'nearest' });
  }, [abierta, nMsgs]);

  return (
    <Section
      title="Monitor del WhatsApp"
      subtitle={`Solo lectura: aquí no se manda nada. Pláticas de los vendedores del curso y del Club, en vivo cada 8 segundos${actualizado ? ` · ${hora(actualizado)}` : ''}.`}
    >
      <div className="pills" style={{ marginBottom: 12 }}>
        {[
          [24, 'Últimas 24 h'],
          [48, '48 h'],
          [168, '7 días'],
        ].map(([h, label]) => (
          <button key={h} type="button" className={`pill ${horas === h ? 'pill-on' : ''}`} onClick={() => setHoras(h as number)}>
            {label}
          </button>
        ))}
      </div>
      {!conectado ? <div className="alerta">No se pudo leer el WhatsApp del Club. Revisa CURSO_ENLACE_SECRETO en los dos proyectos.</div> : null}
      {!convs ? <Cargando /> : null}
      {convs && !convs.length ? <p className="muted" style={{ margin: 0, fontSize: 14 }}>Nadie ha escrito en este periodo.</p> : null}
      {convs?.length ? (
        <div className="mon">
          <ul className="mon-lista" data-abierta={actual ? 'si' : undefined}>
            {convs.map((c) => {
              const u = c.mensajes.at(-1);
              return (
                <li key={llave(c)}>
                  <button type="button" className={`mon-item ${llave(c) === abierta ? 'mon-on' : ''}`} onClick={() => setAbierta(llave(c))}>
                    <span className="mon-fila">
                      <b className="trunc">{c.who || c.phone}</b>
                      <span className="muted" style={{ fontSize: 12, flex: 'none' }}>{hace(c.ultimo)}</span>
                    </span>
                    <span className="mon-fila">
                      <span className="trunc muted" style={{ fontSize: 13 }}>
                        {u?.role === 'out' ? 'Bot: ' : ''}
                        {u?.text}
                      </span>
                      <span className={`tag tag-soft mon-tag-${c.vendedor}`}>{c.vendedor === 'curso' ? 'Curso' : 'Club'}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="mon-chat" data-abierta={actual ? 'si' : undefined}>
            {actual ? (
              <>
                <div className="mon-cab">
                  <button type="button" className="btn btn-ghost mon-volver" onClick={() => setAbierta('')}>
                    ← Pláticas
                  </button>
                  <div style={{ minWidth: 0 }}>
                    <b className="trunc" style={{ display: 'block' }}>{actual.who || 'Sin nombre'}</b>
                    <span className="muted" style={{ fontSize: 12.5 }}>
                      {actual.phone} · vendedor del {actual.vendedor === 'curso' ? 'curso' : 'Club'}
                    </span>
                  </div>
                </div>
                <div className="wa-chat mon-msgs">
                  {actual.mensajes.map((m, i) => (
                    <div key={i} className={m.role === 'in' ? 'wa-in' : m.role === 'sistema' ? 'wa-sis' : 'wa-out'}>
                      {m.text}
                      <span className="mon-hora">{hora(m.at)}</span>
                    </div>
                  ))}
                  <div ref={fin} />
                </div>
              </>
            ) : (
              <p className="muted mon-vacio">Elige una plática para verla aquí.</p>
            )}
          </div>
        </div>
      ) : null}
    </Section>
  );
}

/* ── Ventas por WhatsApp (src/app/admin/ventas del Club) ─────────────── */
export function VentasWhatsappCurso({ llamar, titulo, subtitulo }: Encabezado) {
  const [dias, setDias] = useState(7);
  const [datos, setDatos] = useState<VentasWhatsapp | null>(null);
  const [error, setError] = useState('');
  const cargar = useCallback(async () => {
    try {
      const r = await llamar(`/api/admin/curso?vista=whatsapp&dias=${dias}`);
      if (r.ok) {
        setDatos(r.ventas as VentasWhatsapp);
        setError('');
      } else setError('No se pudieron leer las pláticas.');
    } catch {
      setError('No se pudieron leer las pláticas.');
    }
  }, [llamar, dias]);
  useVivo(cargar, 30_000);
  const n = (label: string) => datos?.embudo.find((e) => e.label === label)?.n ?? 0;

  return (
    <>
      <PageHeader title={titulo} subtitle={`${subtitulo} Los alumnos que llegan por correo o Google no aparecen aquí.`} actions={<Dias dias={dias} onDias={setDias} />} />
      {error ? <div className="alerta" style={{ color: '#9a2706', fontWeight: 600 }}>{error}</div> : null}
      {datos && !datos.conectado ? (
        <div className="alerta">
          <b>Todavía no está conectado con el WhatsApp.</b> {datos.aviso}
        </div>
      ) : null}

      <div className="grid-kpis">
        <Stat label="Escribieron" value={n('Escribieron')} icon={MessageCircle} />
        <Stat label="Tocaron el botón" value={n('Tocó el botón')} />
        <Stat label="Entraron a la app" value={n('Entró a la app')} tone="accent" />
        <Stat label="Compraron" value={n('Compró')} icon={CheckCircle2} />
      </div>

      <MonitorWhatsapp llamar={llamar} />

      <Section title="Hasta dónde llegan" subtitle="Cada paso cuenta a quien llegó a él o más lejos.">
        {datos ? <Barras pasos={datos.embudo} /> : <Cargando />}
        {datos ? (
          <div className="soft" style={{ marginTop: 16, fontSize: 14 }}>
            <b>¿Leen el mensaje del vendedor?</b>
            <p style={{ margin: '4px 0 0' }}>
              De {n('Escribieron')} que escribieron: a <b>{n('Le llegó el video')}</b> les llegó y <b>{n('Lo leyó')}</b> lo leyeron.
            </p>
            <p className="muted" style={{ margin: '4px 0 0', fontSize: 12.5 }}>
              Si alguien apagó las confirmaciones de lectura en su WhatsApp, Meta no avisa que leyó aunque sí lo haya hecho.
            </p>
          </div>
        ) : null}
        {datos?.fuentes.length ? (
          <p className="muted" style={{ margin: '12px 0 0', fontSize: 13 }}>
            Por origen: {datos.fuentes.map((f) => `${f.fuente} ${f.n} (${f.entraron} entraron, ${f.compraron} compraron)`).join(' · ')}
          </p>
        ) : null}
      </Section>

      <Section title="Pláticas" subtitle="La más reciente primero. Abre una para ver lo que se dijeron.">
        {datos && !datos.platicas.length ? <p className="muted" style={{ margin: 0, fontSize: 14 }}>Todavía nadie ha escrito con el código (MRL-curso) en este periodo.</p> : null}
        {!datos ? <Cargando /> : null}
        <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 12 }}>
          {datos?.platicas.map((p) => {
            const ultimo = p.mensajes.at(-1);
            return (
              <li key={p.id} className="persona">
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <div style={{ minWidth: 0 }}>
                    <b style={{ fontSize: 15 }}>{p.nombre || 'Sin nombre'}</b>
                    <p className="muted" style={{ margin: 0, fontSize: 13 }}>
                      WhatsApp {p.telefono} · origen {p.fuente} · escribió {hace(p.empezo)}
                    </p>
                  </div>
                  <span className="tag tag-soft" style={{ fontSize: 12.5, padding: '5px 12px' }}>{p.estado}</span>
                </div>
                <Camino pasos={p.camino} />
                {p.fallo ? <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: '#9a2706' }}>No le llegó el mensaje: {p.fallo}</p> : null}
                {p.dentro ? <p className="muted" style={{ margin: 0, fontSize: 13 }}>Dentro: {p.dentro}</p> : null}
                {ultimo ? <p className="muted" style={{ margin: 0, fontSize: 13 }}>Último mensaje {fecha(ultimo.at)}: {ultimo.text.slice(0, 140)}</p> : null}
                <details>
                  <summary>Ver plática ({p.mensajes.length})</summary>
                  <div className="wa-chat">
                    {p.mensajes.map((m, i) => (
                      <div key={i} title={fecha(m.at)} className={m.role === 'in' ? 'wa-in' : m.role === 'sistema' ? 'wa-sis' : 'wa-out'}>
                        {m.text}
                      </div>
                    ))}
                  </div>
                </details>
                <div className="pills">
                  {p.userId ? (
                    <a href={`#alumno/${p.userId}`} className="btn btn-primary">
                      Ver su perfil en vivo
                    </a>
                  ) : null}
                  <a href={wa(p.telefono)} target="_blank" rel="noreferrer" className="btn btn-ghost">
                    <MessageCircle size={15} aria-hidden />
                    Abrir su WhatsApp
                  </a>
                </div>
              </li>
            );
          })}
        </ul>
      </Section>
    </>
  );
}

/* ── Activación (src/app/admin/activacion del Club) ───────────────────── */
export function ActivacionCurso({ llamar, titulo, subtitulo }: Encabezado) {
  const [filas, setFilas] = useState<FilaActivacion[] | null>(null);
  const [copiado, setCopiado] = useState('');
  const cargar = useCallback(async () => {
    const r = await llamar('/api/admin/curso?vista=activacion').catch(() => null);
    if (r?.ok) setFilas(r.filas as FilaActivacion[]);
  }, [llamar]);
  useVivo(cargar, 60_000);
  const lista = filas ?? [];
  const enPrueba = lista.filter((f) => !f.pagado);
  const atorados = enPrueba.filter((f) => f.atorado !== 'Ya pagó' && f.lecciones < 5);
  const terminan = enPrueba.filter((f) => f.diasDePrueba !== null && f.diasDePrueba <= 3);
  const pagaron = lista.filter((f) => f.pagado);
  const pasos = (lista[0]?.camino ?? []).map((c, i) => ({ label: c.label, n: lista.filter((f) => f.camino[i]?.hecho).length }));
  // Primero los atorados y los que están por terminar su prueba, como en el Club.
  const orden = [...lista].sort((a, b) => Number(a.pagado) - Number(b.pagado) || (a.diasDePrueba ?? 99) - (b.diasDePrueba ?? 99));
  const copiar = async (f: FilaActivacion) => {
    try {
      await navigator.clipboard.writeText(f.mensaje);
      setCopiado(f.userId);
      window.setTimeout(() => setCopiado(''), 2000);
    } catch {
      window.prompt('Copia el mensaje:', f.mensaje);
    }
  };

  return (
    <>
      <PageHeader title={titulo} subtitle={subtitulo} />
      <div className="grid-kpis">
        <Stat label="En prueba" value={enPrueba.length} tone="ink" icon={Users} />
        <Stat label="Atorados" value={atorados.length} tone="accent" icon={AlertTriangle} sub="Escríbeles hoy" />
        <Stat label="Terminan en 3 días o menos" value={terminan.length} icon={Clock} />
        <Stat label="Pagaron" value={pagaron.length} icon={CheckCircle2} sub="De esta lista" />
      </div>

      <Section title="Hasta dónde llegan" subtitle="Cuántos alumnos de esta lista llegaron a cada paso.">
        {filas ? <Barras pasos={pasos} numerado pct /> : <Cargando />}
      </Section>

      <Section title="Alumnos" subtitle="Primero los que están por terminar su prueba. Se actualiza cada minuto.">
        {!filas ? <Cargando /> : null}
        <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 12 }}>
          {orden.map((f) => (
            <li key={f.userId} className="persona">
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
                <div style={{ minWidth: 0 }}>
                  <a href={`#alumno/${f.userId}`} style={{ fontSize: 15, fontWeight: 700, color: 'inherit' }}>{f.nombre || 'Sin nombre'}</a>
                  <p className="muted" style={{ margin: 0, fontSize: 13 }}>{f.whatsapp ? `WhatsApp +${f.whatsapp}` : f.email}</p>
                </div>
                <div className="pills" style={{ gap: 6 }}>
                  <span className="tag tag-soft">
                    <Clock size={12} aria-hidden />
                    {f.pagado ? 'Pagado' : `Le quedan ${f.diasDePrueba} días`}
                  </span>
                  <span className="tag tag-soft">Entró {hace(f.ultimaVez)}</span>
                  <span className="tag tag-soft">
                    {f.lecciones} lecciones · {f.videos} videos
                  </span>
                </div>
              </div>
              <Camino pasos={f.camino} />
              <p style={{ margin: 0, fontSize: 13.5 }}>
                Va en: <b>{f.atorado}</b> · registrado {fechaCorta(f.creada)}
              </p>
              {!f.pagado && f.lecciones < 5 ? (
                <div className="atorado">
                  <AlertTriangle size={16} aria-hidden style={{ flex: 'none', marginTop: 2 }} />
                  <span>
                    <b>Mensaje sugerido:</b> {f.mensaje}
                  </span>
                </div>
              ) : null}
              <div className="pills">
                <a href={`#alumno/${f.userId}`} className="btn btn-primary">
                  Ver su perfil en vivo
                </a>
                <button type="button" className="btn btn-ghost" onClick={() => copiar(f)}>
                  {copiado === f.userId ? '¡Copiado!' : 'Copiar mensaje'}
                </button>
                {f.whatsapp ? (
                  <a href={wa(f.whatsapp)} target="_blank" rel="noreferrer" className="btn btn-ghost">
                    <MessageCircle size={15} aria-hidden />
                    WhatsApp
                  </a>
                ) : (
                  <a href={`mailto:${f.email}`} className="btn btn-primary">
                    Escribirle
                  </a>
                )}
              </div>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}

/* ── Embudo (src/app/admin/embudo del Club) ───────────────────────────── */
type PeriodoEmbudo = 'hoy' | 'ayer' | '7' | '30' | '90';
const PERIODOS_EMBUDO: Array<[PeriodoEmbudo, string]> = [
  ['hoy', 'Hoy'],
  ['ayer', 'Ayer'],
  ['7', '7 días'],
  ['30', '30 días'],
  ['90', '90 días'],
];
const TITULO_PERIODO: Record<PeriodoEmbudo, string> = {
  hoy: 'Hoy, de 00:00 a 24:00',
  ayer: 'Ayer, de 00:00 a 24:00',
  '7': 'Últimos 7 días',
  '30': 'Últimos 30 días',
  '90': 'Últimos 90 días',
};
/** `#embudo/ayer` → «ayer»; sin filtro en la dirección, hoy. */
const periodoDeLaDireccion = (): PeriodoEmbudo => {
  const p = typeof window === 'undefined' ? '' : window.location.hash.split('/')[1];
  return PERIODOS_EMBUDO.find(([id]) => id === p)?.[0] ?? 'hoy';
};

export function EmbudoCurso({ llamar, titulo, subtitulo }: Encabezado) {
  const [periodo, setPeriodoState] = useState<PeriodoEmbudo>(periodoDeLaDireccion);
  const [datos, setDatos] = useState<{ de: PeriodoEmbudo; embudo: Embudo } | null>(null);
  const [error, setError] = useState('');
  // El filtro va en la dirección (`#embudo/hoy`) para que refrescar no lo pierda.
  const setPeriodo = (p: PeriodoEmbudo) => {
    setPeriodoState(p);
    window.history.replaceState(null, '', `#embudo/${p}`);
  };
  const cargar = useCallback(async () => {
    try {
      const q =
        periodo === 'hoy' || periodo === 'ayer'
          ? (([ini, fin]) => `desde=${new Date(ini).toISOString()}&hasta=${new Date(fin).toISOString()}`)(rango(periodo, '', ''))
          : `dias=${periodo}`;
      const r = await llamar(`/api/admin/curso?vista=embudo&${q}`);
      if (r.ok) {
        setDatos({ de: periodo, embudo: r.embudo as Embudo });
        setError('');
      } else setError('No se pudo leer el embudo.');
    } catch {
      setError('No se pudo leer el embudo.');
    }
  }, [llamar, periodo]);
  useVivo(cargar, 60_000);
  // Al cambiar de filtro no se enseñan los números del anterior.
  const embudo = datos?.de === periodo ? datos.embudo : null;

  return (
    <>
      <PageHeader title={titulo} subtitle={`${subtitulo} Personas distintas en cada paso, del sitio a la app y al pago.`} actions={
        <div className="pills">
          {PERIODOS_EMBUDO.map(([id, label]) => (
            <button key={id} type="button" className={`pill ${periodo === id ? 'pill-on' : ''}`} onClick={() => setPeriodo(id)}>
              {label}
            </button>
          ))}
        </div>
      } />
      {error ? <div className="alerta" style={{ color: '#9a2706', fontWeight: 600 }}>{error}</div> : null}
      <Section title={TITULO_PERIODO[periodo]}>{embudo ? <Barras pasos={embudo.pasos.map((p) => ({ label: p.label, n: p.n }))} pct /> : <Cargando />}
        {embudo?.robots ? (
          <p className="muted" style={{ margin: '12px 0 0', fontSize: 12.5 }}>
            Aparte, {embudo.robots} posibles robots: abrieron la página y no tocaron, no deslizaron ni se quedaron {SEGUNDOS_DE_VISITA_REAL} segundos. Facebook manda los suyos cada vez que alguien pega un enlace.
          </p>
        ) : null}
      </Section>
      <Section title="De dónde llegan" subtitle="utm_source del anuncio; «meta» si traía fbclid.">
        {embudo && !embudo.fuentes.length ? <p className="muted" style={{ margin: 0, fontSize: 14 }}>Sin datos.</p> : null}
        <ul className="rows">
          {embudo?.fuentes.map((f) => (
            <li key={f.fuente} style={{ justifyContent: 'space-between', fontSize: 14 }}>
              <span className="trunc">{f.fuente}</span>
              <span style={{ flex: 'none' }}>
                {f.visitas} visitas · {f.registros} cuentas · {f.compras} compras
                {f.robots ? <span className="muted"> · {f.robots} posibles robots</span> : null}
              </span>
            </li>
          ))}
        </ul>
        <p className="muted" style={{ margin: '8px 0 0', fontSize: 12.5 }}>Usa ?utm_source=meta en tus anuncios; con utm_content se separa cada anuncio.</p>
      </Section>
    </>
  );
}

/* ── En vivo ─────────────────────────────────────────────────────────── */

/** México no cambia de horario desde 2022: UTC-6 todo el año. */
const MX = 6 * 3_600_000;
const DIA_MS = 86_400_000;
/** Medianoche en México del día que contiene `t`. */
const medianocheMx = (t: number) => Math.floor((t - MX) / DIA_MS) * DIA_MS + MX;
/** `aaaa-mm-dd` del día en México. */
const diaMx = (t: number) => new Date(t - MX).toISOString().slice(0, 10);
const desdeDiaMx = (d: string) => Date.parse(`${d}T00:00:00Z`) + MX;

type Periodo = 'hoy' | 'ayer' | 'semana' | 'mes' | 'personalizado';
const PERIODOS: Array<[Periodo, string]> = [
  ['hoy', 'Hoy'],
  ['ayer', 'Ayer'],
  ['semana', 'Esta semana'],
  ['mes', 'Este mes'],
  ['personalizado', 'Personalizado'],
];

function rango(p: Periodo, de: string, a: string): [number, number] {
  const ahora = Date.now();
  const hoy = medianocheMx(ahora);
  if (p === 'hoy') return [hoy, ahora + 60_000];
  if (p === 'ayer') return [hoy - DIA_MS, hoy];
  if (p === 'semana') {
    const dow = new Date(hoy - MX).getUTCDay(); // 0 domingo
    return [hoy - ((dow + 6) % 7) * DIA_MS, ahora + 60_000];
  }
  if (p === 'mes') {
    const d = new Date(hoy - MX);
    return [Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1) + MX, ahora + 60_000];
  }
  const ini = desdeDiaMx(de || diaMx(ahora));
  const fin = desdeDiaMx(a || diaMx(ahora)) + DIA_MS;
  return [Math.min(ini, fin - DIA_MS), fin];
}

function Sumatoria({ llamar }: { llamar: Llamar }) {
  const [periodo, setPeriodo] = useState<Periodo>('hoy');
  const hoyTxt = diaMx(Date.now());
  const [de, setDe] = useState(hoyTxt);
  const [a, setA] = useState(hoyTxt);
  const [datos, setDatos] = useState<Resumen | null>(null);
  const [error, setError] = useState('');
  const cargar = useCallback(async () => {
    const [ini, fin] = rango(periodo, de, a);
    try {
      const r = await llamar(`/api/admin/curso?vista=resumen&desde=${new Date(ini).toISOString()}&hasta=${new Date(fin).toISOString()}`);
      if (r.ok) {
        setDatos(r.resumen as Resumen);
        setError('');
      } else setError('No se pudo leer la sumatoria.');
    } catch {
      setError('No se pudo leer la sumatoria.');
    }
  }, [llamar, periodo, de, a]);
  useVivo(cargar, 15_000);

  return (
    <Section
      title="Sumatoria del periodo"
      subtitle="Personas distintas y cuántas veces pasó. Se actualiza cada 15 segundos."
    >
      <div className="pills" style={{ marginBottom: 12 }}>
        {PERIODOS.map(([id, label]) => (
          <button key={id} type="button" className={`pill ${periodo === id ? 'pill-on' : ''}`} onClick={() => setPeriodo(id)}>
            {label}
          </button>
        ))}
      </div>
      {periodo === 'personalizado' ? (
        <div className="pills" style={{ marginBottom: 12, alignItems: 'center' }}>
          <label style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: 14 }}>
            Del <input type="date" value={de} max={a} onChange={(e) => setDe(e.target.value)} style={{ minHeight: 44 }} />
          </label>
          <label style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: 14 }}>
            al <input type="date" value={a} min={de} max={hoyTxt} onChange={(e) => setA(e.target.value)} style={{ minHeight: 44 }} />
          </label>
        </div>
      ) : null}
      {error ? <div className="alerta" style={{ color: '#9a2706', fontWeight: 600 }}>{error}</div> : null}
      {!datos ? <Cargando /> : null}
      {datos ? (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
            <thead>
              <tr style={{ textAlign: 'left' }}>
                <th style={{ padding: '8px 6px' }}>Actividad</th>
                <th style={{ padding: '8px 6px', textAlign: 'right' }}>Personas</th>
                <th style={{ padding: '8px 6px', textAlign: 'right' }}>Veces</th>
              </tr>
            </thead>
            <tbody>
              {datos.filas.map((f) => (
                <tr key={f.id} style={{ borderTop: '1px solid #eee', opacity: f.veces ? 1 : 0.55 }}>
                  <td style={{ padding: '8px 6px' }}>{f.label}</td>
                  <td style={{ padding: '8px 6px', textAlign: 'right', fontWeight: 800 }}>{f.personas}</td>
                  <td style={{ padding: '8px 6px', textAlign: 'right' }}>{f.veces}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="muted" style={{ margin: '8px 0 0', fontSize: 12.5 }}>
            Del {fecha(datos.desde)} al {fecha(datos.hasta)} (hora de México). Los datos cuentan desde que se publicó el anuncio de registros.
          </p>
        </div>
      ) : null}
    </Section>
  );
}

export function ActividadCurso({ llamar, titulo, subtitulo }: Encabezado) {
  const [filas, setFilas] = useState<FilaActividad[] | null>(null);
  const cargar = useCallback(async () => {
    const r = await llamar('/api/admin/curso?vista=actividad').catch(() => null);
    if (r?.ok) setFilas(r.filas as FilaActividad[]);
  }, [llamar]);
  useVivo(cargar, 15_000);
  return (
    <>
      <PageHeader title={titulo} subtitle={`${subtitulo} Se actualiza cada 15 segundos.`} />
      <Sumatoria llamar={llamar} />
      <Section title="Lo último que hicieron">
        {!filas ? <Cargando /> : null}
        {filas && !filas.length ? <p className="muted" style={{ margin: 0, fontSize: 14 }}>Todavía no hay movimientos.</p> : null}
        <ul className="rows">
          {filas?.map((f, i) => (
            <li key={i} style={{ display: 'block', fontSize: 14 }}>
              {f.userId ? <a href={`#alumno/${f.userId}`} style={{ fontWeight: 700, color: 'inherit' }}>{f.quien}</a> : <b>{f.quien}</b>} · {f.evento}
              {f.detalle ? <span className="muted"> · {f.detalle}</span> : null}
              <div className="muted" style={{ fontSize: 12.5 }}>
                {f.fuente} · {fecha(f.cuando)}
              </div>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}
