'use client';

import { useCallback, useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import type { Embudo, FilaActivacion, FilaActividad } from '@/server/admin/embudoCurso';
import type { VentasWhatsapp } from '@/server/admin/ventasWhatsapp';

/**
 * Secciones del panel del curso iguales a las del Club: embudo, activación,
 * actividad en vivo y ventas por WhatsApp. Todo sale de la bitácora real.
 */

type Llamar = (path: string, init?: RequestInit) => Promise<Record<string, unknown>>;

const card: CSSProperties = { background: '#fff', border: '1px solid #ebe5dc', borderRadius: 18, padding: 18 };
const fecha = (iso: string | null) =>
  iso
    ? new Date(iso).toLocaleString('es-MX', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'America/Mexico_City' })
    : '—';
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

function Seccion({ titulo, subtitulo, accion, children }: { titulo: string; subtitulo?: string; accion?: ReactNode; children: ReactNode }) {
  return (
    <section style={card}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
        <div>
          <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: 17, margin: 0 }}>{titulo}</h2>
          {subtitulo ? <p style={{ margin: '4px 0 0', fontSize: 13, color: '#6b645a' }}>{subtitulo}</p> : null}
        </div>
        {accion}
      </div>
      <div style={{ marginTop: 14 }}>{children}</div>
    </section>
  );
}

function Dias({ dias, onDias }: { dias: number; onDias: (d: number) => void }) {
  return (
    <div style={{ display: 'flex', gap: 6 }}>
      {[1, 7, 30, 90].map((d) => (
        <button
          key={d}
          type="button"
          onClick={() => onDias(d)}
          style={{
            minHeight: 44,
            padding: '0 14px',
            borderRadius: 99,
            border: '1px solid #e3dccf',
            background: d === dias ? '#1a1815' : '#fff',
            color: d === dias ? '#fff' : '#1a1815',
            fontWeight: 800,
            cursor: 'pointer',
          }}
        >
          {d === 1 ? 'Hoy' : `${d} días`}
        </button>
      ))}
    </div>
  );
}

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

/* ── Embudo ─────────────────────────────────────────────────────────── */
export function EmbudoCurso({ llamar }: { llamar: Llamar }) {
  const [dias, setDias] = useState(7);
  const [datos, setDatos] = useState<Embudo | null>(null);
  const [error, setError] = useState('');
  const cargar = useCallback(async () => {
    try {
      const r = await llamar(`/api/admin/curso?vista=embudo&dias=${dias}`);
      if (r.ok) setDatos(r.embudo as Embudo);
      else setError('No se pudo leer el embudo.');
    } catch {
      setError('No se pudo leer el embudo.');
    }
  }, [llamar, dias]);
  useVivo(cargar, 60_000);
  const max = Math.max(1, ...(datos?.pasos.map((p) => p.n) ?? [1]));
  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <Seccion titulo="Del anuncio a la compra" subtitulo="Personas distintas en cada paso, del sitio a la app y al pago." accion={<Dias dias={dias} onDias={setDias} />}>
        {error ? <p style={{ color: '#b3261e' }}>{error}</p> : null}
        {!datos ? <p style={{ color: '#6b645a' }}>Cargando…</p> : null}
        <div style={{ display: 'grid', gap: 8 }}>
          {datos?.pasos.map((p, i) => {
            const prev = i > 0 ? datos.pasos[i - 1].n : 0;
            return (
              <div key={p.id} style={{ display: 'grid', gridTemplateColumns: 'minmax(150px, 230px) 1fr 90px', gap: 10, alignItems: 'center' }}>
                <span style={{ fontSize: 13.5, fontWeight: 700 }}>{p.label}</span>
                <span style={{ height: 26, borderRadius: 8, background: '#f3eee6', overflow: 'hidden' }}>
                  <i style={{ display: 'block', height: '100%', width: `${(p.n / max) * 100}%`, background: p.id === 'compra' ? '#3CC46B' : '#F5A623', borderRadius: 8 }} />
                </span>
                <span style={{ fontSize: 13.5, fontWeight: 800, textAlign: 'right' }}>
                  {p.n}
                  {i > 0 && prev ? <small style={{ color: '#8f877b', fontWeight: 600 }}> · {Math.round((p.n / prev) * 100)}%</small> : null}
                </span>
              </div>
            );
          })}
        </div>
      </Seccion>
      <Seccion titulo="Por fuente" subtitulo="De dónde llegaron (utm_source; «meta» si traía fbclid).">
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13.5 }}>
            <thead>
              <tr style={{ textAlign: 'left', color: '#6b645a' }}>
                <th style={{ padding: 8 }}>Fuente</th>
                <th style={{ padding: 8 }}>Visitas</th>
                <th style={{ padding: 8 }}>Cuentas</th>
                <th style={{ padding: 8 }}>Compras</th>
              </tr>
            </thead>
            <tbody>
              {datos?.fuentes.map((f) => (
                <tr key={f.fuente} style={{ borderTop: '1px solid #f0ebe3' }}>
                  <td style={{ padding: 8, fontWeight: 700 }}>{f.fuente}</td>
                  <td style={{ padding: 8 }}>{f.visitas}</td>
                  <td style={{ padding: 8 }}>{f.registros}</td>
                  <td style={{ padding: 8 }}>{f.compras}</td>
                </tr>
              ))}
              {datos && !datos.fuentes.length ? (
                <tr>
                  <td colSpan={4} style={{ padding: 8, color: '#6b645a' }}>
                    Todavía no hay visitas registradas en este periodo.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </Seccion>
    </div>
  );
}

/* ── Activación ─────────────────────────────────────────────────────── */
export function ActivacionCurso({ llamar }: { llamar: Llamar }) {
  const [filas, setFilas] = useState<FilaActivacion[] | null>(null);
  const [copiado, setCopiado] = useState('');
  const cargar = useCallback(async () => {
    const r = await llamar('/api/admin/curso?vista=activacion').catch(() => null);
    if (r?.ok) setFilas(r.filas as FilaActivacion[]);
  }, [llamar]);
  useVivo(cargar, 60_000);
  const enPrueba = filas?.filter((f) => !f.pagado) ?? [];
  const pagados = filas?.filter((f) => f.pagado) ?? [];
  const copiar = async (f: FilaActivacion) => {
    try {
      await navigator.clipboard.writeText(f.mensaje);
      setCopiado(f.userId);
      window.setTimeout(() => setCopiado(''), 2000);
    } catch {
      window.prompt('Copia el mensaje:', f.mensaje);
    }
  };
  const Tabla = ({ lista }: { lista: FilaActivacion[] }) => (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13.5 }}>
        <thead>
          <tr style={{ textAlign: 'left', color: '#6b645a' }}>
            <th style={{ padding: 8 }}>Alumno</th>
            <th style={{ padding: 8 }}>Dónde va</th>
            <th style={{ padding: 8 }}>Lecciones</th>
            <th style={{ padding: 8 }}>Videos</th>
            <th style={{ padding: 8 }}>Prueba</th>
            <th style={{ padding: 8 }}>Último movimiento</th>
            <th style={{ padding: 8 }} />
          </tr>
        </thead>
        <tbody>
          {lista.map((f) => (
            <tr key={f.userId} style={{ borderTop: '1px solid #f0ebe3', verticalAlign: 'top' }}>
              <td style={{ padding: 8 }}>
                <b>{f.nombre || '—'}</b>
                <div style={{ color: '#6b645a', fontSize: 12.5 }}>{f.whatsapp ? `WhatsApp ${f.whatsapp}` : f.email}</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 6 }} aria-label="Su camino">
                  {f.camino.map((c) => (
                    <span key={c.label} style={{ padding: '2px 8px', borderRadius: 99, fontSize: 11.5, fontWeight: 700, background: c.hecho ? '#F5A623' : '#f3eee6', color: c.hecho ? '#1a1815' : '#8f877b', whiteSpace: 'nowrap' }}>
                      {c.hecho ? '✓ ' : ''}
                      {c.label}
                    </span>
                  ))}
                </div>
              </td>
              <td style={{ padding: 8, fontWeight: 700 }}>{f.atorado}</td>
              <td style={{ padding: 8 }}>{f.lecciones}</td>
              <td style={{ padding: 8 }}>{f.videos}</td>
              <td style={{ padding: 8 }}>{f.pagado ? 'Pagado' : `${f.diasDePrueba} días`}</td>
              <td style={{ padding: 8 }}>{hace(f.ultimaVez)}</td>
              <td style={{ padding: 8 }}>
                <button
                  type="button"
                  onClick={() => copiar(f)}
                  title={f.mensaje}
                  style={{ minHeight: 44, padding: '0 12px', borderRadius: 12, border: '1px solid #e3dccf', background: copiado === f.userId ? '#e3f3ea' : '#fff', fontWeight: 800, cursor: 'pointer', whiteSpace: 'nowrap' }}
                >
                  {copiado === f.userId ? '¡Copiado!' : 'Copiar mensaje'}
                </button>
              </td>
            </tr>
          ))}
          {!lista.length ? (
            <tr>
              <td colSpan={7} style={{ padding: 8, color: '#6b645a' }}>
                Nadie por ahora.
              </td>
            </tr>
          ) : null}
        </tbody>
      </table>
    </div>
  );
  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <Seccion titulo={`En prueba (${enPrueba.length})`} subtitulo="Qué ha hecho cada alumno y el mensaje sugerido según dónde se atoró. Se actualiza cada minuto.">
        {!filas ? <p style={{ color: '#6b645a' }}>Cargando…</p> : <Tabla lista={enPrueba} />}
      </Seccion>
      <Seccion titulo={`Ya pagaron (${pagados.length})`}>{filas ? <Tabla lista={pagados} /> : null}</Seccion>
    </div>
  );
}

/* ── Actividad en vivo ──────────────────────────────────────────────── */
export function ActividadCurso({ llamar }: { llamar: Llamar }) {
  const [filas, setFilas] = useState<FilaActividad[] | null>(null);
  const cargar = useCallback(async () => {
    const r = await llamar('/api/admin/curso?vista=actividad').catch(() => null);
    if (r?.ok) setFilas(r.filas as FilaActividad[]);
  }, [llamar]);
  useVivo(cargar, 15_000);
  return (
    <Seccion titulo="En vivo" subtitulo="Lo último que hicieron dentro del sitio y la app. Se actualiza cada 15 segundos.">
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13.5 }}>
          <thead>
            <tr style={{ textAlign: 'left', color: '#6b645a' }}>
              <th style={{ padding: 8 }}>Cuándo</th>
              <th style={{ padding: 8 }}>Quién</th>
              <th style={{ padding: 8 }}>Qué hizo</th>
              <th style={{ padding: 8 }}>Detalle</th>
              <th style={{ padding: 8 }}>Fuente</th>
            </tr>
          </thead>
          <tbody>
            {filas?.map((f, i) => (
              <tr key={i} style={{ borderTop: '1px solid #f0ebe3' }}>
                <td style={{ padding: 8, whiteSpace: 'nowrap' }}>{fecha(f.cuando)}</td>
                <td style={{ padding: 8, fontWeight: 700 }}>{f.quien}</td>
                <td style={{ padding: 8 }}>{f.evento}</td>
                <td style={{ padding: 8, color: '#6b645a' }}>{f.detalle}</td>
                <td style={{ padding: 8 }}>{f.fuente}</td>
              </tr>
            ))}
            {filas && !filas.length ? (
              <tr>
                <td colSpan={5} style={{ padding: 8, color: '#6b645a' }}>
                  Todavía no hay movimientos.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </Seccion>
  );
}

/* ── Ventas por WhatsApp (como en el Club) ───────────────────────────── */
export function VentasWhatsappCurso({ llamar }: { llamar: Llamar }) {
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
  const total = datos?.embudo[0]?.n ?? 0;
  const n = (label: string) => datos?.embudo.find((e) => e.label === label)?.n ?? 0;
  const stat = (titulo: string, valor: number, tono?: string) => (
    <div style={{ ...card, padding: 14, background: tono ?? '#fff' }}>
      <div style={{ fontSize: 12.5, color: '#6b645a', fontWeight: 700 }}>{titulo}</div>
      <div style={{ fontFamily: 'var(--font-heading)', fontSize: 26, fontWeight: 900 }}>{valor}</div>
    </div>
  );
  return (
    <div style={{ display: 'grid', gap: 16 }}>
      {error ? <p style={{ color: '#b3261e', margin: 0 }}>{error}</p> : null}
      {datos && !datos.conectado ? (
        <section style={{ ...card, background: '#fff6e0', borderColor: '#f2d38a' }}>
          <b>Todavía no está conectado con el WhatsApp.</b>
          <p style={{ margin: '4px 0 0', fontSize: 13.5 }}>{datos.aviso}</p>
        </section>
      ) : null}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10 }}>
        {stat('Escribieron', total)}
        {stat('Tocaron el botón', n('Tocó el botón'))}
        {stat('Hicieron su 1.ª lección', n('1.ª lección'))}
        {stat('Compraron', n('Compró'), '#e3f3ea')}
      </div>
      <Seccion titulo="Hasta dónde llegan" subtitulo="Del WhatsApp a la compra. Cada paso cuenta a quien llegó a él o más lejos." accion={<Dias dias={dias} onDias={setDias} />}>
        {!datos ? <p style={{ color: '#6b645a' }}>Cargando…</p> : null}
        <div style={{ display: 'grid', gap: 8 }}>
          {datos?.embudo.map((p, i) => (
            <div key={p.label} style={{ display: 'grid', gridTemplateColumns: 'minmax(130px, 200px) 1fr 70px', gap: 10, alignItems: 'center' }}>
              <span style={{ fontSize: 13.5, fontWeight: 700 }}>{p.label}</span>
              <span style={{ height: 22, borderRadius: 8, background: '#f3eee6', overflow: 'hidden' }}>
                <i style={{ display: 'block', height: '100%', width: `${total ? (p.n / total) * 100 : 0}%`, background: i === datos.embudo.length - 1 ? '#3CC46B' : '#F5A623', borderRadius: 8 }} />
              </span>
              <span style={{ fontSize: 13.5, fontWeight: 800, textAlign: 'right' }}>{p.n}</span>
            </div>
          ))}
        </div>
        {datos?.fuentes.length ? (
          <p style={{ margin: '12px 0 0', fontSize: 13, color: '#6b645a' }}>
            Por origen: {datos.fuentes.map((f) => `${f.fuente} ${f.n} (${f.entraron} entraron, ${f.compraron} compraron)`).join(' · ')}
          </p>
        ) : null}
        <p style={{ margin: '8px 0 0', fontSize: 12.5, color: '#8f877b' }}>
          «Lo leyó» depende de que la persona tenga activadas las palomitas azules; si las apagó, Meta no avisa aunque sí lo haya leído.
        </p>
      </Seccion>
      <Seccion titulo="Pláticas" subtitulo="La más reciente primero. Su camino completo: WhatsApp, botón y lo que hace dentro de la app.">
        {datos && !datos.platicas.length ? <p style={{ color: '#6b645a', margin: 0 }}>Todavía nadie ha escrito con el código (MRL-curso) en este periodo.</p> : null}
        <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 12 }}>
          {datos?.platicas.map((p) => (
            <li key={p.id} style={{ ...card, padding: 14, display: 'grid', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                <div style={{ minWidth: 0 }}>
                  <b style={{ fontSize: 15 }}>{p.nombre || 'Sin nombre'}</b>
                  <div style={{ fontSize: 12.5, color: '#6b645a' }}>
                    {p.telefono} · origen {p.fuente} · escribió {hace(p.empezo)}
                  </div>
                </div>
                <span style={{ padding: '6px 12px', borderRadius: 99, background: '#f3eee6', fontWeight: 800, fontSize: 12.5 }}>{p.estado}</span>
              </div>
              <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexWrap: 'wrap', gap: 6 }} aria-label="Su camino">
                {p.camino.map((c) => (
                  <li
                    key={c.label}
                    title={c.cuando ? fecha(c.cuando) : undefined}
                    style={{ padding: '4px 10px', borderRadius: 99, fontSize: 12, fontWeight: 700, background: c.hecho ? '#F5A623' : '#f3eee6', color: c.hecho ? '#1a1815' : '#8f877b' }}
                  >
                    {c.hecho ? '✓ ' : ''}
                    {c.label}
                  </li>
                ))}
              </ol>
              {p.fallo ? <p style={{ margin: 0, color: '#9a2706', fontWeight: 700, fontSize: 13 }}>No le llegó el mensaje: {p.fallo}</p> : null}
              {p.dentro ? <p style={{ margin: 0, fontSize: 13, color: '#6b645a' }}>Dentro: {p.dentro}</p> : null}
              <details>
                <summary style={{ minHeight: 44, display: 'flex', alignItems: 'center', cursor: 'pointer', fontWeight: 800, fontSize: 13.5 }}>
                  Ver plática ({p.mensajes.length})
                </summary>
                <div style={{ display: 'grid', gap: 6, padding: 10, borderRadius: 12, background: '#efe7dc' }}>
                  {p.mensajes.map((m, i) => (
                    <div
                      key={i}
                      title={fecha(m.at)}
                      style={{
                        maxWidth: '88%',
                        whiteSpace: 'pre-wrap',
                        padding: '7px 10px',
                        borderRadius: 10,
                        fontSize: 13,
                        justifySelf: m.role === 'in' ? 'start' : m.role === 'sistema' ? 'center' : 'end',
                        background: m.role === 'in' ? '#fff' : m.role === 'sistema' ? '#fff6c2' : '#d9fdd3',
                      }}
                    >
                      {m.text}
                    </div>
                  ))}
                </div>
              </details>
              <a
                href={`https://wa.me/${p.telefono.replace(/\D/g, '')}`}
                target="_blank"
                rel="noreferrer"
                style={{ justifySelf: 'start', minHeight: 44, display: 'inline-flex', alignItems: 'center', padding: '0 14px', borderRadius: 12, border: '1px solid #e3dccf', fontWeight: 800, color: '#1a1815', textDecoration: 'none' }}
              >
                Abrir su WhatsApp
              </a>
            </li>
          ))}
        </ul>
      </Seccion>
    </div>
  );
}
