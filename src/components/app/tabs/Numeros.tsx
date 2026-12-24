'use client';

import { useState } from 'react';
import {
  Armchair,
  Calculator,
  Check,
  ChevronDown,
  CookingPot,
  CreditCard,
  Download,
  Droplet,
  FileText,
  Flame,
  Hammer,
  House,
  Megaphone,
  Monitor,
  Package,
  Pencil,
  PiggyBank,
  Plus,
  Refrigerator,
  Store,
  Tag,
  Users,
  Utensils,
  Wifi,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import { breakeven, conceptTotal, fixedExpensesTotal, investment, type Subconcept } from '@/domain/finance';
import { money } from '@/domain/format';
import { menuAggregates } from '@/domain/aggregates';
import { alcanceDe, type AccessLevel, type Capabilities } from '@/domain/access';
import { SoloLectura } from '@/components/app/SoloLectura';
import { AvisoDeEstimado } from '@/components/app/EtiquetaEstimado';
import type { ProjectState } from '@/domain/projectState';
import { Field } from '@/components/ui';
import { BUDGET_CONCEPTS } from '@/content/catalog';
import { Chrome } from '../inicio/Chrome';
import { Cabecera, CampoGuiado, Pesos, InterruptorGuiado, ListaDeCampos, Pasos, Portada, Sticker, Tarjeta, Tip, Volver } from '../herramientas/Piezas';
import { ColinasPie } from '../ruta/Escena';
import { InvitacionCurso } from '../numeros/InvitacionCurso';
import { PreguntaInversion } from '../PreguntaInversion';

/**
 * El presupuesto que se enseña durante la prueba: los 13 conceptos de una
 * cafetería real, con sus montos. Sale del prototipo, no está inventado.
 */
const EXAMPLE_BUDGET = BUDGET_CONCEPTS;
const EXAMPLE_BUDGET_CAP = 250000;


/**
 * Las cuatro vistas de Números.
 *
 * Se fueron «Prueba de estrés» y «Revisión de realidad»: dos módulos que
 * pedían capturar más para decir algo, en una pantalla cuyo trabajo es
 * contestar «¿esto me va a dar de comer?». Lo que la persona capturó ahí
 * —lugares, pedidos por hora, horas semanales— sigue guardado; sólo dejó de
 * tener pantalla.
 */
export type NumbersView = 'home' | 'presupuesto' | 'fijos' | 'equilibrio';

/** Números: inversión, gastos fijos y punto de equilibrio (README § 1.8). */
export function Numeros({
  state,
  view,
  level,
  can,
  formOpen,
  onChangeView,
  onPatch,
  onOpenPaywall,
  onPrint,
  onFlash,
  onOpenProfile,
  onOpenAlerts,
  onIrACosteador,
  hasAlerts,
  precio = null,
  precioNormal = null,
}: {
  state: ProjectState;
  view: NumbersView;
  level: AccessLevel;
  can: Capabilities;
  formOpen: boolean;
  onChangeView: (view: NumbersView) => void;
  onPatch: (patch: Partial<ProjectState>) => void;
  onOpenPaywall: () => void;
  onPrint: () => void;
  onFlash: (message: string) => void;
  onOpenProfile: () => void;
  onOpenAlerts: () => void;
  /** «Pon precio a tus platillos»: la otra mitad de Mis números. */
  onIrACosteador: () => void;
  /** Hay una alerta que merece el punto naranja de la campana. */
  hasAlerts: boolean;
  /** Pesos, del panel vía el entitlement. */
  precio?: number | null;
  /** El normal, si le toca la oferta de la prueba. */
  precioNormal?: number | null;
}) {
  /** Cuántos valores de ese grupo siguen siendo estimación. */
  const estimadosDe = (grupo: string) => state.estimados.filter((r) => r.startsWith(`${grupo}:`)).length;
  const sello = state.selloEstimado ?? '';

  const volver = () => onChangeView('home');
  /** Solo en prueba y con una cuenta suya hecha: la invitación al curso. */
  const enPrueba = level !== 'licencia';
  const invitar = (clientes?: number | null) =>
    enPrueba ? (
      <div style={{ padding: '0 20px 24px' }}>
        <InvitacionCurso clientes={clientes} precio={precio} precioNormal={precioNormal} onVerCurso={onOpenPaywall} onSeguir={volver} />
      </div>
    ) : null;

  /*
    Lo que tiene para invertir se le pregunta al entrar, una sola vez: si cierra
    con la tacha no vuelve a salir sola, y en Presupuesto queda «Falta información».
  */
  const puedePreguntar = can.alcances['numeros:presupuesto'] === 'abierto';
  const [preguntando, setPreguntando] = useState(
    () => puedePreguntar && state.project.budgetCap <= 0 && !state.settings.preguntaInversionCerrada,
  );
  const pregunta = preguntando ? (
    <PreguntaInversion
      onGuardar={(monto) => {
        onPatch({ project: { ...state.project, budgetCap: monto } });
        setPreguntando(false);
        onFlash('Guardado');
      }}
      onCerrar={() => {
        setPreguntando(false);
        if (!state.settings.preguntaInversionCerrada) onPatch({ settings: { ...state.settings, preguntaInversionCerrada: true } });
      }}
    />
  ) : null;

  if (view === 'presupuesto') {
    // Durante la prueba el presupuesto NO lleva candado: se ve completo, con
    // los 13 conceptos de un caso real, y sólo no se puede editar. Es el
    // bloqueo que mejor convierte y por eso se muestra en vez de esconderse.
    return (
      <>
      <div style={{ padding: '0 20px' }}>
        <AvisoDeEstimado sello={sello} cuantos={estimadosDe('presupuesto')} />
      </div>
      <Budget
        state={state}
        formOpen={formOpen}
        readOnly={can.alcances['numeros:presupuesto'] !== 'abierto'}
        onBack={volver}
        onPatch={onPatch}
        onFlash={onFlash}
        onOpenPaywall={onOpenPaywall}
        onDecirInversion={() => setPreguntando(true)}
      />
      {pregunta}
      {can.alcances['numeros:presupuesto'] === 'abierto' &&
      investment({ concepts: state.budget, subconcepts: state.budgetSub, budgetCap: state.project.budgetCap }).total > 0
        ? invitar()
        : null}
      </>
    );
  }

  if (view === 'fijos') {
    return (
      <>
      {/*
        El regreso va FUERA del bloque de sólo lectura: dentro caería en el
        subárbol `inert`, que quita clics y foco de teclado, y en prueba la
        persona se quedaba sin poder volver más que con el botón del sistema.
      */}
      <div className="mrl-measure" style={{ padding: '0 20px' }}>
        <Portada titulo="Gastos fijos" dibujo="mes" onBack={volver} />
      </div>
      <SoloLectura
        activo={alcanceDe(level, 'numeros:fijos') !== 'abierto'}
        level={level}
        onOpenPaywall={onOpenPaywall}
      >
        <>
          <div style={{ padding: '0 20px' }}>
            <AvisoDeEstimado sello={sello} cuantos={estimadosDe('fijos')} />
          </div>
          <FixedExpenses state={state} onPatch={onPatch} />
        </>
      </SoloLectura>
      </>
    );
  }

  if (view === 'equilibrio') {
    return (
      <>
      <div className="mrl-measure" style={{ padding: '10px 20px 0' }}>
        <Volver label="Cuentas claras" onClick={volver} />
      </div>
      <SoloLectura
        activo={alcanceDe(level, 'numeros:equilibrio') !== 'abierto'}
        level={level}
        onOpenPaywall={onOpenPaywall}
      >
        <Breakeven state={state} onIrAGastos={() => onChangeView('fijos')} onPatch={onPatch} />
      </SoloLectura>
      {alcanceDe(level, 'numeros:equilibrio') === 'abierto' && fixedExpensesTotal(state.fixed) > 0
        ? invitar(
            breakeven({
              fixedExpenses: fixedExpensesTotal(state.fixed),
              grossMargin: state.margin,
              ticket: state.ticket,
              ownerGoal: state.ownerGoal,
              hours: state.hours,
              closedOneDay: state.closedOneDay,
            }).ticketsPerDay,
          )
        : null}
      </>
    );
  }

  const fixed = fixedExpensesTotal(state.fixed);
  const invest = investment({
    concepts: state.budget,
    subconcepts: state.budgetSub,
    budgetCap: state.project.budgetCap,
  });

  return (
    <>
    {pregunta}
    <div className="mrl-measure hz-pagina mn-pagina">
      <Chrome
        initial={(state.profile.name || 'T').trim().slice(0, 1).toUpperCase()}
        hasAlerts={hasAlerts}
        onOpenAlerts={onOpenAlerts}
        onOpenProfile={onOpenProfile}
      />

      <MisNumerosPanel
        state={state}
        fixed={fixed}
        invest={invest.total}
        muestraInversion={can.muestraCifrasDeInversion}
        onVer={onChangeView}
        onCosteador={onIrACosteador}
        onResumen={() => (alcanceDe(level, 'numeros:resumen') === 'abierto' ? onPrint() : onOpenPaywall())}
      />
    </div>
    </>
  );
}

/** Icono y explicación de cada concepto de apertura (por su llave del catálogo). */
const CONCEPTO_DE_APERTURA: Record<string, [LucideIcon, string, string]> = {
  renta: [Store, '#e8a21a', 'Renta, depósito y adelantos.'],
  obra: [Hammer, '#b9772d', 'Obra, pintura e instalaciones.'],
  cocina: [CookingPot, '#d9822b', 'Estufa, plancha, freidora y campana.'],
  refri: [Refrigerator, '#4f8fc0', 'Refrigeradores y congeladores.'],
  mob: [Armchair, '#c58a2a', 'Mesas, sillas y área de servicio.'],
  uten: [Utensils, '#8a6f4d', 'Ollas, sartenes, platos y vasos.'],
  inv: [Package, '#c58a2a', 'Ingredientes y desechables para empezar.'],
  permisos: [FileText, '#5b5348', 'Licencias y trámites.'],
  mkt: [Megaphone, '#e2632b', 'Letrero, volantes y anuncios.'],
  pos: [CreditCard, '#4f8fc0', 'Caja, terminal y sistema de cobro.'],
  nomina: [Users, '#e2862b', 'Sueldos del primer mes.'],
  fondo: [PiggyBank, '#d96a8a', 'Por si las ventas tardan en llegar.'],
  otros: [Tag, '#8a8478', 'Lo que no entra en lo demás.'],
};

/** Icono y pista de cada gasto del mes. */
const GASTO_DEL_MES: Record<string, [LucideIcon, string, string]> = {
  renta: [House, '#e8a21a', 'Lo que pagas por tu local.'],
  nomina: [Users, '#e2862b', 'Pagos de tu equipo.'],
  luz: [Zap, '#f0b415', 'Tu consumo mensual de CFE.'],
  gas: [Flame, '#e5532b', 'Para cocina y operación.'],
  internet: [Wifi, '#2b2b2b', 'Para pedidos, redes y caja.'],
  agua: [Droplet, '#3d8fd6', 'Consumo del local.'],
  software: [Monitor, '#4f8fc0', 'Sistema de caja, apps y suscripciones.'],
  conta: [Calculator, '#5b5348', 'Tu contador o despacho.'],
  mkt: [Megaphone, '#e2632b', 'Anuncios y publicidad del mes.'],
  otros: [Tag, '#8a8478', 'Lo que no entra en lo demás.'],
};

const soloNumero = (v: string) => Number(v.replace(/[^0-9.]/g, '')) || 0;

function Budget({
  state,
  formOpen,
  onBack,
  onPatch,
  onFlash,
  readOnly = false,
  onOpenPaywall,
  onDecirInversion,
}: {
  state: ProjectState;
  formOpen: boolean;
  onBack: () => void;
  onPatch: (patch: Partial<ProjectState>) => void;
  onFlash: (message: string) => void;
  /** En prueba: se ve el ejemplo completo pero no se puede capturar. */
  readOnly?: boolean;
  onOpenPaywall?: () => void;
  /** Abre la pregunta de cuánto tiene para invertir. */
  onDecirInversion: () => void;
}) {
  const [open, setOpen] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(formOpen);
  const [label, setLabel] = useState('');
  const [amount, setAmount] = useState('');

  // En solo lectura se enseñan los 13 conceptos de la cafetería de ejemplo,
  // no el presupuesto vacío del usuario: así se ve de qué se trata.
  const concepts = readOnly ? EXAMPLE_BUDGET : state.budget;
  const subconcepts = readOnly ? {} : state.budgetSub;
  const budgetCap = readOnly ? EXAMPLE_BUDGET_CAP : state.project.budgetCap;

  const result = investment({ concepts, subconcepts, budgetCap });
  /* La barra mide lo que ya tienes contra lo que necesitas. */
  const cubierto = result.total > 0 ? Math.min(100, (result.budgetCap / result.total) * 100) : 0;

  const setAmountFor = (key: string, value: number) =>
    onPatch({ budget: state.budget.map((c) => (c.key === key ? { ...c, amount: value } : c)) });

  const setSubconcepts = (key: string, subs: Subconcept[]) =>
    onPatch({ budgetSub: { ...state.budgetSub, [key]: subs } });

  return (
    <div className="mrl-measure hz-pagina" style={{ paddingTop: 0 }}>
      <Portada titulo="Presupuesto" dibujo="puesto" onBack={onBack} />
      <p className="hz-intro">Calcula toda la inversión inicial de tu negocio.</p>

      <div className="hz-total">
        <Sticker n="monedas" size={58} />
        <div>
          <small>Inversión total estimada</small>
          <strong>{money(result.total)}</strong>
        </div>
      </div>

      <div className="hz-meta">
        <div className="hz-meta-fila">
          <span>Lo que tienes para invertir</span>
          {readOnly ? (
            <b>{money(result.budgetCap)}</b>
          ) : (
            <button type="button" className="hz-inversion" data-falta={result.budgetCap <= 0 ? 'si' : undefined} onClick={onDecirInversion}>
              {result.budgetCap > 0 ? money(result.budgetCap) : 'Falta información'}
              <Pencil size={15} strokeWidth={2.6} aria-hidden />
            </button>
          )}
        </div>
        {/* Sólo se compara cuando están los dos datos: lo que cuesta y lo que tiene. */}
        {result.total > 0 && result.budgetCap > 0 ? (
          <>
            <div className="hz-barra" aria-hidden>
              <span style={{ width: `${cubierto}%` }} />
            </div>
            <div className="hz-aviso" data-tono={result.exceeded ? 'falta' : undefined}>
              <Check size={16} strokeWidth={3} aria-hidden />{' '}
              {result.exceeded ? `Te falta ${money(Math.abs(result.difference))} para completar.` : `Te alcanza y te sobran ${money(result.difference)}.`}
            </div>
          </>
        ) : (
          <div className="hz-aviso" data-tono="falta">
            {result.total <= 0
              ? 'Toca un concepto y escribe cuánto te cuesta. Tu total se suma solo.'
              : 'Dinos cuánto tienes para invertir y aquí verás si te alcanza.'}
          </div>
        )}
      </div>

      {readOnly ? (
        <div className="hz-tip" style={{ display: 'block' }}>
          <p>
            <b>Vista de ejemplo:</b> una cafetería de 45 m² en zona de oficinas, con sus 13 conceptos. Con el pago
            único capturas los tuyos y los desglosas por partes.
          </p>
          {onOpenPaywall ? (
            <button type="button" className="hz-boton-negro" onClick={onOpenPaywall}>
              Capturar mis propios números
            </button>
          ) : null}
        </div>
      ) : null}

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 8 }}>
        {concepts.map((concept) => {
          const subs = subconcepts[concept.key] ?? [];
          const total = conceptTotal(concept.amount, subs);
          const isOpen = open === concept.key;
          const [Ico, color, pista] = CONCEPTO_DE_APERTURA[concept.key] ?? [Tag, '#8a8478', 'Concepto que agregaste tú.'];

          return (
            <div key={concept.key} className="hz-concepto">
              <button type="button" className="hz-concepto-cab" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : concept.key)}>
                <Ico size={30} strokeWidth={2} color={color} fill={`${color}33`} aria-hidden />
                <span className="hz-concepto-txt">
                  <b>{concept.label}</b>
                  <small>{pista}</small>
                </span>
                <span className="hz-concepto-monto">{money(total)}</span>
                <ChevronDown size={18} strokeWidth={2.8} aria-hidden style={{ flex: 'none', transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform .2s' }} />
              </button>

              {isOpen ? (
                <div className="hz-concepto-cuerpo">
                  {!subs.length && !readOnly ? (
                    <label className="hz-sub">
                      <span style={{ flex: 1, fontSize: 13.5, fontWeight: 700 }}>¿Cuánto vas a gastar en esto?</span>
                      <span className="hz-input" style={{ width: 130, flex: 'none', borderRadius: 12 }}>
                        <i>$</i>
                        <input
                          inputMode="decimal"
                          value={concept.amount || ''}
                          onChange={(e) => setAmountFor(concept.key, soloNumero(e.target.value))}
                          aria-label={concept.label}
                          placeholder="0"
                          style={{ textAlign: 'right' }}
                        />
                      </span>
                    </label>
                  ) : null}
                  {subs.map((sub) => (
                    <div key={sub.id} className="hz-sub">
                      <input
                        value={sub.label}
                        style={{ flex: 1 }}
                        onChange={(e) => setSubconcepts(concept.key, subs.map((x) => (x.id === sub.id ? { ...x, label: e.target.value } : x)))}
                        aria-label="Nombre de la parte"
                      />
                      <input
                        inputMode="decimal"
                        value={sub.amount || ''}
                        style={{ width: 104, textAlign: 'right' }}
                        onChange={(e) => setSubconcepts(concept.key, subs.map((x) => (x.id === sub.id ? { ...x, amount: soloNumero(e.target.value) } : x)))}
                        aria-label="Monto de la parte"
                      />
                      <button type="button" className="hz-sub-quitar" onClick={() => setSubconcepts(concept.key, subs.filter((x) => x.id !== sub.id))} aria-label="Quitar esta parte">
                        ×
                      </button>
                    </div>
                  ))}
                  {readOnly ? (
                    <small style={{ fontSize: 12.5, color: 'var(--color-text-2)' }}>
                      Cada concepto se puede desglosar por partes. Con el pago único capturas las tuyas.
                    </small>
                  ) : (
                    <button
                      type="button"
                      className="hz-boton-blanco"
                      style={{ fontSize: 14, minHeight: 44, borderWidth: 1.5 }}
                      onClick={() => setSubconcepts(concept.key, [...subs, { id: `s${Date.now()}`, label: 'Nueva parte', amount: 0 }])}
                    >
                      <Plus size={16} strokeWidth={3} aria-hidden /> Desglosar en partes
                    </button>
                  )}
                  {subs.length ? (
                    <small style={{ fontSize: 12, color: 'var(--color-text-2)' }}>Con partes, el monto del concepto es la suma de todas.</small>
                  ) : null}
                  {concept.custom ? (
                    <button type="button" className="hz-boton-blanco" style={{ fontSize: 14, minHeight: 44, borderWidth: 1.5, color: '#b3261e', borderColor: '#e7c2bd' }} onClick={() => onPatch({ budget: state.budget.filter((c) => c.key !== concept.key) })}>
                      Quitar este concepto
                    </button>
                  ) : null}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>

      {readOnly ? null : showForm ? (
        <Tarjeta>
          <div style={{ display: 'grid', gap: 12, padding: '12px 0' }}>
            <b style={{ fontFamily: 'var(--font-heading)', fontSize: 17 }}>Agregar concepto</b>
            <Field label="¿Qué es?" value={label} onChange={setLabel} placeholder="Ej. Letrero luminoso" />
            <Field label="¿Cuánto cuesta?" prefix="$" value={amount} onChange={setAmount} inputMode="decimal" placeholder="0" />
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10 }}>
              <button type="button" className="hz-boton-blanco" style={{ minHeight: 44 }} onClick={() => setShowForm(false)}>
                Cancelar
              </button>
              <button
                type="button"
                className="hz-boton-amarillo"
                style={{ minHeight: 44 }}
                disabled={!label.trim()}
                onClick={() => {
                  onPatch({
                    budget: [...state.budget, { key: `x${Date.now()}`, label: label.trim(), amount: soloNumero(amount), custom: true }],
                  });
                  setLabel('');
                  setAmount('');
                  setShowForm(false);
                  onFlash('Concepto agregado');
                }}
              >
                Agregar
              </button>
            </div>
          </div>
        </Tarjeta>
      ) : (
        <button type="button" className="hz-boton-amarillo" onClick={() => setShowForm(true)}>
          <Plus size={20} strokeWidth={3} aria-hidden /> Agregar concepto
        </button>
      )}

      <Tip>
        deja al menos {money(result.suggestedEmergencyFund)} (10% del total) como fondo de emergencia: los primeros tres
        meses casi nunca venden lo proyectado.
      </Tip>
      <ColinasPie />
    </div>
  );
}

function FixedExpenses({
  state,
  onPatch,
}: {
  state: ProjectState;
  onPatch: (patch: Partial<ProjectState>) => void;
}) {
  const total = fixedExpensesTotal(state.fixed);
  const perDay = total / 30;

  return (
    <div className="mrl-measure hz-pagina" style={{ paddingTop: 4 }}>
      <p className="hz-intro">Registra tus gastos fijos para saber cuánto necesitas vender.</p>

      <div className="hz-total hz-total-doble">
        <div>
          <Sticker n="monedas" size={44} />
          <span>
            <small>Total al mes</small>
            <strong>{money(total)}</strong>
          </span>
        </div>
        <div>
          <Sticker n="dias" size={36} />
          <span>
            <small>Por día</small>
            <strong>{money(perDay)}</strong>
          </span>
        </div>
      </div>

      <div className="hz-gastos">
        {state.fixed.map((concept) => {
          const [Ico, color, pista] = GASTO_DEL_MES[concept.key] ?? [Tag, '#8a8478', 'Gasto que agregaste tú.'];
          return (
            <label key={concept.key} className="hz-gasto">
              <Ico size={26} strokeWidth={2.2} color={color} fill={`${color}33`} aria-hidden />
              <span className="hz-concepto-txt">
                <b>{concept.label}</b>
                <small>{pista}</small>
              </span>
              <Pesos
                label={concept.label}
                value={concept.amount}
                onChange={(v) => onPatch({ fixed: state.fixed.map((c) => (c.key === concept.key ? { ...c, amount: v } : c)) })}
              />
            </label>
          );
        })}
      </div>

      <Tip>Usa un promedio de tus últimos recibos o el costo del contrato.</Tip>
      <ColinasPie />
    </div>
  );
}

function Breakeven({
  state,
  onIrAGastos,
  onPatch,
}: {
  state: ProjectState;
  onIrAGastos: () => void;
  onPatch: (patch: Partial<ProjectState>) => void;
}) {
  const fixed = fixedExpensesTotal(state.fixed);
  const be = breakeven({
    fixedExpenses: fixed,
    grossMargin: state.margin,
    ticket: state.ticket,
    ownerGoal: state.ownerGoal,
    hours: state.hours,
    closedOneDay: state.closedOneDay,
  });
  const suggested = menuAggregates(state.dishes, { subrecipes: state.subrecipes }).suggestedMargin;

  const metas = state.ownerGoal > 0;
  const datos = fixed > 0;
  const irA = (id: string) => () => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'center' });

  return (
    <div className="mrl-measure hz-pagina" style={{ paddingTop: 4 }}>
      <Cabecera
        sticker="clientes"
        titulo="Punto de equilibrio"
        bajada="Te ayuda a saber cuántos clientes necesitas para cubrir tus gastos y cuánto vender para llegar a tu meta."
        adorno="pl-taco"
      />

      <Pasos
        pasos={[
          { label: 'Tus metas', estado: metas ? 'hecho' : 'activo', onClick: irA('hz-metas') },
          { label: 'Tus datos', estado: datos ? 'hecho' : metas ? 'activo' : 'pendiente', onClick: onIrAGastos },
          { label: 'Resultado', estado: metas && datos ? 'activo' : 'pendiente', onClick: irA('hz-resultado') },
        ]}
      />

      <section className="hz-resultado" id="hz-resultado">
        <div className="hz-resultado-cols">
          <div>
            <small>Para no perder:</small>
            <strong>{be.ticketsPerDay}</strong>
            <em>clientes al día</em>
          </div>
          <div>
            <small>Para ganar {money(state.ownerGoal)} al mes:</small>
            <strong>{be.goalTicketsPerDay}</strong>
            <em>clientes al día</em>
          </div>
        </div>
        <span className="hz-destello" aria-hidden />
        {datos ? (
          <p>
            Eso es más o menos <b>1 cliente cada {be.minutesBetweenCustomers} minutos</b> en un turno de {state.hours}{' '}
            horas.
          </p>
        ) : (
          <>
            <p>Todavía no anotas lo que pagas cada mes, así que aún no cuenta tu renta ni tus sueldos.</p>
            <button type="button" className="hz-boton-negro" onClick={onIrAGastos}>
              Anotar lo que pago cada mes
            </button>
          </>
        )}
      </section>

      <ListaDeCampos>
        <div id="hz-metas">
          <CampoGuiado
            sticker="monedas"
            label="¿Cuánto quieres ganar tú al mes?"
            pista="Escribe lo que te gustaría llevarte a casa."
            value={state.ownerGoal}
            onChange={(v) => onPatch({ ownerGoal: v })}
          />
        </div>
        <CampoGuiado
          sticker="reloj"
          label="¿Cuántas horas abres al día?"
          pista="Cuenta solo las horas en que vendes."
          value={state.hours}
          onChange={(v) => onPatch({ hours: Math.max(1, Math.min(24, v || 8)) })}
        />
        <InterruptorGuiado
          sticker="dias"
          label="Cierro un día a la semana"
          pista={`Trabajas ${be.days} días al mes.`}
          checked={state.closedOneDay}
          onChange={(v) => onPatch({ closedOneDay: v })}
        />
        <CampoGuiado
          sticker="ticket"
          label="Gasto promedio por cliente"
          pista={`Ejemplo: si un cliente gasta $120 en promedio, escribe 120.`}
          prefijo="$"
          value={state.ticket}
          onChange={(v) => onPatch({ ticket: Math.max(1, v || 1) })}
        />
        <CampoGuiado
          sticker="calculadora"
          label="¿Cuánto te queda de cada venta?"
          pista={
            suggested !== null
              ? `Lo que queda después de pagar ingredientes. Con tus platillos te queda ${suggested}%.`
              : 'Lo que queda después de pagar ingredientes. En comida suele andar entre 60% y 70%.'
          }
          sufijo="%"
          value={state.margin}
          onChange={(v) => onPatch({ margin: Math.max(1, Math.min(95, v || 1)) })}
        />
      </ListaDeCampos>
    </div>
  );
}

/**
 * Portada de Mis números al estilo Duolingo (propuesta de ChatGPT): un panel
 * verde con el avance de los tres cálculos, las tarjetas con el resultado a la
 * vista y el resumen para socio o banco. Los dibujos son de ChatGPT.
 *
 * Las cifras salen de lo que la persona capturó; sin dato, no se pone cifra.
 */
function MisNumerosPanel({
  state,
  fixed,
  invest,
  muestraInversion,
  onVer,
  onCosteador,
  onResumen,
}: {
  state: ProjectState;
  fixed: number;
  invest: number;
  muestraInversion: boolean;
  onVer: (view: NumbersView) => void;
  onCosteador: () => void;
  onResumen: () => void;
}) {
  const be = breakeven({
    fixedExpenses: fixed,
    grossMargin: state.margin,
    ticket: state.ticket,
    ownerGoal: state.ownerGoal,
    hours: state.hours,
    closedOneDay: state.closedOneDay,
  });
  const listos = { presupuesto: invest > 0, fijos: fixed > 0, equilibrio: fixed > 0 && state.ownerGoal > 0 };
  const n = Object.values(listos).filter(Boolean).length;
  const titulo = n === 3 ? '¡Ya conoces tus números!' : n === 2 ? '¡Ya casi terminas!' : n === 1 ? '¡Vas muy bien!' : 'Empecemos con tus números';

  return (
    <div className="mn">
      <h1 className="mn-h1">Mis números</h1>

      <div className="mn-seg" role="group" aria-label="Mis números">
        <button type="button" aria-pressed="true">Cuentas claras</button>
        <button type="button" aria-pressed="false" onClick={onCosteador}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/numeros/taco.webp" alt="" aria-hidden />
          Pon precio a tus platillos
        </button>
      </div>

      <section className="mn-panel" aria-label="Tu avance">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/numeros/guia.webp" alt="" className="mn-panel-guia" />
        <div className="mn-panel-txt">
          <b>{titulo}</b>
          <span>{n === 1 ? '1 de 3 cálculos listo' : `${n} de 3 cálculos listos`}</span>
          <span className="mn-panel-barra" aria-hidden>
            <span style={{ width: `${Math.round((n / 3) * 100)}%` }} />
          </span>
        </div>
      </section>

      <div className="mn-par">
        <button type="button" className="mn-tarjeta" data-tono="amarillo" onClick={() => onVer('presupuesto')}>
          {listos.presupuesto ? <span className="mn-ok" aria-label="Listo"><Check size={14} strokeWidth={4} /></span> : null}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/numeros/presupuesto.webp" alt="" aria-hidden />
          <b>Presupuesto</b>
          {listos.presupuesto && muestraInversion ? <strong>{money(invest)}</strong> : <span className="mn-falta">Por calcular</span>}
          <small>Para abrir</small>
        </button>
        <button type="button" className="mn-tarjeta" data-tono="azul" onClick={() => onVer('fijos')}>
          {listos.fijos ? <span className="mn-ok" aria-label="Listo"><Check size={14} strokeWidth={4} /></span> : null}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/numeros/gastos.webp" alt="" aria-hidden />
          <b>Gastos fijos</b>
          {listos.fijos ? <strong>{money(fixed)}</strong> : <span className="mn-falta">Por calcular</span>}
          <small>Al mes</small>
        </button>
      </div>

      <button type="button" className="mn-ancha" data-listo={listos.equilibrio ? 'si' : undefined} onClick={() => onVer('equilibrio')}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/numeros/equilibrio.webp" alt="" aria-hidden />
        <span className="mn-ancha-txt">
          <b>Punto de equilibrio</b>
          {listos.equilibrio ? (
            <>
              <strong>{be.goalTicketsPerDay} clientes</strong>
              <small>al día para tu meta</small>
            </>
          ) : (
            <>
              <small>¿Cuántos clientes necesitas al día?</small>
              <span className="mn-cta">Calcular ahora →</span>
            </>
          )}
        </span>
        {listos.equilibrio ? <span className="mn-ok" aria-label="Listo"><Check size={14} strokeWidth={4} /></span> : null}
      </button>

      <button type="button" className="mn-fila" onClick={onResumen}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/numeros/resumen.webp" alt="" aria-hidden />
        <span>
          <b>Resumen para socio o banco</b>
          <small>Descargar PDF</small>
        </span>
        <Download size={22} strokeWidth={2.6} aria-hidden />
      </button>
    </div>
  );
}

