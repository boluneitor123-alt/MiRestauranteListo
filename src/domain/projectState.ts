/**
 * Estado del proyecto del emprendedor (README § 5).
 *
 * Es la forma normalizada que usan la app, la API y los documentos imprimibles.
 * El prototipo guardaba todo en `localStorage['mrl.state.v2']`; aquí vive en el
 * servidor y el respaldo `.json` del prototipo entra por `importBackup`.
 */

import { ACCENTS, BUDGET_CONCEPTS, FIXED_CONCEPTS } from '@/content/catalog';
import { MIGRACION_DE_LLAVES, ROUTE_MODULES, VERSION_DE_ESTRUCTURA } from '@/content/route';
import { taskKey, type ExtraTask } from './progress';
import type { Concept, Subconcept } from './finance';
import type { Dish, Ingredient, Subrecipe } from './types';
import { DELIVERY_DEFAULTS, type DeliveryInput } from './delivery';
import { DEFAULT_FOOD_COST_TARGET } from './costing';
import { BREAKEVEN_DEFAULTS } from './finance';
import { DEFAULT_LAYOUT_ID } from './menu';
import { isUnitCode, type UnitCode } from './units';

/**
 * Los valores de arranque de la operación.
 *
 * Vivían en `domain/survival.ts`, con la Prueba de estrés que se quitó de
 * Números. `dailyMix` lo sigue usando Mi Menú para proyectar la carta, y los
 * otros dos son dato capturado: no se borran porque su pantalla se haya ido.
 */
export const SURVIVAL_DEFAULTS = {
  /** Horas que trabaja el dueño a la semana. */
  weeklyHours: 70,
  /** Minutos que tarda el platillo promedio. */
  prepMinutes: 6,
  /** Platillos que salen al día en total. */
  dailyMix: 100,
};

/**
 * La capacidad del local, tal como la capturó la persona.
 *
 * Vivía en `domain/reality.ts`, con la Revisión de realidad que se quitó de
 * Números. El módulo se fue; **el dato no**. Lo que alguien capturó no se
 * borra aunque la pantalla que lo pedía deje de existir: si mañana vuelve una
 * vista que use la capacidad, sus números siguen aquí.
 */
export interface CapacityInput {
  /** Órdenes que la cocina saca por hora. */
  ordersPerHour: number;
  /** Horas de venta pico al día. */
  peakHours: number;
  /** Lugares sentados del local. */
  seats: number;
}

export const CAPACITY_DEFAULTS: CapacityInput = { ordersPerHour: 20, peakHours: 3, seats: 20 };

export interface Profile {
  name: string;
  email: string;
  phone: string;
  city: string;
}

export interface ProjectData {
  name: string;
  giro: string;
  /** Presupuesto tope para abrir. */
  /** Lo que tiene para invertir. 0 = todavía no lo dice: se enseña «Falta información». */
  budgetCap: number;
  openDate: string;
  people: string;
}

export interface Note {
  id: string;
  title: string;
  body: string;
  date: string;
}

export interface Supplier {
  id: string;
  name: string;
  item: string;
  contact: string;
  terms: string;
  delivery: string;
}

/** Los tres supuestos de la prueba de estrés, en porcentaje. */
export interface StressTest {
  /** Si tus insumos suben. */
  supplies: number;
  /** Si tu renta sube. */
  rent: number;
  /** Si vendes menos de lo que esperas. */
  sales: number;
}

export const NO_STRESS: StressTest = { supplies: 0, rent: 0, sales: 0 };

/**
 * Los cinco números del Administrador de anuncios de Meta. Se guardan como el
 * usuario los capturó para que pueda volver a abrir el análisis.
 */
export interface AdsCapture {
  spend: number;
  days: number;
  reach: number;
  results: number;
  visits: number;
}

export const EMPTY_ADS: AdsCapture = { spend: 0, days: 0, reach: 0, results: 0, visits: 0 };

export interface AppSettings {
  alerts: boolean;
  weekly: boolean;
  /** "Guardar en el teléfono". */
  saveOnDevice: boolean;
  currency: 'MXN' | 'USD';
  accent: string;
  dark: boolean;
  tourDone: boolean;
  /** Ya decidió qué hacer con los platillos de ejemplo de la plantilla. */
  exampleHidden: boolean;
  /** Formato elegido en la Lección 1: puesto, llevar, mesas o domicilio ('' = sin elegir). */
  formato: string;
  /**
   * Ya se contó el fin del diagnóstico en la medición.
   *
   * El diagnóstico se puede rehacer, y sin esta marca cada vez mandaría otro
   * evento a Meta: la tasa de conversión se inflaría sola. Vive aquí y no en
   * el navegador porque el proyecto es de la cuenta, así que la marca viaja
   * entre el celular y la laptop.
   */
  diagnosticoMedido: boolean;
  /** Lecciones de la ruta que la persona dejó pendientes a propósito (círculo naranja). */
  pendientes: string[];
  /** Cerró con la tacha la pregunta de cuánto tiene para invertir: no se le vuelve a abrir sola. */
  preguntaInversionCerrada: boolean;
  /** Días (AAAA-MM-DD) en que terminó al menos una lección: de aquí sale la racha. */
  actividad: string[];
}

/** Una Certificación para Restauranteros aprobada. */
export interface Certificado {
  /** Fecha ISO en que aprobó. */
  fecha: string;
  /** Folio que se enseña en el certificado. */
  folio: string;
  aciertos: number;
  total: number;
}

export interface ProjectState {
  profile: Profile;
  project: ProjectData;
  /** Respuestas del onboarding, por id de pregunta. */
  answers: Record<string, string>;
  /** Tareas completadas, por clave del dominio. */
  done: Record<string, boolean>;
  /** Versión de la estructura de Mi Ruta con la que se guardaron `done` y `respuestas`. */
  estructura: number;
  /** Lo que la persona escribió en "Tu tarea de hoy" de cada lección, por clave de tarea. Alimenta "Resumen de mi avance". */
  respuestas: Record<string, string>;
  /** Módulos omitidos → motivo. */
  skipped: Record<string, string>;
  /** Certificaciones aprobadas, por id de curso. */
  certificados: Record<string, Certificado>;
  extraTasks: ExtraTask[];
  dishes: Dish[];
  subrecipes: Subrecipe[];
  budget: Concept[];
  budgetSub: Record<string, Subconcept[]>;
  fixed: Concept[];
  notes: Note[];
  suppliers: Supplier[];
  ticket: number;
  margin: number;
  /** ¿Cuánto quieres ganar tú al mes? */
  ownerGoal: number;
  hours: number;
  closedOneDay: boolean;
  /** Horas que trabaja el dueño a la semana. Alimenta "Lo que vale tu hora". */
  weeklyHours: number;
  /** Minutos que tarda tu platillo promedio. Alimenta la utilidad por minuto. */
  prepMinutes: number;
  /** Cuántos platillos salen al día en total, para estimar la compra de insumos. */
  dailyMix: number;
  /** Capacidad del negocio: alimenta la revisión de realidad de Números. */
  capacity: CapacityInput;
  /** Prueba de estrés: cuánto suben los insumos, cuánto la renta, cuánto baja la venta. */
  stress: StressTest;
  /** Lo último que capturó en la calculadora de delivery. */
  delivery: DeliveryInput;
  /** Lo último que capturó en el analizador de anuncios. */
  ads: AdsCapture;
  /**
   * Sugerencias del plan de acción de Mi Menú archivadas con "No, gracias",
   * por clave de sugerencia (`tipo|platillo`).
   */
  ignoredActions: Record<string, boolean>;
  fcTarget: number;
  layout: string;
  /**
   * Rutas de los valores que todavía son una estimación del diagnóstico.
   *
   * Vacío quiere decir «todo esto lo dio la persona». En cuanto ella corrige
   * un valor, su ruta sale de aquí y no vuelve: la app no pisa un dato suyo.
   */
  estimados: string[];
  /** De dónde salió la estimación, para poder decirlo en pantalla. */
  selloEstimado?: string;
  settings: AppSettings;
}

/**
 * Los seis acentos de Ajustes. Salen de `ACCENTS` del prototipo, no de una
 * lista escrita a mano aquí: si la entrega cambia un color, cambia solo.
 */
export const ACCENT_OPTIONS: readonly { name: string; value: string }[] = ACCENTS.map(
  ([name, value]) => ({ name, value: value.toLowerCase() }),
);

/**
 * El naranja de marca: el único acento cuyos tonos 100–900 no se derivan, sino
 * que vienen hexadecimal por hexadecimal del diseño (ver `globals.css`).
 * También es el color con el que arranca toda cuenta nueva.
 */
export const BRAND_ACCENT = ACCENT_OPTIONS[0].value;

/**
 * El color con el que arranca una cuenta nueva.
 *
 * Quien ya eligió el suyo se queda con el suyo — esto sólo decide con cuál
 * empiezan las cuentas nuevas y con cuál se repone un color guardado inválido.
 */
export const DEFAULT_ACCENT = BRAND_ACCENT;

/** Un acento válido es un hexadecimal de 6 dígitos. */
const HEX = /^#[0-9a-f]{6}$/i;

/**
 * Repone el acento cuando lo guardado no es un color: un respaldo editado a
 * mano, un valor viejo o basura. Nunca deja la app sin color.
 */
export function safeAccent(value: unknown): string {
  return typeof value === 'string' && HEX.test(value.trim()) ? value.trim() : DEFAULT_ACCENT;
}

/** Tinta oscura y tinta clara: los dos únicos textos que van sobre el acento. */
const INK_DARK = '#1a1815';
const INK_LIGHT = '#ffffff';

/** Luminancia relativa (WCAG 2.1) de un hexadecimal de 6 dígitos. */
function luminancia(hex: string): number {
  const canal = (i: number) => {
    const v = parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * canal(0) + 0.7152 * canal(1) + 0.0722 * canal(2);
}

/** Razón de contraste WCAG entre dos luminancias. */
function contraste(a: number, b: number): number {
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

/**
 * Qué tinta va encima del acento sólido.
 *
 * Sobre el naranja de marca el texto es oscuro; sobre un acento hondo como el
 * carbón o el azul tiene que ser claro o no se lee. Se decide por luminancia
 * relativa en lugar de por una lista escrita a mano, para que cualquier acento
 * futuro quede resuelto solo.
 */
export function accentInk(accent: string): string {
  const luz = luminancia(safeAccent(accent));
  const oscuro = contraste(luz, luminancia(INK_DARK));
  const claro = contraste(luz, luminancia(INK_LIGHT));
  return oscuro >= claro ? INK_DARK : INK_LIGHT;
}

export const DEFAULT_SETTINGS: AppSettings = {
  alerts: true,
  weekly: true,
  saveOnDevice: true,
  currency: 'MXN',
  accent: DEFAULT_ACCENT,
  dark: false,
  tourDone: false,
  exampleHidden: false,
  formato: '',
  diagnosticoMedido: false,
  preguntaInversionCerrada: false,
  pendientes: [],
  actividad: [],
};

/** Estado inicial de un proyecto nuevo: sin tareas hechas y sin platillos. */
export function emptyProjectState(overrides: Partial<ProjectState> = {}): ProjectState {
  return {
    profile: { name: '', email: '', phone: '', city: '' },
    project: { name: 'Mi negocio', giro: 'Otro', budgetCap: 0, openDate: '', people: '' },
    answers: {},
    done: {},
    estructura: VERSION_DE_ESTRUCTURA,
    respuestas: {},
    skipped: {},
    certificados: {},
    extraTasks: [],
    dishes: [],
    subrecipes: [],
    budget: BUDGET_CONCEPTS.map((c) => ({ ...c, amount: 0 })),
    budgetSub: {},
    fixed: FIXED_CONCEPTS.map((c) => ({ ...c, amount: 0 })),
    notes: [],
    suppliers: [],
    ticket: BREAKEVEN_DEFAULTS.ticket,
    margin: BREAKEVEN_DEFAULTS.grossMargin,
    ownerGoal: BREAKEVEN_DEFAULTS.ownerGoal,
    hours: BREAKEVEN_DEFAULTS.hours,
    closedOneDay: false,
    weeklyHours: SURVIVAL_DEFAULTS.weeklyHours,
    prepMinutes: SURVIVAL_DEFAULTS.prepMinutes,
    dailyMix: SURVIVAL_DEFAULTS.dailyMix,
    capacity: { ...CAPACITY_DEFAULTS },
    stress: { ...NO_STRESS },
    delivery: { ...DELIVERY_DEFAULTS },
    ads: { ...EMPTY_ADS },
    ignoredActions: {},
    fcTarget: DEFAULT_FOOD_COST_TARGET,
    layout: DEFAULT_LAYOUT_ID,
    estimados: [],
    settings: { ...DEFAULT_SETTINGS },
    ...overrides,
  };
}

/* ─────────────────────────────  Respaldo .json  ───────────────────────────── */

/** Versión del respaldo que genera esta app. */
export const BACKUP_VERSION = 3;

export interface Backup {
  version: number;
  exportedAt: string;
  state: ProjectState;
}

export function exportBackup(state: ProjectState, now: Date = new Date()): Backup {
  return { version: BACKUP_VERSION, exportedAt: now.toISOString(), state };
}

type Raw = Record<string, unknown>;

const asRecord = (value: unknown): Raw => (value && typeof value === 'object' ? (value as Raw) : {});
const asArray = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);
const asNumber = (value: unknown, fallback: number): number =>
  typeof value === 'number' && Number.isFinite(value) ? value : fallback;
const asString = (value: unknown, fallback = ''): string => (typeof value === 'string' ? value : fallback);
const asBoolean = (value: unknown, fallback = false): boolean => (typeof value === 'boolean' ? value : fallback);
const asUnit = (value: unknown, fallback: UnitCode): UnitCode => (isUnitCode(value) ? value : fallback);

function importIngredient(raw: unknown, id: string): Ingredient {
  const r = asRecord(raw);
  return {
    id: asString(r.id, id),
    name: asString(r.name, 'Ingrediente'),
    qty: asNumber(r.qty, 0),
    unit: asUnit(r.unit ?? r.u, 'g'),
    // El prototipo usaba `bu`, `uc` y `merma`.
    buyUnit: isUnitCode(r.buyUnit ?? r.bu) ? asUnit(r.buyUnit ?? r.bu, 'g') : undefined,
    buyPrice: typeof r.buyPrice === 'number' ? r.buyPrice : undefined,
    buyQty: typeof r.buyQty === 'number' ? r.buyQty : undefined,
    unitPrice: typeof (r.unitPrice ?? r.uc) === 'number' ? (r.unitPrice as number) ?? (r.uc as number) : undefined,
    waste: asNumber(r.waste ?? r.merma, 0),
    subrecipeId: typeof (r.subrecipeId ?? r.srId) === 'string' ? ((r.subrecipeId ?? r.srId) as string) : undefined,
  };
}

function importDish(raw: unknown, index: number): Dish {
  const r = asRecord(raw);
  const id = asString(r.id, `d${index}`);
  return {
    id,
    name: asString(r.name, 'Platillo'),
    price: asNumber(r.price, 0),
    // El prototipo llamaba `ing`, `varios`, `empaque`, `iva`, `commission`, `cat`, `pop`.
    ingredients: asArray(r.ingredients ?? r.ing).map((i, n) => importIngredient(i, `${id}i${n}`)),
    portions: asNumber(r.portions, 1),
    extrasPct: asNumber(r.extrasPct ?? r.varios, 3),
    packaging: asNumber(r.packaging ?? r.empaque, 0),
    labor: asNumber(r.labor, 0),
    priceIncludesTax: asBoolean(r.priceIncludesTax ?? r.iva, true),
    deliveryCommission: asNumber(r.deliveryCommission ?? r.commission, 28),
    section: (asString(r.section ?? r.cat, 'Fuertes') as Dish['section']) ?? 'Fuertes',
    popularity: (asString(r.popularity ?? r.pop, 'media') as Dish['popularity']) ?? 'media',
    star: asBoolean(r.star, false),
  };
}

function importSubrecipe(raw: unknown, index: number): Subrecipe {
  const r = asRecord(raw);
  const id = asString(r.id, `sr${index}`);
  return {
    id,
    name: asString(r.name, 'Sub-receta'),
    yieldQty: asNumber(r.yieldQty, 1),
    unit: asUnit(r.unit ?? r.u, 'ml'),
    ingredients: asArray(r.ingredients ?? r.ing).map((i, n) => importIngredient(i, `${id}i${n}`)),
  };
}

/**
 * Normaliza los conceptos, vengan como lista (respaldo propio) o como mapa
 * clave → monto más una lista de conceptos propios (respaldo del prototipo).
 * Lo que no traiga monto queda en cero: el respaldo manda, no los montos de
 * referencia del catálogo.
 */
function importConcepts(base: readonly Concept[], value: unknown, extra: unknown): Concept[] {
  if (Array.isArray(value)) {
    const concepts: Concept[] = [];
    for (const raw of value) {
      const r = asRecord(raw);
      const key = asString(r.key);
      if (!key) continue;
      const known = base.find((c) => c.key === key);
      const concept: Concept = {
        key,
        label: asString(r.label, known?.label ?? key),
        amount: asNumber(r.amount, 0),
      };
      if (asBoolean(r.custom) || !known) concept.custom = true;
      concepts.push(concept);
    }

    // Un concepto base que el respaldo no traiga se recupera en cero.
    for (const c of base) {
      if (!concepts.some((x) => x.key === c.key)) concepts.push({ ...c, amount: 0 });
    }
    return concepts;
  }

  const map = asRecord(value);
  const concepts = base.map((c) => ({ ...c, amount: asNumber(map[c.key], 0) }));
  for (const raw of asArray(extra)) {
    const r = asRecord(raw);
    const key = asString(r.k ?? r.key);
    if (!key) continue;
    concepts.push({ key, label: asString(r.label, key), amount: asNumber(map[key], 0), custom: true });
  }
  return concepts;
}

function importSubconcepts(raw: unknown): Record<string, Subconcept[]> {
  const out: Record<string, Subconcept[]> = {};
  for (const [key, value] of Object.entries(asRecord(raw))) {
    const list = asArray(value).map((item, i) => {
      const r = asRecord(item);
      return {
        id: asString(r.id, `${key}s${i}`),
        label: asString(r.label ?? r.l, 'Parte'),
        amount: asNumber(r.amount ?? r.v, 0),
      };
    });
    if (list.length) out[key] = list;
  }
  return out;
}


/**
 * Lleva las llaves de tarea guardadas con una estructura vieja de Mi Ruta a la actual.
 * Se aplica una sola vez: el estado normalizado ya sale con la versión vigente.
 */
export function migrarLlaves<T>(version: unknown, mapa: Record<string, T>): Record<string, T> {
  if (typeof version === 'number' && version >= VERSION_DE_ESTRUCTURA) return mapa;
  const salida: Record<string, T> = {};
  for (const [k, v] of Object.entries(mapa)) {
    if (!(k in MIGRACION_DE_LLAVES)) {
      if (!(k in salida)) salida[k] = v;
      continue;
    }
    const nueva = MIGRACION_DE_LLAVES[k];
    if (nueva) salida[nueva] = v;
  }
  return salida;
}

/**
 * Importa un respaldo, sea de esta app o del prototipo (`mrl.state.v2`).
 * Todo lo que falte o venga corrupto cae a su valor por defecto: un respaldo a
 * medias es mejor que un error en la cara del usuario.
 */
export function importBackup(input: unknown): ProjectState {
  const root = asRecord(input);
  const raw = asRecord(root.state ?? root);
  const base = emptyProjectState();

  const profile = asRecord(raw.profile);
  const project = asRecord(raw.project);
  const settings = asRecord(raw.settings);
  const stress = asRecord(raw.stress);
  const capacity = asRecord(raw.capacity);
  const delivery = asRecord(raw.delivery);
  const ads = asRecord(raw.ad ?? raw.ads);

  const state: ProjectState = {
    profile: {
      name: asString(profile.name, base.profile.name),
      email: asString(profile.email, base.profile.email),
      phone: asString(profile.phone, base.profile.phone),
      city: asString(profile.city, base.profile.city),
    },
    project: {
      name: asString(project.name, base.project.name),
      giro: asString(project.giro, base.project.giro),
      budgetCap: asNumber(project.budgetCap ?? project.budget, base.project.budgetCap),
      openDate: asString(project.openDate, base.project.openDate),
      people: asString(project.people, base.project.people),
    },
    answers: Object.fromEntries(
      Object.entries(asRecord(raw.answers)).filter(([, v]) => typeof v === 'string'),
    ) as Record<string, string>,
    estructura: VERSION_DE_ESTRUCTURA,
    respuestas: migrarLlaves(
      raw.estructura,
      Object.fromEntries(
        Object.entries(asRecord(raw.respuestas))
          .filter(([, v]) => typeof v === 'string' && v.trim() !== '')
          .map(([k, v]) => [k, (v as string).slice(0, 2000)]),
      ) as Record<string, string>,
    ),
    done: migrarLlaves(
      raw.estructura,
      Object.fromEntries(Object.entries(asRecord(raw.done)).map(([k, v]) => [k, !!v])),
    ),
    certificados: Object.fromEntries(
      Object.entries(asRecord(raw.certificados))
        .map(([k, v]) => [k, asRecord(v)] as const)
        .filter(([, v]) => typeof v.folio === 'string' && typeof v.fecha === 'string')
        .map(([k, v]) => [
          k,
          {
            fecha: asString(v.fecha, ''),
            folio: asString(v.folio, '').slice(0, 40),
            aciertos: asNumber(v.aciertos, 0),
            total: asNumber(v.total, 0),
          },
        ]),
    ) as Record<string, Certificado>,
    skipped: Object.fromEntries(
      Object.entries(asRecord(raw.skipped))
        .filter(([, v]) => typeof v === 'string' && v.length > 0)
        .map(([k, v]) => [k, v as string]),
    ),
    extraTasks: asArray(raw.extraTasks).map((item, i) => {
      const r = asRecord(item);
      return {
        id: asString(r.id, `x${i}`),
        moduleId: asString(r.moduleId ?? r.cat, ROUTE_MODULES[0].id),
        title: asString(r.title ?? r.t, 'Tarea'),
        hint: asString(r.hint ?? r.h, ''),
      };
    }),
    dishes: asArray(raw.dishes).map(importDish),
    subrecipes: asArray(raw.subrecipes).map(importSubrecipe),
    budget: importConcepts(BUDGET_CONCEPTS, raw.budget, raw.budgetExtra),
    budgetSub: importSubconcepts(raw.budgetSub),
    fixed: importConcepts(FIXED_CONCEPTS, raw.fixed, raw.fixedExtra),
    notes: asArray(raw.notes).map((item, i) => {
      const r = asRecord(item);
      return {
        id: asString(r.id, `n${i}`),
        title: asString(r.title, 'Nota'),
        body: asString(r.body, ''),
        date: asString(r.date, ''),
      };
    }),
    suppliers: asArray(raw.suppliers).map((item, i) => {
      const r = asRecord(item);
      return {
        id: asString(r.id, `s${i}`),
        name: asString(r.name, 'Proveedor'),
        item: asString(r.item, ''),
        contact: asString(r.contact, ''),
        terms: asString(r.terms, ''),
        delivery: asString(r.delivery, ''),
      };
    }),
    ticket: asNumber(raw.ticket, base.ticket),
    margin: asNumber(raw.margin, base.margin),
    ownerGoal: asNumber(raw.ownerGoal ?? raw.meta, base.ownerGoal),
    hours: asNumber(raw.hours, base.hours),
    closedOneDay: asBoolean(raw.closedOneDay ?? raw.closedDay, false),
    weeklyHours: asNumber(raw.weeklyHours ?? raw.hrsWeek, base.weeklyHours),
    prepMinutes: asNumber(raw.prepMinutes ?? raw.prepMin, base.prepMinutes),
    dailyMix: asNumber(raw.dailyMix ?? raw.mixDaily, base.dailyMix),
    capacity: {
      // El prototipo guarda los tres sueltos (capHour, peakHours, seats).
      ordersPerHour: asNumber(capacity.ordersPerHour ?? raw.capHour, base.capacity.ordersPerHour),
      peakHours: asNumber(capacity.peakHours ?? raw.peakHours, base.capacity.peakHours),
      seats: asNumber(capacity.seats ?? raw.seats, base.capacity.seats),
    },
    stress: {
      supplies: asNumber(stress.supplies ?? raw.stressIns, 0),
      rent: asNumber(stress.rent ?? raw.stressRent, 0),
      sales: asNumber(stress.sales ?? raw.stressSales, 0),
    },
    delivery: {
      appPrice: asNumber(delivery.appPrice, DELIVERY_DEFAULTS.appPrice),
      counterPrice: asNumber(delivery.counterPrice, DELIVERY_DEFAULTS.counterPrice),
      cost: asNumber(delivery.cost, DELIVERY_DEFAULTS.cost),
      packaging: asNumber(delivery.packaging, DELIVERY_DEFAULTS.packaging),
      commissionPct: asNumber(delivery.commissionPct, DELIVERY_DEFAULTS.commissionPct),
      ordersPerDay: asNumber(delivery.ordersPerDay, DELIVERY_DEFAULTS.ordersPerDay),
    },
    ads: {
      spend: asNumber(ads.spend, 0),
      days: asNumber(ads.days, 0),
      reach: asNumber(ads.reach, 0),
      results: asNumber(ads.results, 0),
      visits: asNumber(ads.visits, 0),
    },
    // El prototipo lo guardaba como `ignoredActions`.
    ignoredActions: Object.fromEntries(
      Object.entries(asRecord(raw.ignoredActions)).filter(([, v]) => v === true).map(([k]) => [k, true]),
    ),
    fcTarget: asNumber(raw.fcTarget, base.fcTarget),
    estimados: asArray(raw.estimados).filter((v): v is string => typeof v === 'string'),
    ...(typeof raw.selloEstimado === 'string' && raw.selloEstimado
      ? { selloEstimado: raw.selloEstimado }
      : {}),
    layout: asString(raw.layout, base.layout),
    settings: {
      alerts: asBoolean(settings.alerts, DEFAULT_SETTINGS.alerts),
      weekly: asBoolean(settings.weekly, DEFAULT_SETTINGS.weekly),
      // El prototipo llamaba `offline` a "guardar en el teléfono".
      saveOnDevice: asBoolean(settings.saveOnDevice ?? settings.offline, DEFAULT_SETTINGS.saveOnDevice),
      currency: settings.currency === 'USD' ? 'USD' : 'MXN',
      accent: safeAccent(settings.accent),
      dark: asBoolean(settings.dark, DEFAULT_SETTINGS.dark),
      tourDone: asBoolean(settings.tourDone, DEFAULT_SETTINGS.tourDone),
      exampleHidden: asBoolean(settings.exampleHidden, DEFAULT_SETTINGS.exampleHidden),
      // Si este renglón falta, la bandera se descarta al cargar y el evento
      // vuelve a dispararse en cada recarga, sin que nada falle.
      diagnosticoMedido: asBoolean(settings.diagnosticoMedido, DEFAULT_SETTINGS.diagnosticoMedido),
      preguntaInversionCerrada: asBoolean(settings.preguntaInversionCerrada, DEFAULT_SETTINGS.preguntaInversionCerrada),
      formato: ['puesto', 'llevar', 'mesas', 'domicilio'].includes(settings.formato as string) ? (settings.formato as string) : '',
      pendientes: Array.isArray(settings.pendientes)
        ? [...new Set((settings.pendientes as unknown[]).filter((x): x is string => typeof x === 'string'))]
        : [],
      actividad: Array.isArray(settings.actividad)
        ? [...new Set((settings.actividad as unknown[]).filter((x): x is string => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x)))].sort().slice(-90)
        : [],
    },
  };

  // Las tareas completadas que ya no existen en la ruta se descartan.
  const validKeys = new Set(
    ROUTE_MODULES.flatMap((m) => m.tasks.map((_, i) => taskKey(m.id, i))).concat(
      state.extraTasks.map((x) => `x${x.id}`),
    ),
  );
  state.done = Object.fromEntries(Object.entries(state.done).filter(([k]) => validKeys.has(k)));

  return state;
}
