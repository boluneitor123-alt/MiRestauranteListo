/**
 * Almacén en memoria. Sirve para las pruebas del servicio de licencias y para
 * levantar la app sin base de datos durante el desarrollo.
 */

import { LICENSE_DEFAULTS, type License } from '@/domain/license';
import type {
  AdminEvent,
  AdminSettings,
  LicenseFilter,
  LicenseStore,
  NewLicense,
  TrialRecord,
} from './store';

const DEFAULT_SETTINGS: AdminSettings = {
  price: LICENSE_DEFAULTS.price,
  trialPrice: LICENSE_DEFAULTS.trialPrice,
  trialDays: LICENSE_DEFAULTS.trialDays,
  maxDevices: LICENSE_DEFAULTS.maxDevices,
  referralDiscountPct: LICENSE_DEFAULTS.referralDiscountPct,
  warrantyDays: LICENSE_DEFAULTS.warrantyDays,
  autoActivation: LICENSE_DEFAULTS.autoActivation,
};

export class MemoryLicenseStore implements LicenseStore {
  private settings: AdminSettings = { ...DEFAULT_SETTINGS };
  private licenses = new Map<string, License>();
  private trials = new Map<string, TrialRecord>();
  private events: AdminEvent[] = [];
  /** Cuándo abrió la app cada equipo. Es el criterio del reciclaje. */
  private ultimoUso = new Map<string, number>();
  private sequence = 0;

  async getSettings(): Promise<AdminSettings> {
    return { ...this.settings };
  }

  async updateSettings(patch: Partial<AdminSettings>): Promise<AdminSettings> {
    this.settings = { ...this.settings, ...patch };
    return { ...this.settings };
  }

  async findLicense(code: string): Promise<License | undefined> {
    const found = this.licenses.get(code);
    return found ? { ...found, devices: [...found.devices] } : undefined;
  }

  async findLicenseByPaymentRef(ref: string): Promise<License | undefined> {
    return [...this.licenses.values()].find((l) => l.paymentRef === ref);
  }

  async findLicenseByDevice(deviceId: string): Promise<License | undefined> {
    return [...this.licenses.values()].find((l) => l.devices.includes(deviceId));
  }

  /* Sin dueño no se devuelve nada: ver la nota del contrato en `store.ts`. */
  async findClaimableLicense(owner: { userId?: string; email?: string }): Promise<License | undefined> {
    const correo = owner.email?.trim().toLowerCase();
    if (!owner.userId && !correo) return undefined;
    return [...this.licenses.values()]
      .filter((l) => l.status === 'nueva' && l.devices.length === 0)
      .filter((l) => (owner.userId && l.userId === owner.userId) || (!!correo && l.email === correo))
      // La más reciente: es la del pago que acaba de ocurrir.
      .sort((a, b) => b.createdAt - a.createdAt)[0];
  }

  /** Correos con cuenta. En memoria se declaran a mano; en Postgres se consultan. */
  readonly cuentas = new Set<string>();

  async findAccountByEmail(email: string): Promise<{ id: string; name?: string } | undefined> {
    const correo = email.trim().toLowerCase();
    return this.cuentas.has(correo) ? { id: `u-${correo}` } : undefined;
  }

  async listLicenses(filter: LicenseFilter = {}): Promise<License[]> {
    const query = (filter.query || '').trim().toLowerCase();
    let list = [...this.licenses.values()].sort((a, b) => b.createdAt - a.createdAt);
    if (filter.status && filter.status !== 'todas') list = list.filter((l) => l.status === filter.status);
    if (query) {
      list = list.filter((l) =>
        [l.code, l.email ?? '', l.name ?? ''].some((field) => field.toLowerCase().includes(query)),
      );
    }
    return filter.limit ? list.slice(0, filter.limit) : list;
  }

  async createLicense(data: NewLicense): Promise<License> {
    const license: License = { ...data, status: 'nueva', devices: [] };
    this.licenses.set(license.code, license);
    return { ...license };
  }

  async saveLicense(license: License): Promise<License> {
    this.licenses.set(license.code, { ...license, devices: [...license.devices] });
    return { ...license };
  }

  async deleteAllLicenses(): Promise<void> {
    this.licenses.clear();
  }

  async getTrial(deviceId: string): Promise<TrialRecord | undefined> {
    const found = this.trials.get(deviceId);
    return found ? { ...found } : undefined;
  }

  async ultimoUsoDeEquipos(deviceIds: readonly string[]): Promise<Record<string, number>> {
    const visto: Record<string, number> = {};
    for (const id of deviceIds) {
      const cuando = this.ultimoUso.get(id);
      if (cuando !== undefined) visto[id] = cuando;
    }
    return visto;
  }

  async startTrial(deviceId: string, startedAt: number): Promise<TrialRecord> {
    // Cada arranque de la app pasa por aquí: es donde se marca el uso real.
    this.ultimoUso.set(deviceId, startedAt);
    const existing = this.trials.get(deviceId);
    if (existing) return { ...existing };
    const trial: TrialRecord = { deviceId, startedAt, converted: false };
    this.trials.set(deviceId, trial);
    return { ...trial };
  }

  async saveTrial(trial: TrialRecord): Promise<TrialRecord> {
    this.trials.set(trial.deviceId, { ...trial });
    return { ...trial };
  }

  async listTrials(): Promise<TrialRecord[]> {
    return [...this.trials.values()];
  }

  async appendEvent(event: Omit<AdminEvent, 'id' | 'createdAt'> & { createdAt?: number }): Promise<AdminEvent> {
    const stored: AdminEvent = {
      ...event,
      id: `ev${++this.sequence}`,
      createdAt: event.createdAt ?? Date.now(),
    };
    this.events.unshift(stored);
    return stored;
  }

  async listEvents(limit = 100): Promise<AdminEvent[]> {
    return this.events.slice(0, limit);
  }

  async deleteAllEvents(): Promise<void> {
    this.events = [];
  }
}
