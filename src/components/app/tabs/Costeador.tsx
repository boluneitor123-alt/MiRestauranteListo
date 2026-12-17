'use client';

import { useState } from 'react';
import { ChevronRight, Lightbulb, Lock, Plus, Search } from 'lucide-react';
import { dishMetrics, type DishMetrics } from '@/domain/costing';
import { menuAggregates } from '@/domain/aggregates';
import { subrecipeUnitCost, subrecipeBatchCost } from '@/domain/costing';
import {
  ANCHOR_MAX,
  matchesSemaphoreFilter,
  semaphoreLevel,
  semaphoreVerdict,
  type SemaphoreFilter,
} from '@/domain/semaphore';
import { money, money2, pct } from '@/domain/format';
import { alcanceDe, avisoDeTope, sePuedeGuardarOtro, type AccessLevel } from '@/domain/access';
import type { Capabilities } from '@/domain/access';
import type { ProjectState } from '@/domain/projectState';
import type { Dish } from '@/domain/types';
import { Cabecera, Sticker, Volver, dibujoDePlatillo } from '@/components/app/herramientas/Piezas';
import { ColinasPie } from '@/components/app/ruta/Escena';
import { Button, Card, EmptyState, H, Muted, RADIUS, Row } from '@/components/ui';
import { PlanDeAccion, PlanTeaser } from '@/components/app/costeador/PlanDeAccion';

export type CostView = 'platillos' | 'menu' | 'subrecetas';

/** Costeador de Platillos: vistas Platillos · Mi Menú · Sub-recetas (README § 1.7). */
export function Costeador({
  state,
  view,
  level,
  can,
  onChangeView,
  onOpenDish,
  onNewDish,
  onOpenSubrecipe,
  onNewSubrecipe,
  onOpenPaywall,
  onUpdate,
  onFlash,
  onOpenProfile,
  onOpenAlerts,
  onOpenProject,
  onOpenGuide,
  onVolver,
  hasAlerts,
}: {
  state: ProjectState;
  view: CostView;
  level: AccessLevel;
  can: Capabilities;
  onChangeView: (view: CostView) => void;
  onOpenDish: (id: string) => void;
  onNewDish: () => void;
  onOpenSubrecipe: (id: string) => void;
  onNewSubrecipe: () => void;
  onOpenPaywall: () => void;
  onUpdate: (fn: (s: ProjectState) => ProjectState) => void;
  onFlash: (message: string) => void;
  onOpenProfile: () => void;
  onOpenAlerts: () => void;
  /** Abre los datos del proyecto desde el rótulo del encabezado. */
  onOpenProject: () => void;
  /** Abre las preguntas frecuentes, que son la guía del costeo. */
  onOpenGuide: () => void;
  /** «← Mis números». */
  onVolver: () => void;
  /** Hay una alerta que merece el punto naranja de la campana. */
  hasAlerts: boolean;
}) {
  const [query, setQuery] = useState('');
  const [colorFilter, setColorFilter] = useState<SemaphoreFilter>('todos');

  const ctx = { subrecipes: state.subrecipes };

  const rows = state.dishes
    .map((dish) => ({ dish, metrics: dishMetrics(dish, ctx, { targetFoodCost: state.fcTarget }) }))
    .filter((row) => (query ? row.dish.name.toLowerCase().includes(query.toLowerCase()) : true))
    .filter((row) => matchesSemaphoreFilter(row.metrics.foodCostRounded, colorFilter));

  const limitNotice = avisoDeTope(level, 'platillos', state.dishes.length);
  const puedeCrear = alcanceDe(level, 'costeador:platillos') === 'abierto';
  const nuevo = () => (sePuedeGuardarOtro(level, 'platillos', state.dishes.length) ? onNewDish() : onOpenPaywall());

  return (
    <div className="mrl-measure hz-pagina" style={{ paddingTop: 10 }}>
      <Volver label="Mis números" onClick={onVolver} />

      <Cabecera
        sticker="pl-taco"
        titulo="Pon precio a tus platillos"
        bajada="Aquí ves cuánto te cuesta cada platillo y cuánto te conviene cobrar."
        adorno="calculadora"
      />

      <div className="hz-como">
        <Sticker n="ticket" size={30} />
        <p>
          <b>Paso 1:</b> elige un platillo. <b>Paso 2:</b> agrega ingredientes. <b>Paso 3:</b> te sugiero un precio.
        </p>
      </div>

      <div className="hz-tabs" role="group" aria-label="Pon precio a tus platillos">
        {(
          [
            ['platillos', 'Mis platillos'],
            ['menu', 'Mi menú'],
            ['subrecetas', 'Bases y salsas'],
          ] as Array<[CostView, string]>
        ).map(([id, label]) => (
          <button key={id} type="button" aria-pressed={view === id} onClick={() => onChangeView(id)}>
            {label}
          </button>
        ))}
      </div>

      {view === 'platillos' ? (
        <>
          {/*
            Con la prueba vencida el botón no aparece. Antes se quedaba y llevaba
            al pago: ofrecer crear algo que no se va a poder guardar es una
            promesa que la app no cumple.
          */}
          {puedeCrear ? (
            <button type="button" className="hz-boton-amarillo" onClick={nuevo}>
              <Plus size={20} strokeWidth={3} aria-hidden /> Nuevo platillo
            </button>
          ) : null}

          {limitNotice ? (
            <div className="hz-prueba">
              <b>Tu periodo de prueba</b>
              <small>{limitNotice}</small>
              <button type="button" onClick={onOpenPaywall}>
                Desbloquear todos los platillos →
              </button>
            </div>
          ) : null}

          {state.dishes.length ? (
            <>
              <label className="hz-buscar">
                <Search size={18} strokeWidth={2.6} aria-hidden />
                <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar un platillo..." aria-label="Buscar un platillo" />
              </label>

              <div className="hz-filtros" role="group" aria-label="Filtrar por cómo va el precio">
                {(
                  [
                    ['todos', 'Todos', ''],
                    ['saludable', 'Bien', COLOR_DE_ESTADO.saludable],
                    ['revisar', 'Revisar', COLOR_DE_ESTADO.revisar],
                    ['peligroso', 'Peligro', COLOR_DE_ESTADO.peligroso],
                  ] as Array<[SemaphoreFilter, string, string]>
                ).map(([id, label, color]) => (
                  <button key={id} type="button" aria-pressed={colorFilter === id} onClick={() => setColorFilter(id)}>
                    {color ? <span className="hz-punto" style={{ background: color }} /> : null}
                    {label}
                  </button>
                ))}
              </div>
            </>
          ) : null}

          {/* El potencial de la carta se anuncia aquí y se abre en Mi menú. */}
          {alcanceDe(level, 'costeador:menu') !== 'cerrado' ? <PlanTeaser state={state} onOpen={() => onChangeView('menu')} /> : null}

          {rows.length ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 10 }}>
              {rows.map(({ dish, metrics }) => (
                <TarjetaDePlatillo key={dish.id} dish={dish} metrics={metrics} onOpen={() => onOpenDish(dish.id)} />
              ))}
              <TipDelAncla rows={rows} />
            </div>
          ) : query ? (
            <EmptyState
              title={`Nada se llama "${query}"`}
              body="Revisa cómo lo escribiste o limpia la búsqueda."
              action={<Button variant="secondary" height={44} onClick={() => setQuery('')}>Limpiar</Button>}
            />
          ) : state.dishes.length ? (
            <EmptyState title="Ningún platillo cae en ese filtro" body="Cambia el filtro para ver el resto de tu carta." />
          ) : (
            <EmptyState
              title="Todavía no le pones precio a nada"
              body="Empieza por tus platillos estrella: son los que van a mover tu venta."
              action={puedeCrear ? <Button height={44} onClick={onNewDish}>Ponerle precio a mi primer platillo</Button> : undefined}
            />
          )}
        </>
      ) : null}

      {view === 'menu' ? (
        alcanceDe(level, 'costeador:menu') !== 'cerrado' ? (
          <>
            <PlanDeAccion state={state} onUpdate={onUpdate} onFlash={onFlash} />
            <H size={19} style={{ marginTop: 8 }}>
              Tu carta al detalle
            </H>
            <MenuKpis state={state} />
          </>
        ) : (
          <LockedView
            title="Mi menú se abre con el pago único"
            body="Tu carta completa: cuánto se va en ingredientes, cuánto te queda en promedio y la sugerencia de cómo acomodarla."
            onOpenPaywall={onOpenPaywall}
          />
        )
      ) : null}

      {view === 'subrecetas' ? <SubrecipeList state={state} level={level} onOpen={onOpenSubrecipe} onNew={onNewSubrecipe} /> : null}
      <ColinasPie />
    </div>
  );
}

const COLOR_DE_ESTADO = {
  saludable: '#3fa34d',
  revisar: '#e0a106',
  peligroso: '#d4442c',
  'sin-precio': '#9a958c',
} as const;
const NOMBRE_DE_ESTADO = { saludable: 'Bien', revisar: 'Revisar', peligroso: 'Peligro', 'sin-precio': 'Sin precio' } as const;

/** Un platillo en la lista: su dibujo, su nombre con el punto de cómo va y las tres cifras que importan. */
function TarjetaDePlatillo({ dish, metrics, onOpen }: { dish: Dish; metrics: DishMetrics; onOpen: () => void }) {
  const nivel = semaphoreLevel(metrics.foodCostRounded);
  const teDeja = metrics.suggestedPrice - metrics.costPerPortion;
  return (
    <button type="button" className="hz-platillo" onClick={onOpen} aria-label={`${dish.name}: ${NOMBRE_DE_ESTADO[nivel]}`}>
      <Sticker n={dibujoDePlatillo(dish.name, dish.section)} size={56} />
      <span className="hz-platillo-cuerpo">
        <span className="hz-platillo-nombre">
          <b>{dish.name}</b>
          <span className="hz-punto" style={{ background: COLOR_DE_ESTADO[nivel] }} title={NOMBRE_DE_ESTADO[nivel]} />
        </span>
        <span className="hz-cifras">
          <span>
            <small>Te cuesta</small>
            <b>{money2(metrics.costPerPortion)}</b>
          </span>
          <span>
            <small>Podrías venderlo en</small>
            <b>{money(metrics.suggestedPrice)}</b>
          </span>
          <span>
            <small>Te deja</small>
            <b style={{ color: '#2f8a3a' }}>{money2(teDeja)}</b>
          </span>
        </span>
      </span>
      <ChevronRight size={20} strokeWidth={2.8} aria-hidden style={{ flex: 'none' }} />
    </button>
  );
}

function Kpi({ label, value }: { label: string; value: string }) {
  return (
    <Card radius={RADIUS.inner} style={{ padding: 14 }}>
      <div style={{ fontFamily: 'var(--font-heading)', fontSize: 19 }}>{value}</div>
      <Muted size={11} style={{ marginTop: 2 }}>
        {label}
      </Muted>
    </Card>
  );
}

function MenuKpis({ state }: { state: ProjectState }) {
  const aggregates = menuAggregates(state.dishes, { subrecipes: state.subrecipes });
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10 }}>
      <Kpi label="Platillos en la carta" value={String(aggregates.priced)} />
      <Kpi label="Ticket promedio" value={aggregates.averageTicket === null ? '—' : money(aggregates.averageTicket)} />
      <Kpi label="Food cost ponderado" value={pct(aggregates.weightedFoodCost)} />
      <Kpi
        label="Utilidad bruta promedio"
        value={aggregates.averageGrossProfit === null ? '—' : money(aggregates.averageGrossProfit)}
      />
    </div>
  );
}

function SubrecipeList({
  state,
  level,
  onOpen,
  onNew,
}: {
  state: ProjectState;
  level: AccessLevel;
  onOpen: (id: string) => void;
  onNew: () => void;
}) {
  const ctx = { subrecipes: state.subrecipes };
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 10 }}>
      {state.subrecipes.map((sub) => (
        <button
          key={sub.id}
          type="button"
          onClick={() => onOpen(sub.id)}
          style={{
            textAlign: 'left',
            border: 'none',
            background: 'var(--color-surface)',
            borderRadius: RADIUS.block,
            boxShadow: 'var(--shadow-sm)',
            padding: 14,
            cursor: 'pointer',
            fontFamily: 'var(--font-body)',
            color: 'var(--color-text)',
          }}
        >
          <Row gap={12}>
            <Sticker n="pl-salsa" size={46} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 14.5, fontWeight: 700 }}>{sub.name}</div>
              <Muted size={12}>
                Lote de {sub.yieldQty} {sub.unit} · {sub.ingredients.length} ingredientes
              </Muted>
              <Muted size={12}>
                Lote {money2(subrecipeBatchCost(sub, ctx))} · {money2(subrecipeUnitCost(sub, ctx))} por {sub.unit}
              </Muted>
            </div>
          </Row>
        </button>
      ))}
      {alcanceDe(level, 'costeador:subrecetas') === 'abierto' ? (
        <button type="button" className="hz-boton-amarillo" onClick={onNew}>
          <Plus size={20} strokeWidth={3} aria-hidden /> Nueva base o salsa
        </button>
      ) : null}
    </div>
  );
}

function LockedView({
  title,
  body,
  onOpenPaywall,
}: {
  title: string;
  body: string;
  onOpenPaywall: () => void;
}) {
  return (
    <Card style={{ background: 'var(--color-accent-100)' }}>
      <Row gap={10} align="flex-start">
        <Lock size={18} color="var(--color-accent-700)" strokeWidth={2.6} style={{ marginTop: 2 }} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 15, fontWeight: 800, color: 'var(--color-accent-900)' }}>{title}</div>
          <Muted size={13} style={{ marginTop: 4 }}>
            {body}
          </Muted>
        </div>
      </Row>
      <div style={{ marginTop: 14 }}>
        <Button height={46} onClick={onOpenPaywall}>
          Desbloquear con un solo pago
        </Button>
      </div>
    </Card>
  );
}


/**
 * El consejo del food cost bajo, al pie de la lista.
 *
 * Reúsa `semaphoreVerdict`, el mismo texto que la ficha del platillo: el
 * veredicto del ancla se escribió una vez y se lee igual en los dos lados.
 * Sale sólo cuando hay un platillo debajo de `ANCHOR_MAX` —el margen alto no
 * es un problema, es una decisión sin tomar— y habla del más bajo de todos.
 */
function TipDelAncla({ rows }: { rows: Array<{ dish: Dish; metrics: DishMetrics }> }) {
  const anclas = rows
    .filter((r) => r.metrics.foodCostRounded !== null && r.metrics.foodCostRounded <= ANCHOR_MAX)
    .sort((a, b) => (a.metrics.foodCostRounded ?? 0) - (b.metrics.foodCostRounded ?? 0));
  const ancla = anclas[0];
  if (!ancla) return null;

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: 10,
        padding: '13px 14px',
        borderRadius: RADIUS.block,
        background: 'var(--cat-permisos)',
        color: 'var(--cat-permisos-ink)',
      }}
    >
      <Lightbulb size={17} strokeWidth={2.5} style={{ flex: 'none', marginTop: 1 }} />
      <p className="mrl-prose" style={{ margin: 0, fontSize: 12.8, lineHeight: 1.5 }}>
        <strong>{ancla.dish.name}:</strong> {semaphoreVerdict(ancla.metrics.foodCostRounded)}
      </p>
    </div>
  );
}
