/**
 * Cuánto lleva lleno el Plan de apertura, sección por sección.
 *
 * Es lo que pinta la hoja de Inicio: la persona ve cómo se va llenando el
 * documento que se lleva al final. Cada sección se mide con los mismos datos
 * que imprime `PlanDeApertura`, así que la barra y la hoja no pueden discrepar.
 *
 * La sección 7 (acuerdos y firmas) se llena en papel: no cuenta.
 */

import { ROUTE_MODULES } from '@/content/route';
import { DEMO_DISHES } from '@/content/demo';
import { dishMetrics } from './costing';
import { fixedExpensesTotal, investment } from './finance';
import { taskKey } from './progress';
import type { Target } from './diagnosis';
import type { ProjectState } from './projectState';

export interface SeccionDelPlan {
  n: number;
  /** Nombre corto para la hoja de Inicio. */
  nombre: string;
  /** De 0 a 1. */
  lleno: number;
  /** A dónde ir para llenarla. */
  destino: Target;
  /** Qué falta, en palabras del dueño. */
  falta: string;
}

const DEMO_IDS = new Set(DEMO_DISHES.map((d) => d.id));

/** Las lecciones de Concepto que llenan la sección 1, por su posición en el módulo. */
export const RESPUESTAS_DEL_NEGOCIO = { tipo: 0, cliente: 1, propuesta: 2 } as const;

/**
 * Cuántos platillos pide la ruta costear. Sale del título de la lección
 * («Costea 10 platillos»): si cambia la lección, cambia la meta.
 */
export function metaDePlatillos(): number {
  const titulo = ROUTE_MODULES.find((m) => m.id === 'costeo')?.tasks[0]?.title ?? '';
  const n = Number(/\d+/.exec(titulo)?.[0]);
  return Number.isFinite(n) && n > 0 ? n : 1;
}

const conTexto = (s: string | undefined) => !!s && s.trim().length > 0;

export function avanceDelPlan(state: ProjectState): { secciones: SeccionDelPlan[]; pct: number } {
  const resp = (i: number) => state.respuestas[taskKey('concepto', i)];
  const negocio = [RESPUESTAS_DEL_NEGOCIO.tipo, RESPUESTAS_DEL_NEGOCIO.cliente, RESPUESTAS_DEL_NEGOCIO.propuesta];
  const respondidas = negocio.filter((i) => conTexto(resp(i)));
  const primeraSinResponder = negocio.find((i) => !conTexto(resp(i)));

  const invest = investment({ concepts: state.budget, subconcepts: state.budgetSub, budgetCap: state.project.budgetCap });
  const conMonto = state.budget.filter((c) => c.amount > 0).length;
  const fijos = fixedExpensesTotal(state.fixed);

  const meta = metaDePlatillos();
  const costeados = state.dishes.filter(
    (d) => !DEMO_IDS.has(d.id) && dishMetrics(d, { subrecipes: state.subrecipes }).hasPrice,
  ).length;

  const secciones: SeccionDelPlan[] = [
    {
      n: 1,
      nombre: 'Negocio',
      lleno: respondidas.length / negocio.length,
      destino: {
        tab: 'ruta',
        module: 'concepto',
        task: primeraSinResponder === undefined ? undefined : taskKey('concepto', primeraSinResponder),
      },
      falta: 'tu negocio y tu cliente ideal',
    },
    {
      n: 2,
      nombre: 'Inversión',
      lleno: invest.total > 0 ? Math.max(0.15, conMonto / Math.max(1, state.budget.length)) : 0,
      destino: { tab: 'numeros', view: 'presupuesto' },
      falta: 'cuánto necesitas para abrir',
    },
    {
      n: 3,
      nombre: 'Gastos fijos',
      lleno: fijos > 0 ? 1 : 0,
      destino: { tab: 'numeros', view: 'fijos' },
      falta: 'lo que pagas cada mes',
    },
    {
      n: 4,
      nombre: 'Equilibrio',
      // Ticket, margen y meta traen valores de arranque: lo único que falta
      // para que el número sea suyo son sus gastos fijos.
      lleno: fijos > 0 ? 1 : 0,
      destino: { tab: 'numeros', view: fijos > 0 ? 'equilibrio' : 'fijos' },
      falta: 'cuánto tienes que vender al día',
    },
    {
      n: 5,
      nombre: 'Menú costeado',
      lleno: Math.min(1, costeados / meta),
      destino: { tab: 'costeador' },
      falta: 'el precio de tus platillos',
    },
    {
      n: 6,
      nombre: 'Primer mes',
      lleno: conTexto(state.project.openDate) ? 1 : 0,
      destino: { tab: 'mas', view: 'proyecto' },
      falta: 'tu fecha de apertura',
    },
  ];

  const pct = Math.round((secciones.reduce((a, s) => a + s.lleno, 0) / secciones.length) * 100);
  return { secciones, pct };
}
