'use client';

import { useState } from 'react';
import { ChevronDown, ChevronRight, CircleCheck, Copy, Plus, Printer, Save, Trash2, TriangleAlert } from 'lucide-react';
import { ColinasPie } from '../ruta/Escena';
import { Sticker, Volver, dibujoDePlatillo } from '../herramientas/Piezas';
import {
  dishMetrics,
  ingredientCost,
  ingredientUnitPrice,
  nextFoodCostTarget,
  yieldPct,
} from '@/domain/costing';
import { semaphoreLevel } from '@/domain/semaphore';
import { money, money2, parseNumber, pct } from '@/domain/format';
import { MENU_SECTIONS, POPULARITY_LABELS, type Dish, type Ingredient, type Popularity } from '@/domain/types';
import { UNIT_OPTIONS, type UnitCode } from '@/domain/units';
import type { ProjectState } from '@/domain/projectState';
import { Button, H, InfoButton, Muted, RADIUS, text } from '@/components/ui';

const SEMAPHORE_COLOR = {
  saludable: 'var(--color-accent-2-700)',
  revisar: 'var(--color-warn)',
  peligroso: 'var(--color-accent-800)',
  'sin-precio': 'var(--color-neutral-600)',
} as const;

const INFO: Record<string, [string, string]> = {
  costo: [
    'Costo por porción',
    'Es la suma de lo que te cuestan los ingredientes de UNA porción del platillo, tal como lo sirves, más condimentos, empaque y mano de obra.',
  ],
  foodCost: [
    'Food cost',
    'Tu costo por porción dividido entre el precio de venta sin IVA. Es el porcentaje de cada peso vendido que se va en insumos.',
  ],
  precio: ['Precio de venta', 'Lo que cobras al cliente. Si tu precio ya incluye IVA, el food cost se calcula sobre el precio sin IVA.'],
  utilidad: ['Utilidad bruta', 'Lo que te queda de cada porción después de pagar los insumos, antes de gastos fijos.'],
  sugerido: [
    'Precio sugerido',
    'El precio que necesitarías para alcanzar tu food cost objetivo con el costo actual. Úsalo como piso y luego compáralo con el mercado.',
  ],
  merma: ['Merma', 'Lo que se desperdicia al limpiar o porcionar. Si compras 1 kg y aprovechas 900 g, tu merma es 10%.'],
  delivery: [
    'Precio en apps de delivery',
    'Las apps se quedan con una comisión de cada pedido. Este precio te deja lo mismo que tu precio sugerido de mostrador después de pagarla. Revisa también los cargos e impuestos de tu app.',
  ],
};

/** Detalle y editor del platillo (README § 1.7). */
export function DishEditor({
  dish,
  state,
  onBack,
  onChange,
  onDuplicate,
  onDelete,
  onPrint,
  onFlash,
}: {
  dish: Dish;
  state: ProjectState;
  onBack: () => void;
  onChange: (update: (dish: Dish) => Dish) => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onPrint: () => void;
  onFlash: (message: string) => void;
}) {
  const [openIngredient, setOpenIngredient] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [target, setTarget] = useState(state.fcTarget);
  const [showSubrecipePicker, setShowSubrecipePicker] = useState(false);

  const ctx = { subrecipes: state.subrecipes };
  const m = dishMetrics(dish, ctx, { targetFoodCost: target });
  const level = semaphoreLevel(m.foodCostRounded);

  const setField = <K extends keyof Dish>(key: K, value: Dish[K]) => onChange((d) => ({ ...d, [key]: value }));
  const setIngredient = (id: string, patch: Partial<Ingredient>) =>
    onChange((d) => ({
      ...d,
      ingredients: d.ingredients.map((i) => (i.id === id ? { ...i, ...patch } : i)),
    }));

  const comision = dish.deliveryCommission ?? 28;
  const comisiones = Array.from(new Set([15, 20, 25, 28, 30, 35, comision])).sort((a, b) => a - b);
  const VEREDICTO = {
    saludable: ['¡Vas muy bien!', 'Tu precio está dentro de tu objetivo de costo.'],
    revisar: ['Puedes mejorar tu precio', 'Tus ingredientes representan más de lo que habías planeado.'],
    peligroso: ['Cuidado con este platillo', 'Tu costo es demasiado alto respecto a tu precio de venta.'],
    'sin-precio': ['Escribe tu precio', 'Pon el precio al que lo vendes y te digo si está bien.'],
  } as const;

  return (
    <div>
      <div className="mrl-measure hz-pagina" style={{ paddingTop: 10 }}>
        <Volver label="Pon precio a tus platillos" onClick={onBack} />

        <div className="hz-cab-fila" style={{ paddingRight: 40 }}>
          <Sticker n={dibujoDePlatillo(dish.name, dish.section)} size={62} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <input
              className="hz-nombre"
              value={dish.name}
              onChange={(e) => setField('name', e.target.value)}
              aria-label="Nombre del platillo"
            />
            <small className="hz-gris">
              Porción estándar · {dish.ingredients.length} ingredientes
            </small>
          </div>
          <span className="hz-destello" style={{ right: 6, top: 2 }} aria-hidden />
        </div>

        <div className="hz-tip" style={{ background: '#fff6dc' }}>
          <Sticker n="chef" size={30} />
          <p>Llena tus ingredientes y yo te propongo un precio.</p>
        </div>

        <section style={{ display: 'grid', gap: 8 }}>
          <h2 className="hz-h2">Ingredientes</h2>
          <div className="hz-gastos">
            {dish.ingredients.map((ingredient) => {
              const open = openIngredient === ingredient.id;
              const unitPrice = ingredientUnitPrice(ingredient, ctx);
              const sub = ingredient.subrecipeId ? state.subrecipes.find((x) => x.id === ingredient.subrecipeId) : undefined;
              const compra = ingredient.buyQty ?? 0;
              const aprovechable = compra * yieldPct(ingredient.waste);

              return (
                <div key={ingredient.id} className="hz-ingrediente">
                  <button type="button" className="hz-ingrediente-cab" aria-expanded={open} onClick={() => setOpenIngredient(open ? null : ingredient.id)}>
                    <span className="hz-concepto-txt">
                      <b>{ingredient.name || 'Ingrediente sin nombre'}</b>
                      <small>
                        {ingredient.qty} {ingredient.unit} · {money2(unitPrice)} por {ingredient.unit}
                      </small>
                    </span>
                    <span className="hz-concepto-monto">{money2(ingredientCost(ingredient, ctx))}</span>
                    <ChevronDown size={18} strokeWidth={2.8} aria-hidden style={{ flex: 'none', transform: open ? 'rotate(180deg)' : 'none', transition: 'transform .2s' }} />
                  </button>

                  {open ? (
                    <div className="hz-ingrediente-cuerpo">
                      <label className="hz-pregunta">
                        <b>¿Cómo se llama?</b>
                        <span className="hz-input">
                          <input value={ingredient.name} onChange={(e) => setIngredient(ingredient.id, { name: e.target.value })} aria-label="Nombre del ingrediente" />
                        </span>
                      </label>
                      <div className="hz-pregunta">
                        <b>¿Cuánto usas en un platillo?</b>
                        <div className="hz-dos">
                          <NumeroSuelto value={ingredient.qty} onChange={(v) => setIngredient(ingredient.id, { qty: v })} label="Cantidad que usas" />
                          <Unidad value={ingredient.unit} onChange={(v) => setIngredient(ingredient.id, { unit: v })} label="Unidad que usas" />
                        </div>
                        <small>Ejemplo: 70 gramos de carne para preparar un taco.</small>
                      </div>

                      {sub ? (
                        <small className="hz-aviso">Es una base o salsa: su costo sale de tu receta de {sub.name}.</small>
                      ) : (
                        <>
                          <div className="hz-pregunta">
                            <b>¿Cuánto te cuesta comprarlo?</b>
                            <NumeroSuelto prefijo="$" value={ingredient.buyPrice ?? 0} onChange={(v) => setIngredient(ingredient.id, { buyPrice: v })} label="Precio de la compra" />
                            <small>Lo que pagas al proveedor por la compra completa, en pesos.</small>
                          </div>
                          <div className="hz-pregunta">
                            <b>¿Cuánto trae esa compra?</b>
                            <div className="hz-dos">
                              <NumeroSuelto value={compra} onChange={(v) => setIngredient(ingredient.id, { buyQty: v })} label="Cantidad de la compra" />
                              <Unidad value={ingredient.buyUnit ?? ingredient.unit} onChange={(v) => setIngredient(ingredient.id, { buyUnit: v })} label="Unidad de la compra" />
                            </div>
                            <small>Ejemplo: un kilo equivale a 1,000 gramos. Usa la misma unidad que en tu receta.</small>
                          </div>
                          <div className="hz-pregunta">
                            <b>¿Qué porcentaje se desperdicia?</b>
                            <NumeroSuelto sufijo="%" value={ingredient.waste ?? 0} onChange={(v) => setIngredient(ingredient.id, { waste: v })} label="Merma" />
                            <small>Lo que pierdes al limpiar, cortar o preparar el ingrediente.</small>
                          </div>
                          <div className="hz-resumen-ing">
                            <span>Cantidad aprovechable</span>
                            <b>
                              {Math.round(aprovechable * 100) / 100} {ingredient.buyUnit ?? ingredient.unit}
                            </b>
                          </div>
                        </>
                      )}
                      <div className="hz-resumen-ing hz-resumen-ing-fuerte">
                        <span>Este ingrediente te cuesta por platillo</span>
                        <b>{money2(ingredientCost(ingredient, ctx))}</b>
                      </div>
                      <button
                        type="button"
                        className="hz-quitar"
                        onClick={() => onChange((d) => ({ ...d, ingredients: d.ingredients.filter((i) => i.id !== ingredient.id) }))}
                      >
                        <Trash2 size={15} strokeWidth={2.4} aria-hidden /> Quitar ingrediente
                      </button>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>

          <button
            type="button"
            className="hz-boton-blanco"
            style={{ minHeight: 46, borderWidth: 1.5, fontSize: 15 }}
            onClick={() => {
              const id = `i${Date.now()}`;
              onChange((d) => ({ ...d, ingredients: [...d.ingredients, { id, name: 'Nuevo ingrediente', qty: 0, unit: 'g' as UnitCode, waste: 0 }] }));
              setOpenIngredient(id);
            }}
          >
            <Plus size={17} strokeWidth={3} aria-hidden /> Agregar ingrediente
          </button>
          <button type="button" className="hz-boton-blanco" style={{ minHeight: 46, borderWidth: 1.5, fontSize: 15 }} onClick={() => setShowSubrecipePicker((v) => !v)}>
            <Plus size={17} strokeWidth={3} aria-hidden /> Agregar base o salsa
          </button>
          {showSubrecipePicker ? (
            <div className="hz-gastos" style={{ padding: 8, gap: 8 }}>
              {state.subrecipes.length ? (
                state.subrecipes.map((sub) => (
                  <button
                    key={sub.id}
                    type="button"
                    className="hz-boton-blanco"
                    style={{ minHeight: 44, borderWidth: 1.5, fontSize: 14, justifyContent: 'flex-start', paddingLeft: 16 }}
                    onClick={() => {
                      onChange((d) => ({
                        ...d,
                        ingredients: [...d.ingredients, { id: `i${Date.now()}`, name: sub.name, qty: 0, unit: sub.unit, subrecipeId: sub.id }],
                      }));
                      setShowSubrecipePicker(false);
                    }}
                  >
                    {sub.name}
                  </button>
                ))
              ) : (
                <small className="hz-gris" style={{ padding: 8 }}>Todavía no tienes bases ni salsas. Créalas en la pestaña Bases y salsas.</small>
              )}
            </div>
          ) : null}
        </section>

        <section className="hz-seccion">
          <h2 className="hz-h2">Rendimiento y extras</h2>
          <div className="hz-rejilla">
            <MiniCampo label="Porciones que rinde" value={dish.portions ?? 1} onChange={(v) => setField('portions', v)} />
            <MiniCampo label="Condimentos y varios (%)" value={dish.extrasPct ?? 3} onChange={(v) => setField('extrasPct', v)} />
            <MiniCampo label="Empaque por porción" value={dish.packaging ?? 0} onChange={(v) => setField('packaging', v)} />
            <MiniCampo label="Mano de obra por porción" value={dish.labor ?? 0} onChange={(v) => setField('labor', v)} />
          </div>
          <div className="hz-campo-switch" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ flex: 1, fontSize: 14, fontWeight: 700 }}>El precio ya incluye IVA</span>
            <button
              type="button"
              role="switch"
              aria-checked={dish.priceIncludesTax ?? true}
              aria-label="El precio ya incluye IVA"
              className="hz-switch"
              onClick={() => setField('priceIncludesTax', !(dish.priceIncludesTax ?? true))}
            >
              <span />
            </button>
          </div>
          <small className="hz-gris">
            {dish.priceIncludesTax ?? true ? `Sin IVA tu precio es ${money2(m.netPrice)}; con ese se hace la cuenta. ` : ''}
            Ingredientes {money2(m.ingredientsCost)} · varios {money2(m.extrasCost)}.
          </small>
        </section>

        <section className="hz-seccion">
          <h2 className="hz-h2">Sección del menú</h2>
          <div className="hz-chips hz-chips-4">
            {MENU_SECTIONS.map((section) => (
              <button key={section} type="button" aria-pressed={(dish.section ?? 'Fuertes') === section} onClick={() => setField('section', section)}>
                {section}
              </button>
            ))}
          </div>
          <h2 className="hz-h2">Qué tanto se vende</h2>
          <div className="hz-chips hz-chips-3">
            {(Object.keys(POPULARITY_LABELS) as Popularity[]).map((popularity) => (
              <button key={popularity} type="button" aria-pressed={(dish.popularity ?? 'media') === popularity} onClick={() => setField('popularity', popularity)}>
                {POPULARITY_LABELS[popularity]}
              </button>
            ))}
          </div>
        </section>

        <div className="hz-mosaico">
          <div>
            <small>Te cuesta por porción</small>
            <b>{money2(m.costPerPortion)}</b>
          </div>
          <div>
            <small>Porcentaje en ingredientes</small>
            <b style={{ color: SEMAPHORE_COLOR[level] }}>{pct(m.foodCost)}</b>
          </div>
          <div>
            <small>Podrías venderlo en</small>
            <b>{money(m.suggestedPrice)}</b>
          </div>
          <div>
            <small>Te queda por venta</small>
            <b style={{ color: '#2f8a3a' }}>{m.grossProfit === null ? '—' : money2(m.grossProfit)}</b>
          </div>
        </div>

        <div className="hz-sugerido">
          <Sticker n="foco" size={34} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <small>Precio sugerido</small>
            <b>{money(m.suggestedPrice)}</b>
          </div>
          <button
            type="button"
            className="hz-boton-negro"
            style={{ marginTop: 0 }}
            onClick={() => {
              setField('price', Math.round(m.suggestedPrice));
              onFlash('Listo: usamos el precio sugerido');
            }}
          >
            Usar este precio
          </button>
        </div>

        <button type="button" className="hz-objetivo" style={{ justifySelf: 'center', marginTop: -8 }} onClick={() => setTarget((t) => nextFoodCostTarget(t))}>
          Meta: {target}% en ingredientes · cambiar
        </button>

        <section className="hz-tarjeta" style={{ padding: 14, gap: 8 }}>
          <h2 className="hz-h2" style={{ fontSize: 18 }}>Tu precio de venta real</h2>
          <small className="hz-gris">El precio al que lo vendes en tu menú.</small>
          <span className="hz-input hz-input-grande">
            <i>$</i>
            <input inputMode="decimal" value={dish.price || ''} onChange={(e) => setField('price', parseNumber(e.target.value))} aria-label="Precio de venta" placeholder="0" />
          </span>
        </section>

        <div className="hz-veredicto" data-nivel={level}>
          {level === 'saludable' ? <CircleCheck size={30} strokeWidth={2.4} aria-hidden /> : <TriangleAlert size={28} strokeWidth={2.4} aria-hidden />}
          <div>
            <b>{VEREDICTO[level][0]}</b>
            <small>{VEREDICTO[level][1]}</small>
          </div>
        </div>

        <section className="hz-tarjeta" style={{ padding: 14, gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/ruta/curso-delivery.webp" alt="" aria-hidden width={44} height={44} style={{ objectFit: 'contain', flex: 'none' }} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <h2 className="hz-h2" style={{ fontSize: 16 }}>Precio en apps de delivery</h2>
              <small className="hz-gris">Con la comisión de la app.</small>
            </div>
            <InfoButton onClick={() => setInfo('delivery')} />
          </div>
          <div className="hz-delivery">
            <label>
              <small>Comisión de la app</small>
              <select value={comision} onChange={(e) => setField('deliveryCommission', Number(e.target.value))}>
                {comisiones.map((c) => (
                  <option key={c} value={c}>
                    {c}%
                  </option>
                ))}
              </select>
            </label>
            <div>
              <small>Precio sugerido en app</small>
              <b>{money(m.deliveryPrice)}</b>
            </div>
          </div>
        </section>

        <button type="button" className="hz-fila" style={{ minHeight: 70 }} onClick={onPrint}>
          <Printer size={30} strokeWidth={2} color="#d99b16" aria-hidden style={{ flex: 'none', marginLeft: 6 }} />
          <span className="hz-fila-txt">
            <b>Ficha del platillo (PDF)</b>
            <small>Imprime el costo, receta y precio.</small>
          </span>
          <ChevronRight size={20} strokeWidth={2.8} aria-hidden style={{ flex: 'none' }} />
        </button>

        <button type="button" className="hz-boton-blanco" onClick={onDuplicate}>
          <Copy size={19} strokeWidth={2.4} aria-hidden /> Duplicar platillo
        </button>
        <button
          type="button"
          className="hz-boton-amarillo"
          onClick={() => {
            onFlash('Platillo guardado');
            onBack();
          }}
        >
          <Save size={20} strokeWidth={2.4} aria-hidden /> Guardar platillo
        </button>
        <button type="button" className="hz-eliminar" onClick={onDelete}>
          <Trash2 size={18} strokeWidth={2.4} aria-hidden /> Eliminar platillo
        </button>
        <ColinasPie />
      </div>

      {info ? (
        <div
          style={{ position: 'fixed', inset: 0, zIndex: 55, background: 'rgba(0,0,0,.35)', display: 'flex', alignItems: 'flex-end' }}
          onClick={() => setInfo(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              background: 'var(--color-surface)',
              borderRadius: `${RADIUS.sheet}px ${RADIUS.sheet}px 0 0`,
              padding: '22px 20px 28px',
              animation: 'mrlUp .22s ease both',
            }}
          >
            <H size={19}>{INFO[info][0]}</H>
            <Muted size={14} style={{ marginTop: 8 }}>
              {INFO[info][1]}
            </Muted>
            <div style={{ marginTop: 16 }}>
              <Button height={46} onClick={() => setInfo(null)}>
                Entendido
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

/** Un número suelto con su prefijo o sufijo, que no se reformatea mientras se escribe. */
function NumeroSuelto({
  value,
  onChange,
  label,
  prefijo,
  sufijo,
}: {
  value: number;
  onChange: (v: number) => void;
  label: string;
  prefijo?: string;
  sufijo?: string;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <span className="hz-input">
      {prefijo ? <i>{prefijo}</i> : null}
      <input
        inputMode="decimal"
        aria-label={label}
        value={draft ?? (value || value === 0 ? String(value) : '')}
        onChange={(e) => {
          setDraft(e.target.value);
          onChange(parseNumber(e.target.value));
        }}
        onBlur={() => setDraft(null)}
      />
      {sufijo ? <i>{sufijo}</i> : null}
    </span>
  );
}

function Unidad({ value, onChange, label }: { value: UnitCode; onChange: (v: UnitCode) => void; label: string }) {
  return (
    <span className="hz-input hz-select">
      <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value as UnitCode)}>
        {UNIT_OPTIONS.map((unit) => (
          <option key={unit.code} value={unit.code}>
            {unit.label}
          </option>
        ))}
      </select>
    </span>
  );
}

function MiniCampo({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <label className="hz-mini">
      <small>{label}</small>
      <NumeroSuelto value={value} onChange={onChange} label={label} />
    </label>
  );
}

export function NumberField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
}) {
  // El valor se guarda como número pero NUNCA se reformatea mientras se escribe.
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <label style={{ display: 'block' }}>
      <span style={{ display: 'block', fontSize: 12, fontWeight: 700, color: text(62), marginBottom: 6 }}>{label}</span>
      <input
        inputMode="decimal"
        value={draft ?? (value || value === 0 ? String(value) : '')}
        onChange={(e) => {
          setDraft(e.target.value);
          onChange(parseNumber(e.target.value));
        }}
        onBlur={() => setDraft(null)}
        style={{
          width: '100%',
          height: 46,
          padding: '0 14px',
          borderRadius: RADIUS.pill,
          border: '1.5px solid var(--color-divider)',
          background: 'var(--color-surface)',
          fontSize: 16,
        }}
      />
    </label>
  );
}

export function SelectField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: UnitCode;
  onChange: (value: UnitCode) => void;
}) {
  return (
    <label style={{ display: 'block' }}>
      <span style={{ display: 'block', fontSize: 12, fontWeight: 700, color: text(62), marginBottom: 6 }}>{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as UnitCode)}
        style={{
          width: '100%',
          height: 46,
          padding: '0 12px',
          borderRadius: RADIUS.pill,
          border: '1.5px solid var(--color-divider)',
          background: 'var(--color-surface)',
          fontSize: 16,
        }}
      >
        {UNIT_OPTIONS.map((unit) => (
          <option key={unit.code} value={unit.code}>
            {unit.label}
          </option>
        ))}
      </select>
    </label>
  );
}
