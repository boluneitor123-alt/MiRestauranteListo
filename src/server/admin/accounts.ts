/**
 * Una fila por persona registrada, para la sección de Cuentas del panel.
 *
 * El panel se construía sólo con licencias y pruebas, así que quien se
 * registraba y no pagaba no aparecía en ninguna parte. Aquí la lista arranca
 * de la tabla de cuentas: todo el que creó una cuenta sale, haya pagado o no.
 *
 * Regla de la casa: si un dato no existe para alguien, va vacío. Nunca un cero
 * ni una fecha de relleno que se lea como información.
 */

import { CATS, TOTAL_TASKS, taskKey } from '@/content/route';

const DAY_MS = 86_400_000;

export type EstadoCuenta = 'pago' | 'en-prueba' | 'prueba-vencida' | 'sin-actividad';

export const ESTADO_LABELS: Record<EstadoCuenta, string> = {
  pago: 'Pagó',
  'en-prueba': 'En prueba',
  'prueba-vencida': 'Prueba vencida',
  'sin-actividad': 'Sin actividad',
};

/**
 * Qué acceso tiene la persona hoy, como lo lee el dueño en Clientes.
 * Distingue lo que `EstadoCuenta` junta: quien pagó de quien recibió cortesía,
 * y a quien se le reembolsó de a quien se le quitó el acceso.
 */
export type AccesoCuenta =
  | 'pagado'
  | 'cortesia'
  | 'reembolsado'
  | 'quitado'
  | 'en-prueba'
  | 'prueba-vencida'
  | 'sin-actividad';

export const ACCESO_LABELS: Record<AccesoCuenta, string> = {
  pagado: 'Pagado',
  cortesia: 'Cortesía',
  reembolsado: 'Reembolsado',
  quitado: 'Acceso quitado',
  'en-prueba': 'En prueba',
  'prueba-vencida': 'Prueba vencida',
  'sin-actividad': 'Sin actividad',
};

export interface CompraDeCuenta {
  code: string;
  status: string;
  source?: string;
  amount?: number;
  refundedAmount?: number;
  createdAt?: number;
}

export interface AccountRow {
  userId: string;
  email: string;
  name: string;
  /** Fecha de registro. Siempre existe. */
  createdAt: number;
  estado: EstadoCuenta;
  /** Código de la licencia, sólo si pagó. */
  code?: string;
  hechos: number;
  total: number;
  /** Primer paso pendiente: dónde se quedó. Ausente si ya terminó todo. */
  pasoPendiente?: string;
  /** Del diagnóstico. Ausentes mientras no haya proyecto. */
  giro?: string;
  presupuesto?: number;
  /** Ausente en las cuentas que no han entrado desde que se registra el dato. */
  lastLoginAt?: number;
  /** Lo último que hizo: evento, lección marcada o inicio de sesión, lo más reciente. */
  ultimaActividad?: number;
  /** Se le acabó la prueba sin pagar y sin terminar la ruta. */
  abandonada: boolean;
  acceso: AccesoCuenta;
  /** La compra que decide su acceso (la vigente, o la última si ninguna lo está). */
  compra?: CompraDeCuenta;
  /** Días que le quedan de prueba. Sólo mientras está en prueba. */
  diasDePrueba?: number;
}

export interface AccountInput {
  userId: string;
  email: string;
  name: string;
  createdAt: number;
  lastLoginAt?: number;
  ultimaActividad?: number;
  /** Licencia viva de esta persona, si compró. */
  license?: CompraDeCuenta;
  /** Llaves de tarea completadas, tal como las guarda el proyecto. */
  doneKeys: readonly string[];
  giro?: string;
  presupuesto?: number;
  /** Inicio de la prueba: lo más antiguo que se sepa de esta persona. */
  trialStartedAt?: number;
}

/** Las llaves de las 90 tareas, en el orden en que se recorren. */
const ORDEN: ReadonlyArray<readonly [string, string]> = CATS.flatMap((c) =>
  c.tasks.map((t, i) => [taskKey(c.id, i), t.t] as const),
);

/** Una licencia revocada o reembolsada ya no da acceso: no cuenta como pago. */
const daAcceso = (status: string): boolean => status !== 'revocada' && status !== 'reembolsada';

export function estadoDe(input: {
  license?: { status: string };
  trialStartedAt?: number;
  now: number;
  trialDays: number;
}): EstadoCuenta {
  if (input.license && daAcceso(input.license.status)) return 'pago';
  // Sin prueba empezada no se sabe nada: no se le llama "en prueba" a quien
  // creó la cuenta y nunca abrió la app.
  if (input.trialStartedAt === undefined) return 'sin-actividad';
  return input.now - input.trialStartedAt < input.trialDays * DAY_MS ? 'en-prueba' : 'prueba-vencida';
}

/** Sin monto cobrado, o emitida como cortesía: no es una venta. */
export const esCortesia = (c: { source?: string; amount?: number }): boolean =>
  c.source === 'cortesia' || !c.amount;

export function accesoDe(estado: EstadoCuenta, compra?: CompraDeCuenta): AccesoCuenta {
  if (compra && daAcceso(compra.status)) return esCortesia(compra) ? 'cortesia' : 'pagado';
  if (estado === 'en-prueba' || estado === 'prueba-vencida' || estado === 'sin-actividad') {
    if (compra?.status === 'reembolsada') return 'reembolsado';
    if (compra?.status === 'revocada') return 'quitado';
  }
  return estado === 'pago' ? 'pagado' : estado;
}

export function buildAccount(input: AccountInput, opts: { now: number; trialDays: number }): AccountRow {
  const hechas = new Set(input.doneKeys);
  const hechos = ORDEN.filter(([key]) => hechas.has(key)).length;
  const pendiente = ORDEN.find(([key]) => !hechas.has(key));
  const estado = estadoDe({ license: input.license, trialStartedAt: input.trialStartedAt, ...opts });

  return {
    userId: input.userId,
    email: input.email,
    name: input.name,
    createdAt: input.createdAt,
    estado,
    code: input.license && daAcceso(input.license.status) ? input.license.code : undefined,
    hechos,
    total: TOTAL_TASKS,
    pasoPendiente: pendiente?.[1],
    giro: input.giro,
    presupuesto: input.presupuesto,
    lastLoginAt: input.lastLoginAt,
    ultimaActividad: Math.max(input.ultimaActividad ?? 0, input.lastLoginAt ?? 0) || undefined,
    abandonada: estado === 'prueba-vencida' && hechos < TOTAL_TASKS,
    acceso: accesoDe(estado, input.license),
    compra: input.license,
    diasDePrueba:
      estado === 'en-prueba' && input.trialStartedAt !== undefined
        ? Math.max(0, Math.ceil((input.trialStartedAt + opts.trialDays * DAY_MS - opts.now) / DAY_MS))
        : undefined,
  };
}

export function buildAccounts(
  entradas: readonly AccountInput[],
  opts: { now: number; trialDays: number },
): AccountRow[] {
  return entradas
    .map((e) => buildAccount(e, opts))
    .sort((a, b) => b.createdAt - a.createdAt);
}

/** Filtro del panel. Sin criterios devuelve todo. */
export function filterAccounts(
  filas: readonly AccountRow[],
  filtro: { query?: string; estado?: EstadoCuenta; soloAbandonadas?: boolean },
): AccountRow[] {
  const q = (filtro.query ?? '').trim().toLowerCase();
  return filas.filter((f) => {
    if (q && !f.email.toLowerCase().includes(q) && !f.name.toLowerCase().includes(q)) return false;
    if (filtro.estado && f.estado !== filtro.estado) return false;
    if (filtro.soloAbandonadas && !f.abandonada) return false;
    return true;
  });
}
