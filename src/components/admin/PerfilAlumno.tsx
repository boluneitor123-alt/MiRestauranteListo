'use client';

import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, Clock, MessageCircle, MousePointerClick, Repeat } from 'lucide-react';
import type { PasoHistorial, PerfilAlumno as Perfil } from '@/server/admin/historialAlumno';
import { PageHeader, Section, Stat } from './mesa';

type Llamar = (path: string, init?: RequestInit) => Promise<Record<string, unknown>>;

const MX = 'America/Mexico_City';
const dia = (ms: number) => new Date(ms).toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long', timeZone: MX });
const hora = (ms: number) => new Date(ms).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23', timeZone: MX });

/** 45 s · 3 min 20 s · 1 h 5 min */
export const duracion = (s: number): string => {
  if (s < 60) return `${s} s`;
  const m = Math.floor(s / 60);
  if (m < 60) return s % 60 ? `${m} min ${s % 60} s` : `${m} min`;
  return m % 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${Math.floor(m / 60)} h`;
};

const POR_PAGINA = 80;

/** Todo lo que hizo, del más reciente al más viejo, por día, con lo que se quedó en cada pantalla. */
export function LineaDeTiempo({ pasos }: { pasos: PasoHistorial[] }) {
  const [ver, setVer] = useState(POR_PAGINA);
  let previo = '';
  return (
    <>
      <ol className="hist-lista">
        {pasos.slice(0, ver).map((p, i) => {
          const d = dia(p.cuando);
          const cabeza = d !== previo ? d : null;
          previo = d;
          return (
            <li key={`${p.cuando}-${i}`}>
              {cabeza ? <div className="hist-dia">{cabeza}</div> : null}
              <div className="hist-paso" data-clic={p.clic ? 'si' : undefined}>
                <span className="hist-hora">{hora(p.cuando)}</span>
                <span className="grow">
                  {p.clic ? <MousePointerClick size={13} aria-hidden style={{ display: 'inline', verticalAlign: -2, marginRight: 4 }} /> : null}
                  {p.clic ? p.que : <b>{p.que}</b>}
                  {p.veces && p.veces > 1 ? <span className="muted"> · {p.veces} veces</span> : null}
                  {p.detalle ? <span className="hist-det">{p.detalle}</span> : null}
                </span>
                {p.segundos ? (
                  <span className="tag tag-soft" title={p.aprox ? 'Calculado con la hora del siguiente movimiento' : 'Tiempo medido con la pantalla a la vista'}>
                    <Clock size={12} aria-hidden />
                    {p.aprox ? '≈ ' : ''}
                    {duracion(p.segundos)}
                  </span>
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>
      {pasos.length > ver ? (
        <button type="button" className="btn btn-ghost" onClick={() => setVer((v) => v + POR_PAGINA * 2)}>
          Ver más ({pasos.length - ver})
        </button>
      ) : null}
    </>
  );
}

/** El «En vivo» de una sola persona. */
export function PerfilAlumno({ userId, llamar, volverA }: { userId: string; llamar: Llamar; volverA: string }) {
  const [perfil, setPerfil] = useState<Perfil | null>(null);
  const [error, setError] = useState('');
  const [conClics, setConClics] = useState(true);
  const cargar = useCallback(async () => {
    try {
      const r = await llamar(`/api/admin/accounts/${encodeURIComponent(userId)}`);
      if (r.perfil) {
        setPerfil(r.perfil as Perfil);
        setError('');
      } else setError('No encontramos a este alumno.');
    } catch {
      setError('No se pudo leer lo que hizo. Se intenta otra vez en unos segundos.');
    }
  }, [llamar, userId]);
  useEffect(() => {
    void cargar();
    const id = window.setInterval(() => document.visibilityState === 'visible' && void cargar(), 10_000);
    return () => window.clearInterval(id);
  }, [cargar]);

  const min = perfil?.ultima ? Math.round((Date.now() - perfil.ultima) / 60_000) : null;
  const estado = min === null ? 'Sin movimientos' : min < 3 ? '● Está dentro ahorita' : min < 60 ? `Último movimiento hace ${min} min` : `Último movimiento: ${dia(perfil!.ultima!)}, ${hora(perfil!.ultima!)}`;
  const mayor = Math.max(1, ...(perfil?.pantallas ?? []).map((p) => p.segundos));

  return (
    <>
      <div>
        <a href={`#${volverA}`} className="btn btn-ghost">
          <ArrowLeft size={15} aria-hidden /> Volver
        </a>
      </div>
      <PageHeader
        eyebrow="Perfil en vivo"
        title={perfil?.nombre ?? 'Alumno'}
        subtitle={perfil ? `${perfil.whatsapp ? `WhatsApp +${perfil.whatsapp}` : perfil.email} · ${estado}. Se actualiza cada 10 segundos.` : 'Cargando…'}
        actions={
          perfil?.whatsapp ? (
            <a href={`https://wa.me/${perfil.whatsapp}`} target="_blank" rel="noreferrer" className="btn btn-primary">
              <MessageCircle size={15} aria-hidden /> WhatsApp
            </a>
          ) : undefined
        }
      />
      {error ? <div className="alerta" style={{ color: '#9a2706', fontWeight: 600 }}>{error}</div> : null}
      {perfil ? (
        <>
          <div className="grid-kpis">
            <Stat label="Tiempo dentro" value={duracion(perfil.segundos)} tone="ink" icon={Clock} />
            <Stat label="Veces que entró" value={perfil.visitas} icon={Repeat} sub="Con más de 30 min entre una y otra" />
            <Stat label="Clics" value={perfil.clics} icon={MousePointerClick} tone="accent" />
          </div>
          <Section title="Dónde se quedó más tiempo" subtitle="«≈» es calculado con la hora del siguiente movimiento; sin «≈» es tiempo medido con la pantalla a la vista.">
            {!perfil.pantallas.length ? <p className="muted" style={{ margin: 0, fontSize: 14 }}>Todavía no hay tiempos.</p> : null}
            <ol className="fun">
              {perfil.pantallas.map((p) => (
                <li key={p.pantalla}>
                  <span className="fun-l">{p.pantalla}</span>
                  <span className="fun-t">
                    <span style={{ width: `${Math.max(2, (p.segundos / mayor) * 100)}%` }} />
                  </span>
                  <b className="fun-n" style={{ width: 'auto', whiteSpace: 'nowrap' }}>
                    {p.aprox ? '≈ ' : ''}
                    {duracion(p.segundos)}
                  </b>
                </li>
              ))}
            </ol>
          </Section>
          <Section title="Todo lo que hizo" subtitle="Del más reciente al más viejo, desde que llegó del anuncio.">
            <div className="pills" style={{ marginBottom: 8 }}>
              <button type="button" className={`pill ${conClics ? 'pill-on' : ''}`} onClick={() => setConClics(true)}>
                Todo, con sus clics
              </button>
              <button type="button" className={`pill ${conClics ? '' : 'pill-on'}`} onClick={() => setConClics(false)}>
                Solo pantallas y pasos
              </button>
            </div>
            <LineaDeTiempo pasos={conClics ? perfil.historial : perfil.historial.filter((p) => !p.clic)} />
          </Section>
        </>
      ) : null}
    </>
  );
}
