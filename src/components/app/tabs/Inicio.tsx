'use client';

import { ArrowRight, Check, ChevronRight, Lock } from 'lucide-react';
import { ROUTE_MODULES } from '@/content/route';
import { minutosDeLeccion } from '@/content/leccionesMeta';
import { IMAGENES_LECCIONES } from '@/content/imagenesLecciones';
import { avanceDelPlan } from '@/domain/avancePlan';
import { breakeven, fixedExpensesTotal } from '@/domain/finance';
import { alcanceDeModulo, avisoDePrueba, fechaDeVencimiento, type AccessLevel, type CierreDePrueba } from '@/domain/access';
import { projectProgress } from '@/domain/progress';
import { money } from '@/domain/format';
import type { Target } from '@/domain/diagnosis';
import type { ProjectState } from '@/domain/projectState';
import { Chrome } from '../inicio/Chrome';

/**
 * Inicio: lo primero que se ve al entrar. Cabe en una pantalla de celular sin
 * scroll y tiene una sola idea: el Plan de apertura que se va llenando, y el
 * siguiente paso para llenarlo.
 *
 * Todos los números salen de lo capturado. Si todavía no hay dato, el cuadro
 * invita a capturarlo en vez de enseñar un cero.
 */
export function Inicio({
  state,
  level,
  trial,
  cierre = null,
  oferta = null,
  hasAlerts,
  onGo,
  onOpenPlan,
  onOpenPaywall,
  onOpenAlerts,
  onOpenProfile,
}: {
  state: ProjectState;
  level: AccessLevel;
  trial: { daysLeft: number; expired: boolean; expiresAt: number } | null;
  /** Penúltimo o último día de prueba: aviso con la fecha y hora reales. */
  cierre?: CierreDePrueba | null;
  /** El precio de quien paga durante su prueba, y el normal para tacharlo. */
  oferta?: { price: number; listPrice: number } | null;
  hasAlerts: boolean;
  onGo: (target: Target) => void;
  onOpenPlan: () => void;
  onOpenPaywall: () => void;
  onOpenAlerts: () => void;
  onOpenProfile: () => void;
}) {
  const plan = avanceDelPlan(state);
  const hueco = plan.secciones.find((s) => s.lleno < 1);
  const progress = projectProgress({
    modules: ROUTE_MODULES,
    done: state.done,
    skipped: state.skipped,
    formato: state.settings.formato,
    extraTasks: state.extraTasks,
  });
  const siguiente = progress.nextTask;
  const siguienteCerrada = siguiente ? alcanceDeModulo(level, siguiente.moduleId) === 'cerrado' : false;

  const fijos = fixedExpensesTotal(state.fixed);
  const be = breakeven({
    fixedExpenses: fijos,
    grossMargin: state.margin,
    ticket: state.ticket,
    ownerGoal: state.ownerGoal,
    hours: state.hours,
    closedOneDay: state.closedOneDay,
  });

  const aviso = avisoDePrueba(level, trial);
  const nombre = state.profile.name.trim().split(/\s+/)[0];

  return (
    <div className="mrl-measure ini" data-sonidos>
      <Chrome initial={(nombre || 'T').charAt(0)} hasAlerts={hasAlerts} onOpenAlerts={onOpenAlerts} onOpenProfile={onOpenProfile} />

      <div className="ini-hola">
        <div style={{ minWidth: 0 }}>
          <div className="ini-saludo">{nombre ? `Hola, ${nombre}` : 'Hola'}</div>
          <h1 className="ini-negocio">{state.project.name}</h1>
        </div>
        {aviso ? (
          <button type="button" className="ini-prueba" data-vencida={aviso.vencida ? 'si' : undefined} onClick={onOpenPaywall}>
            {aviso.vencida ? 'Prueba terminada' : trial ? `Prueba · ${trial.daysLeft} ${trial.daysLeft === 1 ? 'día' : 'días'}` : 'Prueba'}
            {oferta && !aviso.vencida ? (
              <span className="ini-oferta">
                Oferta <s className="ofp-tachado">{money(oferta.listPrice)}</s> <b>{money(oferta.price)}</b>
              </span>
            ) : null}
          </button>
        ) : null}
      </div>

      {cierre ? (
        <button type="button" className="ini-cierre" onClick={onOpenPaywall}>
          <b>{cierre.fase === 'ultimo' ? 'Hoy es tu último día de prueba.' : 'Tu prueba está por terminar.'}</b> Termina{' '}
          {fechaDeVencimiento(cierre.vence)}. No hay cobro automático.
          {oferta ? ` Después, el curso sube a ${money(oferta.listPrice)}.` : null}
        </button>
      ) : null}

      <section className="ini-plan" aria-label={`Tu plan de apertura: ${plan.pct}% listo`}>
        <div className="ini-plan-cab">
          <div className="ini-plan-top">
            <span>Tu plan de apertura</span>
            <strong>{plan.pct}%</strong>
            <span className="ini-barra ini-barra-total">
              <span style={{ width: `${plan.pct}%` }} />
            </span>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="ini-plan-guia" src="/inicio/guia-vamos.webp" alt="" aria-hidden />
        </div>
        <div className="ini-plan-cuerpo">
          <button type="button" className="ini-pasos" onClick={onOpenPlan} aria-label="Ver mi plan de apertura">
            {plan.secciones.map((s, k) => (
              <span key={s.n} className="ini-paso" data-lleno={s.lleno >= 1 ? 'si' : s.lleno > 0 ? 'medio' : undefined}>
                <span className="ini-paso-ico">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/inicio/paso-${k + 1}.webp`} alt="" aria-hidden />
                  {s.lleno >= 1 ? (
                    <i className="ini-paso-ok" aria-hidden>
                      <Check size={13} strokeWidth={4} />
                    </i>
                  ) : null}
                </span>
                <span className="ini-paso-n">
                  {s.n} · {s.nombre}
                </span>
                <span className="ini-barra">
                  <span style={{ width: `${Math.round(s.lleno * 100)}%` }} />
                </span>
              </span>
            ))}
          </button>
          <div className="ini-plan-pie">
            {hueco ? (
              <button type="button" className="ini-hueco" onClick={() => onGo(hueco.destino)}>
                <span>
                  Te falta: <b>{hueco.falta}</b>
                </span>
                <ChevronRight size={16} strokeWidth={2.6} />
              </button>
            ) : (
              <span className="ini-hueco-listo">Tu plan está completo.</span>
            )}
            <button type="button" className="ini-ver" onClick={onOpenPlan}>
              Ver mi plan
            </button>
          </div>
        </div>
      </section>

      {siguiente ? (
        siguienteCerrada ? (
          <button type="button" className="ini-sig" onClick={onOpenPaywall}>
            <span className="ini-sig-dibujo ini-sig-candado">
              <Lock size={22} strokeWidth={2.4} />
            </span>
            <span className="ini-sig-txt">
              <small>Terminaste lo de tu prueba</small>
              <b>Sigue con {ROUTE_MODULES.find((m) => m.id === siguiente.moduleId)?.name}</b>
            </span>
            <span className="ini-sig-btn">Desbloquear</span>
          </button>
        ) : (
          <button
            type="button"
            className="ini-sig"
            onClick={() => onGo({ tab: 'ruta', module: siguiente.moduleId, task: siguiente.key })}
          >
            <span className="ini-sig-dibujo">
              {IMAGENES_LECCIONES.has(siguiente.key) ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={`/lecciones/${siguiente.key}.webp`} alt="" width={48} height={48} />
              ) : (
                <ArrowRight size={22} />
              )}
            </span>
            <span className="ini-sig-txt">
              <small>Tu siguiente lección · {minutosDeLeccion(siguiente.title)} min</small>
              <b>{siguiente.title}</b>
            </span>
            <span className="ini-sig-btn">Seguir</span>
          </button>
        )
      ) : null}

      <div className="ini-cifras">
        {fijos > 0 ? (
          <button type="button" className="ini-cifra" data-tono="verde" onClick={() => onGo({ tab: 'numeros', view: 'equilibrio' })}>
            <small>Clientes al día para no perder</small>
            <b>
              {be.ticketsPerDay} {be.ticketsPerDay === 1 ? 'cliente' : 'clientes'}
            </b>
          </button>
        ) : (
          <button type="button" className="ini-cifra ini-cifra-invita" data-tono="verde" onClick={() => onGo({ tab: 'numeros', view: 'fijos' })}>
            <small>Clientes al día para no perder</small>
            <b>Calcúlalo</b>
          </button>
        )}
        <button type="button" className="ini-cifra" data-tono="azul" onClick={() => onGo({ tab: 'ruta' })}>
          <small>Lecciones hechas</small>
          <b>
            {progress.done} / {progress.total}
          </b>
          <small>lecciones</small>
        </button>
      </div>
    </div>
  );
}
