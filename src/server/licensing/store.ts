/**
 * Contrato de persistencia de licencias, demos y bitácora.
 *
 * El servicio de licencias trabaja contra esta interfaz, no contra Prisma: así
 * las reglas se prueban sin base de datos y el almacenamiento se puede cambiar
 * sin tocar las reglas.
 */

import type { License, LicenseStatus } from '@/domain/license';

export interface AdminSettings {
  price: number;
  /** Precio de quien paga durante su prueba. 0 = sin oferta. */
  trialPrice: number;
  trialDays: number;
  maxDevices: number;
  referralDiscountPct: number;
  warrantyDays: number;
  autoActivation: boolean;
}

export interface TrialRecord {
  deviceId: string;
  startedAt: number;
  expiredAt?: number;
  converted: boolean;
}

export type AdminEventKind =
  | 'pago-recibido'
  | 'licencia-emitida'
  | 'licencia-activada'
  | 'licencia-revocada'
  | 'licencia-reactivada'
  | 'licencia-reembolsada'
  | 'equipos-liberados'
  | 'equipo-reciclado'
  | 'codigo-reenviado'
  | 'ajustes-actualizados';

export interface AdminEvent {
  id: string;
  kind: AdminEventKind;
  message: string;
  code?: string;
  meta?: Record<string, unknown>;
  createdAt: number;
}

export interface NewLicense {
  code: string;
  email: string;
  name?: string;
  userId?: string;
  originDeviceId?: string;
  source: string;
  amount: number;
  paymentRef?: string;
  createdAt: number;
}

export interface LicenseFilter {
  query?: string;
  status?: LicenseStatus | 'todas';
  limit?: number;
}

export interface LicenseStore {
  getSettings(): Promise<AdminSettings>;
  updateSettings(patch: Partial<AdminSettings>): Promise<AdminSettings>;

  findLicense(code: string): Promise<License | undefined>;
  findLicenseByPaymentRef(ref: string): Promise<License | undefined>;
  findLicenseByDevice(deviceId: string): Promise<License | undefined>;
  /**
   * Cuándo se usó por última vez cada equipo, en milisegundos.
   *
   * Es el criterio del reciclaje: cuando el tope está lleno y llega un equipo
   * nuevo, sale el que lleva más tiempo sin abrir la app. Un equipo que no
   * aparece en el resultado no tiene registro de uso y se trata como el más
   * viejo de todos.
   */
  ultimoUsoDeEquipos(deviceIds: readonly string[]): Promise<Record<string, number>>;
  /**
   * Licencia pagada, sin equipos y sin revocar, **de un dueño concreto**.
   *
   * Pide identidad a propósito. Antes recibía un correo opcional y, sin él,
   * devolvía la licencia sin dueño más reciente de quien fuera: dos compras
   * seguidas y un equipo podía reclamar la licencia de otra persona.
   */
  findClaimableLicense(owner: { userId?: string; email?: string }): Promise<License | undefined>;
  listLicenses(filter?: LicenseFilter): Promise<License[]>;
  /**
   * La cuenta registrada con ese correo, si existe.
   *
   * Decide si una licencia tiene dueño de verdad: una cuyo correo no pertenece
   * a ninguna cuenta no puede compararse contra nadie, y es la que conserva el
   * acceso por equipo para no dejar fuera a quien ya pagó. El `id` se usa al
   * asignarle dueño a mano desde el panel.
   */
  findAccountByEmail(email: string): Promise<{ id: string; name?: string } | undefined>;
  createLicense(data: NewLicense): Promise<License>;
  saveLicense(license: License): Promise<License>;
  deleteAllLicenses(): Promise<void>;

  getTrial(deviceId: string): Promise<TrialRecord | undefined>;
  startTrial(deviceId: string, startedAt: number): Promise<TrialRecord>;
  saveTrial(trial: TrialRecord): Promise<TrialRecord>;
  listTrials(): Promise<TrialRecord[]>;

  appendEvent(event: Omit<AdminEvent, 'id' | 'createdAt'> & { createdAt?: number }): Promise<AdminEvent>;
  listEvents(limit?: number): Promise<AdminEvent[]>;
  deleteAllEvents(): Promise<void>;
}
