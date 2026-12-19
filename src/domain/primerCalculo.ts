/**
 * «Primer cálculo propio»: la activación que cuenta (embudo, 19 dic 2026).
 *
 * Abrir la app no dice nada; obtener un resultado con SUS datos sí. Cuenta
 * cualquiera de las tres cuentas de Mis números que la prueba deja capturar:
 * su inversión, sus gastos del mes (que es lo que da los clientes al día) o el
 * costo de un platillo. El ejemplo de la cafetería nunca vive en su proyecto,
 * así que todo lo que aparece aquí lo escribió la persona.
 */
import { fixedExpensesTotal, investment } from './finance';
import type { ProjectState } from './projectState';

export type CalculoPropio = 'clientes' | 'inversion' | 'platillo';

export function calculoPropio(state: ProjectState): CalculoPropio | null {
  if (fixedExpensesTotal(state.fixed) > 0) return 'clientes';
  const inv = investment({ concepts: state.budget, subconcepts: state.budgetSub, budgetCap: state.project.budgetCap });
  if (inv.total > 0) return 'inversion';
  if (state.dishes.some((d) => d.ingredients.some((i) => i.qty > 0 && ((i.buyPrice ?? 0) > 0 || (i.unitPrice ?? 0) > 0)))) return 'platillo';
  return null;
}
