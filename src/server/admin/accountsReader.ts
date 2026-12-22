/**
 * Lee de Postgres lo que la sección de Cuentas necesita.
 *
 * Va en pocas consultas y se cruza en memoria: son cientos de filas, no
 * millones, y así el cálculo queda en `accounts.ts`, que se puede probar sin
 * base de datos.
 */

import { getPrisma } from '../licensing/prismaStore';
import { nombresDeAlumnos } from './nombresAlumno';
import { leerUltimaActividad } from './historialAlumno';
import { buildAccounts, type AccountInput, type AccountRow, type CompraDeCuenta } from './accounts';

export async function readAccounts(opts: { now: number; trialDays: number }): Promise<AccountRow[]> {
  const db = getPrisma();

  const [users, projects, licenses] = await Promise.all([
    db.user.findMany({
      select: { id: true, email: true, name: true, createdAt: true, lastLoginAt: true },
    }),
    db.project.findMany({
      select: {
        userId: true,
        giro: true,
        budgetCap: true,
        budgetCapSetAt: true,
        answers: true,
        trialStartedAt: true,
        completedTasks: { select: { taskKey: true } },
      },
    }),
    db.license.findMany({
      select: { code: true, status: true, email: true, userId: true, createdAt: true, source: true, amount: true, refundedAmount: true },
      orderBy: { createdAt: 'asc' },
    }),
  ]);

  // La prueba vive en el equipo. Para la persona vale la más antigua de sus
  // equipos: es cuando de verdad empezó a usar el producto.
  const ultima = await leerUltimaActividad();
  const trials = await db.trial.findMany({
    select: { startedAt: true, device: { select: { userId: true } } },
  });
  const inicioPrueba = new Map<string, number>();
  for (const t of trials) {
    const uid = t.device?.userId;
    if (!uid) continue;
    const ms = t.startedAt.getTime();
    const previo = inicioPrueba.get(uid);
    if (previo === undefined || ms < previo) inicioPrueba.set(uid, ms);
  }

  const porUsuario = new Map(projects.map((p) => [p.userId, p]));

  // La licencia se busca por cuenta y, si no, por correo: las compras viejas
  // se emitieron antes de que la licencia se atara al `userId`.
  // Si una persona tiene varias, manda la que da acceso; si ninguna, la última.
  const porId = new Map<string, CompraDeCuenta>();
  const porCorreo = new Map<string, CompraDeCuenta>();
  const vigente = (s: string) => s === 'activada' || s === 'nueva';
  const guardar = (mapa: Map<string, CompraDeCuenta>, llave: string, c: CompraDeCuenta) => {
    const previa = mapa.get(llave);
    if (previa && vigente(previa.status) && !vigente(c.status)) return;
    mapa.set(llave, c);
  };
  for (const l of licenses) {
    const c: CompraDeCuenta = {
      code: l.code,
      status: l.status,
      source: l.source ?? undefined,
      amount: l.amount ?? undefined,
      refundedAmount: l.refundedAmount ?? undefined,
      createdAt: l.createdAt.getTime(),
    };
    if (l.userId) guardar(porId, l.userId, c);
    if (l.email) guardar(porCorreo, l.email.trim().toLowerCase(), c);
  }

  const nombre = await nombresDeAlumnos();
  const entradas: AccountInput[] = users.map((u) => {
    const proyecto = porUsuario.get(u.id);
    const prueba = inicioPrueba.get(u.id) ?? proyecto?.trialStartedAt.getTime();
    /*
      El proyecto se crea en cuanto alguien abre la app, con `giro: "Otro"` y
      `budgetCap: 250000` de fábrica. Enseñar eso sería inventar: diría que
      contestó el diagnóstico quien nunca lo abrió. Sólo hay dato si contestó.
    */
    const respuestas = (proyecto?.answers ?? {}) as Record<string, unknown>;
    const contesto = Object.keys(respuestas).length > 0;
    /*
      El presupuesto va aparte del diagnóstico: no es una pregunta, vive en la
      pantalla de Más y arranca en el de fábrica. Sólo hay dato si la persona lo
      fijó, y de eso se encarga `budgetCapSetAt`.
    */
    const fijoPresupuesto = proyecto?.budgetCapSetAt != null;
    return {
      userId: u.id,
      email: u.email,
      name: nombre(u),
      createdAt: u.createdAt.getTime(),
      lastLoginAt: u.lastLoginAt ? u.lastLoginAt.getTime() : undefined,
      ultimaActividad: ultima.get(u.id),
      license: porId.get(u.id) ?? porCorreo.get(u.email.trim().toLowerCase()),
      doneKeys: proyecto?.completedTasks.map((t) => t.taskKey) ?? [],
      giro: contesto ? proyecto?.giro : undefined,
      presupuesto: fijoPresupuesto ? proyecto?.budgetCap : undefined,
      trialStartedAt: prueba,
    };
  });

  return buildAccounts(entradas, opts);
}
