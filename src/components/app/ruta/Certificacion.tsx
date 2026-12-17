'use client';

import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Check, Printer, RotateCcw, X } from 'lucide-react';
import type { Caso } from '@/content/certificaciones';
import type { Certificado } from '@/domain/projectState';
import { getDeviceId } from '@/lib/device';

type Carga = { estado: 'cargando' } | { estado: 'error' } | { estado: 'lista'; casos: Caso[]; aprobarCon: number };

/** Revuelve sin cambiar el original (orden de las opciones en cada intento). */
function revolver<T>(lista: T[], semilla: number): T[] {
  const a = [...lista];
  let s = semilla || 1;
  for (let i = a.length - 1; i > 0; i -= 1) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function folioNuevo(cursoId: string): string {
  const azar = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `MRL-${cursoId.slice(0, 3).toUpperCase()}-${azar}`;
}

const FECHA = (iso: string) =>
  new Date(iso).toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' });

/** El certificado: se ve en la app y se imprime o guarda como PDF desde el navegador. */
export function VistaCertificado({ nombre, curso, cert }: { nombre: string; curso: string; cert: Certificado }) {
  return (
    <div className="v3-cert" id="certificado">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="v3-cert-logo" src="/marca/logos/simbolo-principal.svg" alt="" />
      <div className="v3-cert-t">Certificado MiRestauranteListo</div>
      <div className="v3-cert-de">Certificaciones para Restauranteros</div>
      <div className="v3-cert-n">{nombre || 'Restaurantero'}</div>
      <div className="v3-cert-por">aprobó la certificación</div>
      <div className="v3-cert-c">{curso}</div>
      <div className="v3-cert-sello">
        <Check size={26} strokeWidth={3.4} />
        <span>
          {cert.aciertos} de {cert.total}
          <br />
          decisiones
        </span>
      </div>
      <div className="v3-cert-f">
        {FECHA(cert.fecha)} · Folio {cert.folio}
      </div>
      <div className="v3-cert-nota">Constancia emitida por MiRestauranteListo. No es una certificación oficial.</div>
    </div>
  );
}

/**
 * El examen de una certificación: casos prácticos "¿qué harías tú?".
 *
 * Una historia corta y decisiones seguidas; cada opción enseña su
 * consecuencia al elegirla. Con el porcentaje que manda el servidor
 * (`aprobarCon`) se emite el certificado.
 */
export function Certificacion({
  cursoId,
  curso,
  nombre,
  certificado,
  onCertificar,
  onSalir,
}: {
  cursoId: string;
  curso: string;
  nombre: string;
  certificado?: Certificado;
  onCertificar: (cert: Certificado) => void;
  onSalir: () => void;
}) {
  const [carga, setCarga] = useState<Carga>({ estado: 'cargando' });
  const [intento, setIntento] = useState(1);
  const [fase, setFase] = useState<'inicio' | 'caso' | 'fin'>(certificado ? 'fin' : 'inicio');
  const [iCaso, setICaso] = useState(0);
  const [iDec, setIDec] = useState(0);
  const [elegida, setElegida] = useState<number | null>(null);
  const [aciertos, setAciertos] = useState(0);
  const [resultado, setResultado] = useState<Certificado | null>(certificado ?? null);

  useEffect(() => {
    let vivo = true;
    const params = new URLSearchParams({ curso: cursoId, equipo: getDeviceId() });
    fetch(`/api/certificacion?${params}`, { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => {
        if (!vivo) return;
        if (d?.ok) setCarga({ estado: 'lista', casos: d.casos, aprobarCon: d.aprobarCon });
        else setCarga({ estado: 'error' });
      })
      .catch(() => vivo && setCarga({ estado: 'error' }));
    return () => {
      vivo = false;
    };
  }, [cursoId]);

  const casos = carga.estado === 'lista' ? carga.casos : [];
  const total = casos.reduce((a, c) => a + c.d.length, 0);
  const hechas = casos.slice(0, iCaso).reduce((a, c) => a + c.d.length, 0) + iDec;
  const caso = casos[iCaso];
  const decision = caso?.d[iDec];
  // Las opciones se revuelven en cada intento para que no se memorice el lugar.
  const opciones = useMemo(
    () => (decision ? revolver(decision.o.map((o, i) => ({ ...o, i })), intento * 31 + iCaso * 7 + iDec) : []),
    [decision, intento, iCaso, iDec],
  );

  const siguiente = () => {
    if (!caso) return;
    setElegida(null);
    if (iDec < caso.d.length - 1) {
      setIDec(iDec + 1);
      return;
    }
    if (iCaso < casos.length - 1) {
      setICaso(iCaso + 1);
      setIDec(0);
      return;
    }
    // Fin: se califica.
    if (carga.estado !== 'lista') return;
    const aprobado = aciertos / Math.max(total, 1) >= carga.aprobarCon;
    if (aprobado) {
      const cert: Certificado = { fecha: new Date().toISOString(), folio: folioNuevo(cursoId), aciertos, total };
      setResultado(cert);
      onCertificar(cert);
    } else {
      setResultado(null);
    }
    setFase('fin');
  };

  const reiniciar = () => {
    setIntento((n) => n + 1);
    setICaso(0);
    setIDec(0);
    setElegida(null);
    setAciertos(0);
    setResultado(null);
    setFase('caso');
  };

  if (carga.estado === 'cargando' && fase !== 'fin') {
    return <p className="v3-bajada" style={{ marginTop: 18 }}>Cargando tu certificación…</p>;
  }
  if (carga.estado === 'error' && fase !== 'fin') {
    return (
      <p className="v3-bajada" style={{ marginTop: 18 }}>
        No pudimos traer tu certificación. Revisa tu conexión y vuelve a abrirla.
      </p>
    );
  }

  // ── Resultado ─────────────────────────────────────────────────────────
  if (fase === 'fin') {
    if (resultado) {
      return (
        <div className="v3-certif">
          <span className="v3-lec-chip">Certificación aprobada</span>
          <h1 className="v3-lec-h1" style={{ marginTop: 8 }}>¡Ya estás certificado!</h1>
          <VistaCertificado nombre={nombre} curso={curso} cert={resultado} />
          <button type="button" className="v3-btn" onClick={() => window.print()}>
            <Printer size={18} strokeWidth={2.6} aria-hidden /> Guardar o imprimir certificado
          </button>
          <button type="button" className="v3-btn v3-btn-ghost" onClick={onSalir}>
            Volver a la certificación
          </button>
        </div>
      );
    }
    const pct = Math.round((aciertos / Math.max(total, 1)) * 100);
    const necesita = carga.estado === 'lista' ? Math.round(carga.aprobarCon * 100) : 80;
    return (
      <div className="v3-certif">
        <span className="v3-lec-chip">Casi</span>
        <h1 className="v3-lec-h1" style={{ marginTop: 8 }}>
          Tomaste {aciertos} de {total} decisiones correctas
        </h1>
        <p className="v3-bajada">
          Llevas {pct}% y se aprueba con {necesita}%. Repasa las lecciones donde dudaste y vuelve a intentarlo: los casos
          son los mismos, pero las opciones cambian de lugar.
        </p>
        <button type="button" className="v3-btn" onClick={reiniciar}>
          <RotateCcw size={18} strokeWidth={2.6} aria-hidden /> Intentar otra vez
        </button>
        <button type="button" className="v3-btn v3-btn-ghost" onClick={onSalir}>
          Repasar las lecciones
        </button>
      </div>
    );
  }

  // ── Inicio ────────────────────────────────────────────────────────────
  if (fase === 'inicio') {
    return (
      <div className="v3-certif">
        <span className="v3-lec-chip">Certificación</span>
        <h1 className="v3-lec-h1" style={{ marginTop: 8 }}>{curso}</h1>
        <p className="v3-bajada">
          {casos.length} casos de la vida real y {total} decisiones. En cada una eliges qué harías tú y ves qué pasa. Te
          certificas con {carga.estado === 'lista' ? Math.round(carga.aprobarCon * 100) : 80}% de decisiones correctas.
        </p>
        <div className="v3-porque">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/ruta/lec-foco.webp" alt="" aria-hidden />
          <p style={{ margin: 0, fontSize: 14, lineHeight: 1.5 }}>
            No es de memoria: son las decisiones que te cuestan dinero si te equivocas. Si no apruebas, repasas y vuelves a
            intentar cuando quieras.
          </p>
        </div>
        <button type="button" className="v3-btn" onClick={() => setFase('caso')}>
          Empezar <ArrowRight size={18} strokeWidth={2.6} aria-hidden />
        </button>
      </div>
    );
  }

  // ── Un caso ───────────────────────────────────────────────────────────
  if (!caso || !decision) return null;
  const respondida = elegida !== null;
  const ultima = iCaso === casos.length - 1 && iDec === caso.d.length - 1;

  return (
    <div className="v3-certif">
      <div className="v3-lec-avance">
        <div className="v3-progreso" aria-hidden>
          <span style={{ width: `${Math.round(((hechas + (respondida ? 1 : 0)) / Math.max(total, 1)) * 100)}%` }} />
        </div>
        <span>
          Caso {iCaso + 1} de {casos.length}
        </span>
      </div>
      <section className="v3-caso">
        <span className="v3-lec-chip">{caso.titulo}</span>
        <p className="v3-caso-historia">{caso.historia}</p>
      </section>
      <h2 className="v3-caso-p">{decision.p}</h2>
      <div className="v3-caso-ops" role="group" aria-label="Elige qué harías">
        {opciones.map((o) => {
          const estado = !respondida ? undefined : o.i === elegida ? (o.bien ? 'bien' : 'mal') : o.bien ? 'era' : undefined;
          return (
            <button
              key={o.i}
              type="button"
              className="v3-caso-op"
              data-estado={estado}
              disabled={respondida}
              onClick={() => {
                setElegida(o.i);
                if (o.bien) setAciertos((n) => n + 1);
              }}
            >
              <span style={{ flex: 1 }}>{o.t}</span>
              {estado === 'bien' || estado === 'era' ? <Check size={18} strokeWidth={3} aria-hidden /> : null}
              {estado === 'mal' ? <X size={18} strokeWidth={3} aria-hidden /> : null}
            </button>
          );
        })}
      </div>
      {respondida ? (
        <>
          <div className="v3-caso-r" data-bien={decision.o[elegida].bien ? 'si' : 'no'} role="status">
            <b>{decision.o[elegida].bien ? 'Buena decisión.' : 'Así no.'}</b> {decision.o[elegida].r}
          </div>
          <button type="button" className="v3-btn" onClick={siguiente}>
            {ultima ? 'Ver mi resultado' : iDec < caso.d.length - 1 ? 'Seguir el caso' : 'Siguiente caso'}
            <ArrowRight size={18} strokeWidth={2.6} aria-hidden />
          </button>
        </>
      ) : null}
    </div>
  );
}
