import { beforeEach, describe, expect, it } from 'vitest';
import { LicenseService, type Mailer, type MailTemplate } from '../service';
import { MemoryLicenseStore } from '../memoryStore';
import { DAY_MS, isValidLicenseCode } from '@/domain/license';

const START = Date.UTC(2026, 0, 10, 12, 0, 0);

class FakeMailer implements Mailer {
  sent: Array<{ to: string; template: MailTemplate; data: Record<string, unknown> }> = [];
  async send(message: { to: string; template: MailTemplate; data: Record<string, unknown> }) {
    this.sent.push(message);
  }
}

function setup() {
  const store = new MemoryLicenseStore();
  const mailer = new FakeMailer();
  let now = START;
  const service = new LicenseService({ store, mailer, now: () => now });
  return {
    store,
    mailer,
    service,
    advance: (ms: number) => {
      now += ms;
    },
    setNow: (value: number) => {
      now = value;
    },
  };
}

describe('emisión de licencias', () => {
  it('emite un código con el formato del contrato y lo manda por correo', async () => {
    const { service, mailer } = setup();
    const { code, license } = await service.issue({ email: 'Ana@Correo.com', name: 'Ana', amount: 2450 });

    expect(isValidLicenseCode(code)).toBe(true);
    expect(license.status).toBe('nueva');
    expect(license.email).toBe('ana@correo.com');
    expect(mailer.sent[0]).toMatchObject({ to: 'ana@correo.com', template: 'compra-confirmada' });
  });

  it('no emite dos códigos por el mismo pago aunque el webhook llegue repetido', async () => {
    const { service, store } = setup();
    const primera = await service.issue({ email: 'ana@correo.com', paymentRef: 'pi_123' });
    const segunda = await service.issue({ email: 'ana@correo.com', paymentRef: 'pi_123' });

    expect(segunda.code).toBe(primera.code);
    expect(segunda.alreadyIssued).toBe(true);
    expect(await store.listLicenses()).toHaveLength(1);
  });

  it('registra el pago y la emisión en la bitácora', async () => {
    const { service, store } = setup();
    await service.issue({ email: 'ana@correo.com' });
    const kinds = (await store.listEvents()).map((e) => e.kind);
    expect(kinds).toContain('pago-recibido');
    expect(kinds).toContain('licencia-emitida');
  });
});

describe('activación', () => {
  it('activa con el código, aceptando lo que el usuario teclee', async () => {
    const { service } = setup();
    const { code } = await service.issue({ email: 'ana@correo.com' });

    const result = await service.activate({ code: code.toLowerCase().replace(/-/g, ''), deviceId: 'eq-1' });
    expect(result).toMatchObject({ ok: true, code, devices: 1, max: 3 });
  });

  it('rechaza códigos inválidos y desconocidos sin filtrar información', async () => {
    const { service } = setup();
    expect(await service.activate({ code: 'no-sirve', deviceId: 'eq-1' })).toMatchObject({
      ok: false,
      error: 'codigo-invalido',
    });
    expect(await service.activate({ code: 'MRL-AAAA-BBBB', deviceId: 'eq-1' })).toMatchObject({
      ok: false,
      error: 'no-existe',
    });
  });

  it('el cuarto equipo entra: sale el más olvidado, no se rechaza a quien pagó', async () => {
    /*
      El tope se gasta con el `deviceId`, que muere al borrar los datos del
      navegador. Rechazar convertía un límite contra la reventa en una trampa
      para el cliente: tres limpiezas y se quedaba fuera de lo que compró.
    */
    const { service, store, advance } = setup();
    const { code } = await service.issue({ email: 'ana@correo.com' });

    for (const device of ['eq-1', 'eq-2', 'eq-3']) {
      await service.entitlement({ deviceId: device });
      expect((await service.activate({ code, deviceId: device })).ok).toBe(true);
      advance(DAY_MS);
    }
    // eq-1 es el que lleva más tiempo sin abrirse; eq-3, el más reciente.
    await service.entitlement({ deviceId: 'eq-2' });

    const cuarto = await service.activate({ code, deviceId: 'eq-4' });
    expect(cuarto.ok).toBe(true);

    const license = (await store.findLicense(code))!;
    expect(license.devices).toHaveLength(3);
    expect(license.devices).toContain('eq-4');
    expect(license.devices).not.toContain('eq-1');
    expect(license.devices).toEqual(expect.arrayContaining(['eq-2', 'eq-3']));
  });

  it('el reciclaje queda en la bitácora, para ver quién comparte su licencia', async () => {
    const { service, store, advance } = setup();
    const { code } = await service.issue({ email: 'ana@correo.com' });
    for (const device of ['eq-1', 'eq-2', 'eq-3']) {
      await service.entitlement({ deviceId: device });
      await service.activate({ code, deviceId: device });
      advance(DAY_MS);
    }
    await service.activate({ code, deviceId: 'eq-4' });

    const reciclajes = (await store.listEvents()).filter((e) => e.kind === 'equipo-reciclado');
    expect(reciclajes).toHaveLength(1);
    expect(reciclajes[0].code).toBe(code);
    expect(reciclajes[0].meta).toMatchObject({ entra: 'eq-4', salio: 'eq-1' });
    expect(reciclajes[0].message).toContain('días sin abrirse');
  });

  it('un equipo que ya está dentro no recicla a nadie', async () => {
    const { service, store } = setup();
    const { code } = await service.issue({ email: 'ana@correo.com' });
    for (const device of ['eq-1', 'eq-2', 'eq-3']) await service.activate({ code, deviceId: device });

    expect((await service.activate({ code, deviceId: 'eq-2' })).ok).toBe(true);
    expect((await store.findLicense(code))!.devices.sort()).toEqual(['eq-1', 'eq-2', 'eq-3']);
    expect((await store.listEvents()).filter((e) => e.kind === 'equipo-reciclado')).toHaveLength(0);
  });

  it('respeta el máximo de equipos configurado en el panel', async () => {
    const { service, store } = setup();
    await store.updateSettings({ maxDevices: 1 });
    const { code } = await service.issue({ email: 'ana@correo.com' });

    expect((await service.activate({ code, deviceId: 'eq-1' })).ok).toBe(true);
    // Con tope de 1, el segundo entra y el primero sale. Nunca se rechaza.
    expect((await service.activate({ code, deviceId: 'eq-2' })).ok).toBe(true);
    expect((await store.findLicense(code))!.devices).toEqual(['eq-2']);
  });

  it('bajar el tope desde el panel recorta los equipos que sobran', async () => {
    const { service, store, advance } = setup();
    const { code } = await service.issue({ email: 'ana@correo.com' });
    for (const device of ['eq-1', 'eq-2', 'eq-3']) {
      await service.entitlement({ deviceId: device });
      await service.activate({ code, deviceId: device });
      advance(DAY_MS);
    }

    await store.updateSettings({ maxDevices: 2 });
    await service.activate({ code, deviceId: 'eq-4' });

    const license = (await store.findLicense(code))!;
    expect(license.devices).toHaveLength(2);
    expect(license.devices).toEqual(['eq-3', 'eq-4']);
    expect((await store.listEvents()).filter((e) => e.kind === 'equipo-reciclado')).toHaveLength(2);
  });

  it('bloquea la activación de licencias revocadas y reembolsadas', async () => {
    const { service } = setup();
    const revocada = await service.issue({ email: 'a@a.com' });
    await service.revoke(revocada.code);
    expect(await service.activate({ code: revocada.code, deviceId: 'eq-1' })).toMatchObject({ error: 'revocada' });

    const reembolsada = await service.issue({ email: 'b@b.com' });
    await service.refund(reembolsada.code);
    expect(await service.activate({ code: reembolsada.code, deviceId: 'eq-1' })).toMatchObject({
      error: 'reembolsada',
    });
  });
});

describe('validación en cada arranque', () => {
  it('valida sólo para el equipo que activó', async () => {
    const { service } = setup();
    const { code } = await service.issue({ email: 'ana@correo.com' });
    await service.activate({ code, deviceId: 'eq-1' });

    expect(await service.validate({ code, deviceId: 'eq-1' })).toEqual({ ok: true, status: 'activada' });
    expect(await service.validate({ code, deviceId: 'ajeno' })).toEqual({ ok: false, status: 'activada' });
  });

  it('deja de validar cuando la licencia se revoca o se reembolsa', async () => {
    const { service } = setup();
    const { code } = await service.issue({ email: 'ana@correo.com' });
    await service.activate({ code, deviceId: 'eq-1' });

    await service.revoke(code);
    expect(await service.validate({ code, deviceId: 'eq-1' })).toEqual({ ok: false, status: 'revocada' });

    await service.reactivate(code);
    expect(await service.validate({ code, deviceId: 'eq-1' })).toEqual({ ok: true, status: 'activada' });

    await service.refund(code);
    expect(await service.validate({ code, deviceId: 'eq-1' })).toEqual({ ok: false, status: 'reembolsada' });
  });

  it('no valida códigos desconocidos', async () => {
    const { service } = setup();
    expect(await service.validate({ code: 'MRL-AAAA-BBBB', deviceId: 'eq-1' })).toEqual({
      ok: false,
      status: 'desconocida',
    });
  });
});

describe('activación automática al volver del checkout', () => {
  it('un pago real desbloquea sin que el usuario escriba nada', async () => {
    const { service } = setup();
    // El equipo ya venía usando la prueba.
    await service.entitlement({ deviceId: 'eq-1' });

    // Llega el webhook del cobro, con la cuenta que compró.
    const { code } = await service.issue({
      email: 'ana@correo.com',
      userId: 'u-ana',
      originDeviceId: 'eq-1',
      paymentRef: 'pi_1',
    });

    // La app pregunta al volver del pago: se reclama sola.
    expect(await service.claim({ deviceId: 'eq-1', userId: 'u-ana', email: 'ana@correo.com' })).toEqual({
      ok: true,
      code,
    });
    // La pregunta lleva quién está en sesión: la ruta la saca de la cookie.
    const entitlement = await service.entitlement({
      deviceId: 'eq-1',
      userId: 'u-ana',
      email: 'ana@correo.com',
    });
    expect(entitlement.level).toBe('licencia');
    expect(entitlement.licensed).toBe(true);
  });

  it('el acceso sigue a la cuenta: se paga en un equipo y entra en otro', async () => {
    const { service } = setup();
    await service.issue({ email: 'ana@correo.com', userId: 'u-ana', originDeviceId: 'celular', paymentRef: 'pi_1' });
    await service.claim({ deviceId: 'celular', userId: 'u-ana', email: 'ana@correo.com' });

    // La laptop nunca pagó, pero es de la misma persona.
    const laptop = await service.entitlement({ deviceId: 'laptop', userId: 'u-ana', email: 'ana@correo.com' });
    expect(laptop.licensed).toBe(true);
  });

  it('sin identidad no se entrega nada, aunque haya una licencia esperando', async () => {
    const { service } = setup();
    await service.issue({ email: 'ana@correo.com', userId: 'u-ana', paymentRef: 'pi_1' });
    // Éste es el reclamo cruzado: un equipo cualquiera pidiendo sin decir quién es.
    expect(await service.claim({ deviceId: 'eq-1' })).toEqual({ ok: false });
  });

  it('no le entrega a una persona la licencia que pagó otra', async () => {
    const { service } = setup();
    await service.issue({ email: 'ana@correo.com', userId: 'u-ana', paymentRef: 'pi_1' });

    expect(await service.claim({ deviceId: 'eq-2', userId: 'u-beto', email: 'beto@correo.com' })).toEqual({
      ok: false,
    });
  });

  it('no reclama nada si no hay licencia pagada esperando', async () => {
    const { service } = setup();
    expect(await service.claim({ deviceId: 'eq-1', userId: 'u-ana', email: 'ana@correo.com' })).toEqual({ ok: false });
  });

  it('no roba la licencia de otro equipo ya activada', async () => {
    const { service } = setup();
    const { code } = await service.issue({ email: 'ana@correo.com' });
    await service.activate({ code, deviceId: 'eq-1' });

    expect(await service.claim({ deviceId: 'intruso', userId: 'u-otro', email: 'otro@correo.com' })).toEqual({
      ok: false,
    });
  });

  it('respeta el switch de activación automática del panel', async () => {
    const { service, store } = setup();
    await store.updateSettings({ autoActivation: false });
    await service.issue({ email: 'ana@correo.com' });
    expect(await service.claim({ deviceId: 'eq-1' })).toEqual({ ok: false });
  });

  it('puede acotar la búsqueda al correo de la compra', async () => {
    const { service } = setup();
    await service.issue({ email: 'otra@correo.com' });
    const mia = await service.issue({ email: 'ana@correo.com' });
    expect(await service.claim({ deviceId: 'eq-1', email: 'ANA@correo.com' })).toEqual({ ok: true, code: mia.code });
  });
});

describe('acceso resuelto en el servidor', () => {
  it('arranca en prueba y sella la demo al vencer', async () => {
    const { service, store, advance } = setup();

    const inicio = await service.entitlement({ deviceId: 'eq-1' });
    expect(inicio.level).toBe('prueba');
    expect(inicio.trial.daysLeft).toBe(7);
    expect(inicio.capabilities.alcances['numeros:presupuesto']).toBe('abierto');
    expect(inicio.capabilities.alcances['ruta:define']).toBe('abierto');
    expect(inicio.capabilities.muestraCifrasDeInversion).toBe(true);

    advance(8 * DAY_MS);
    const vencida = await service.entitlement({ deviceId: 'eq-1' });
    expect(vencida.level).toBe('bloqueado');
    // Vencida no borra nada: lo capturado queda visible y deja de editarse.
    expect(vencida.capabilities.alcances['ruta:define']).toBe('solo-lectura');
    expect(vencida.capabilities.alcances['costeador:platillos']).toBe('solo-lectura');

    const trial = await store.getTrial('eq-1');
    expect(trial?.expiredAt).toBe(START + 7 * DAY_MS);
    expect(trial?.converted).toBe(false);
  });

  it('marca la demo como convertida al activar', async () => {
    const { service, store } = setup();
    await service.entitlement({ deviceId: 'eq-1' });
    const { code } = await service.issue({ email: 'ana@correo.com' });
    await service.activate({ code, deviceId: 'eq-1' });

    expect((await store.getTrial('eq-1'))?.converted).toBe(true);
  });

  it('revocar regresa al usuario a prueba en su siguiente arranque', async () => {
    const { service, advance } = setup();
    const { code } = await service.issue({ email: 'ana@correo.com' });
    await service.activate({ code, deviceId: 'eq-1' });
    expect((await service.entitlement({ deviceId: 'eq-1' })).level).toBe('licencia');

    await service.revoke(code);
    advance(DAY_MS);
    const despues = await service.entitlement({ deviceId: 'eq-1' });
    expect(despues.level).toBe('prueba');
    expect(despues.status).toBe('revocada');
    expect(despues.capabilities.muestraCifrasDeInversion).toBe(true);
  });

  it('con licencia activa la prueba vencida ya no importa', async () => {
    const { service, advance } = setup();
    await service.entitlement({ deviceId: 'eq-1' });
    advance(30 * DAY_MS);
    const { code } = await service.issue({ email: 'ana@correo.com' });
    await service.activate({ code, deviceId: 'eq-1' });

    const entitlement = await service.entitlement({ deviceId: 'eq-1' });
    expect(entitlement.level).toBe('licencia');
    expect(entitlement.capabilities.topes.platillos).toBeNull();
  });

  it('un código ajeno no abre la app en otro equipo', async () => {
    const { service } = setup();
    const { code } = await service.issue({ email: 'ana@correo.com' });
    await service.activate({ code, deviceId: 'eq-1' });

    const intruso = await service.entitlement({ deviceId: 'intruso', code });
    expect(intruso.level).toBe('prueba');
    expect(intruso.licensed).toBe(false);
  });

  it('respeta los días de prueba configurados en el panel', async () => {
    const { service, store, advance } = setup();
    await store.updateSettings({ trialDays: 3 });
    await service.entitlement({ deviceId: 'eq-1' });

    advance(4 * DAY_MS);
    expect((await service.entitlement({ deviceId: 'eq-1' })).level).toBe('bloqueado');
  });
});

describe('operaciones del panel', () => {
  let ctx: ReturnType<typeof setup>;
  beforeEach(() => {
    ctx = setup();
  });

  it('reenvía el código al correo del cliente', async () => {
    const { service, mailer } = ctx;
    const { code } = await service.issue({ email: 'ana@correo.com' });
    expect(await service.resend(code)).toBe(true);
    expect(mailer.sent.at(-1)).toMatchObject({ to: 'ana@correo.com', template: 'recuperar-acceso' });
  });

  it('devuelve false al reenviar un código que no existe', async () => {
    expect(await ctx.service.resend('MRL-AAAA-BBBB')).toBe(false);
  });

  it('registra cada operación en la bitácora', async () => {
    const { service, store } = ctx;
    const { code } = await service.issue({ email: 'ana@correo.com' });
    await service.activate({ code, deviceId: 'eq-1' });
    await service.revoke(code);
    await service.reactivate(code);
    await service.freeDevices(code);
    await service.resend(code);

    const kinds = (await store.listEvents()).map((e) => e.kind);
    for (const kind of [
      'licencia-activada',
      'licencia-revocada',
      'licencia-reactivada',
      'equipos-liberados',
      'codigo-reenviado',
    ]) {
      expect(kinds).toContain(kind);
    }
  });

  it('busca licencias por código, nombre o correo y filtra por estado', async () => {
    const { service, store } = ctx;
    const a = await service.issue({ email: 'ana@correo.com', name: 'Ana Rodríguez' });
    await service.issue({ email: 'luis@correo.com', name: 'Luis Pérez' });
    await service.activate({ code: a.code, deviceId: 'eq-1' });

    expect(await store.listLicenses({ query: 'ana' })).toHaveLength(1);
    expect(await store.listLicenses({ query: a.code })).toHaveLength(1);
    expect(await store.listLicenses({ status: 'activada' })).toHaveLength(1);
    expect(await store.listLicenses({ status: 'nueva' })).toHaveLength(1);
    expect(await store.listLicenses({ status: 'todas' })).toHaveLength(2);
  });
});

/*
  El agujero que cerró esto: el `deviceId` vive en el `localStorage` del
  navegador y sobrevive a cerrar sesión y a registrarse con otro correo.
  Mientras el acceso se decidía sólo por equipo, un navegador que alguna vez
  activó una licencia se la prestaba a cualquiera que lo usara después.
*/
describe('la licencia es de la persona, no del navegador', () => {
  /** Deja una licencia de Ana activada en `eq-1`, con cuenta registrada. */
  async function conLicenciaDeAna() {
    const s = setup();
    s.store.cuentas.add('ana@correo.com');
    const { code } = await s.service.issue({ email: 'ana@correo.com', userId: 'u-ana', paymentRef: 'pi_1' });
    await s.service.activate({ code, deviceId: 'eq-1' });
    return { ...s, code };
  }

  it('Ana entra en el equipo donde activó', async () => {
    const { service } = await conLicenciaDeAna();
    const e = await service.entitlement({ deviceId: 'eq-1', userId: 'u-ana', email: 'ana@correo.com' });
    expect(e.level).toBe('licencia');
  });

  it('una cuenta nueva en el mismo navegador NO hereda la licencia', async () => {
    const { service } = await conLicenciaDeAna();
    const e = await service.entitlement({ deviceId: 'eq-1', userId: 'u-beto', email: 'beto@correo.com' });
    expect(e.level).toBe('prueba');
    expect(e.licensed).toBe(false);
    expect(e.code).toBeUndefined();
  });

  it('sin sesión, el mismo navegador tampoco abre', async () => {
    const { service } = await conLicenciaDeAna();
    const e = await service.entitlement({ deviceId: 'eq-1' });
    expect(e.level).toBe('prueba');
    expect(e.licensed).toBe(false);
  });

  it('el correo basta aunque la licencia no tenga userId', async () => {
    const s = setup();
    s.store.cuentas.add('ana@correo.com');
    const { code } = await s.service.issue({ email: 'ana@correo.com', paymentRef: 'pi_2' });
    await s.service.activate({ code, deviceId: 'eq-1' });
    const e = await s.service.entitlement({ deviceId: 'eq-1', email: 'Ana@Correo.com' });
    expect(e.level).toBe('licencia');
  });

  it('con la prueba ya vencida, el intruso queda bloqueado, no en prueba', async () => {
    const { service, advance, store } = await conLicenciaDeAna();
    await service.entitlement({ deviceId: 'eq-1', userId: 'u-beto', email: 'beto@correo.com' });
    const settings = await store.getSettings();
    advance((settings.trialDays + 1) * DAY_MS);
    const e = await service.entitlement({ deviceId: 'eq-1', userId: 'u-beto', email: 'beto@correo.com' });
    expect(e.level).toBe('bloqueado');
  });
});

describe('red de seguridad: licencias sin dueño registrado', () => {
  /** Pagó con un correo que nunca llegó a ser cuenta. */
  async function huerfana() {
    const s = setup();
    const { code } = await s.service.issue({ email: 'pago@correo.com', paymentRef: 'pi_3' });
    await s.service.activate({ code, deviceId: 'eq-1' });
    return { ...s, code };
  }

  it('sigue abriendo por equipo: quien ya pagó no se queda fuera', async () => {
    const { service } = await huerfana();
    const e = await service.entitlement({ deviceId: 'eq-1', userId: 'u-otro', email: 'otro@correo.com' });
    expect(e.level).toBe('licencia');
  });

  it('en cuanto ese correo tiene cuenta, deja de ser de cualquiera', async () => {
    const { service, store } = await huerfana();
    store.cuentas.add('pago@correo.com');
    const e = await service.entitlement({ deviceId: 'eq-1', userId: 'u-otro', email: 'otro@correo.com' });
    expect(e.level).toBe('prueba');
  });

  it('y su dueño real entra con ese correo', async () => {
    const { service, store } = await huerfana();
    store.cuentas.add('pago@correo.com');
    const e = await service.entitlement({ deviceId: 'eq-1', email: 'pago@correo.com' });
    expect(e.level).toBe('licencia');
  });

  it('deja rastro en la bitácora del servidor cada vez que se usa', async () => {
    const { service } = await huerfana();
    const avisos: string[] = [];
    const original = console.warn;
    console.warn = (msg: unknown) => void avisos.push(String(msg));
    try {
      await service.entitlement({ deviceId: 'eq-1', userId: 'u-otro', email: 'otro@correo.com' });
    } finally {
      console.warn = original;
    }
    expect(avisos).toHaveLength(1);
    expect(avisos[0]).toContain('no tiene dueño registrado');
    expect(avisos[0]).toContain('eq-1');
  });
});

describe('a quien pagó nunca se le dice que su prueba terminó', () => {
  /*
    El defecto en producción: cuentas con licencia activa leyendo «Tu prueba
    terminó». La prueba de 7 días vive en el equipo y sigue venciendo aunque
    la persona compre el día dos — eso está bien. Lo que no puede salir de
    aquí es la etiqueta de esa prueba vencida hacia una cuenta con licencia.
  */
  const comprarYEsperar = async () => {
    const { service, advance } = setup();
    // Abre la app: aquí arranca su prueba de 7 días.
    await service.entitlement({ deviceId: 'equipo-de-ana' });
    // Compra al segundo día, como cualquiera que se convence pronto.
    advance(2 * DAY_MS);
    const { code } = await service.issue({ email: 'ana@correo.com', name: 'Ana', amount: 2450 });
    await service.activate({ code, deviceId: 'equipo-de-ana' });
    // Y vuelve cuando esos 7 días ya pasaron hace rato.
    advance(8 * DAY_MS);
    return service.entitlement({ deviceId: 'equipo-de-ana', email: 'ana@correo.com' });
  };

  it('la etiqueta dice lo que compró, no cómo fue su prueba', async () => {
    const ent = await comprarYEsperar();
    expect(ent.level).toBe('licencia');
    expect(ent.licensed).toBe(true);
    expect(ent.trial.label).toBe('Acceso de por vida');
    expect(ent.trial.label).not.toMatch(/prueba/i);
  });

  it('las fechas de la prueba siguen siendo ciertas: lo que cambia es el letrero', async () => {
    // No se falsea el dato. El panel y el KPI de demos siguen viendo que esa
    // prueba corrió y venció; lo que no se hace es decírselo a quien pagó.
    const ent = await comprarYEsperar();
    expect(ent.trial.expired).toBe(true);
    expect(ent.trial.daysLeft).toBe(0);
    expect(ent.trial.expiresAt).toBe(ent.trial.startedAt + 7 * DAY_MS);
  });

  it('sin licencia la etiqueta sí cuenta la verdad de la prueba', async () => {
    const { service, advance } = setup();
    await service.entitlement({ deviceId: 'equipo-sin-pago' });
    advance(10 * DAY_MS);
    const ent = await service.entitlement({ deviceId: 'equipo-sin-pago' });

    expect(ent.level).toBe('bloqueado');
    expect(ent.trial.label).toBe('Tu prueba terminó');
  });
});

describe('borrar los datos del navegador no le quema un lugar a quien pagó', () => {
  /*
    El defecto que esto cierra. El `deviceId` vive en el `localStorage` y muere
    con él, así que cada limpieza del navegador se presentaba como un equipo
    nuevo. Tres limpiezas gastaban los tres lugares de su propia licencia y la
    cuarta lo dejaba en 'bloqueado', leyendo «Tu prueba terminó» — a alguien
    que había pagado acceso de por vida.
  */
  const limpiarNavegador = async (
    service: LicenseService,
    correo: string,
    vez: number,
  ): Promise<{ deviceId: string; level: string }> => {
    // Cada limpieza genera un deviceId nuevo: es lo que hace `getDeviceId()`.
    const deviceId = `navegador-limpio-${vez}`;
    const ent = await service.entitlement({ deviceId, email: correo });
    return { deviceId, level: ent.level };
  };

  it('a la cuarta limpieza sigue entrando, y su licencia no acumula equipos', async () => {
    const { service, store, advance } = setup();
    await service.issue({ email: 'ana@correo.com' });

    const niveles: string[] = [];
    for (let vez = 1; vez <= 5; vez++) {
      const { level } = await limpiarNavegador(service, 'ana@correo.com', vez);
      niveles.push(level);
      advance(DAY_MS);
    }

    expect(niveles).toEqual(['licencia', 'licencia', 'licencia', 'licencia', 'licencia']);

    // El acceso va con la cuenta: ningún navegador se registra en la licencia.
    const license = (await store.listLicenses({}))[0];
    expect(license.devices).toHaveLength(0);
    expect(license.status).toBe('activada');
  });

  it('la secuencia completa del reporte, día por día', async () => {
    /*
      Así se veía desde afuera y por eso costó encontrarlo: el navegador recién
      limpiado estrena prueba de 7 días, así que la persona entra normal y el
      problema aparece una semana después. Antes: el cuarto navegador no
      alcanzaba lugar en su licencia, corría su prueba nueva, y al octavo día
      caía en 'bloqueado' con «Tu prueba terminó» — habiendo pagado.
    */
    const { service, advance } = setup();
    await service.issue({ email: 'ana@correo.com' });
    for (let vez = 1; vez <= 3; vez++) {
      await limpiarNavegador(service, 'ana@correo.com', vez);
      advance(DAY_MS);
    }

    const cuarta = await service.entitlement({ deviceId: 'cuarta-limpieza', email: 'ana@correo.com' });
    expect(cuarta.level).toBe('licencia');
    expect(cuarta.trial.expired).toBe(false);

    // Ocho días después, con la prueba de ese navegador ya vencida.
    advance(8 * DAY_MS);
    const despues = await service.entitlement({ deviceId: 'cuarta-limpieza', email: 'ana@correo.com' });

    expect(despues.trial.expired).toBe(true);
    expect(despues.level).toBe('licencia');
    expect(despues.licensed).toBe(true);
    expect(despues.trial.label).toBe('Acceso de por vida');
  });
});

describe('los equipos de una licencia, desde el panel', () => {
  const conTresEquipos = async () => {
    const s = setup();
    const { code } = await s.service.issue({ email: 'ana@correo.com' });
    for (const device of ['eq-1', 'eq-2', 'eq-3']) {
      await s.service.entitlement({ deviceId: device });
      await s.service.activate({ code, deviceId: device });
      s.advance(DAY_MS);
    }
    return { ...s, code };
  };

  it('los lista del más reciente al más olvidado', async () => {
    const { service, code } = await conTresEquipos();
    const equipos = (await service.equiposDe(code))!;

    expect(equipos.map((e) => e.deviceId)).toEqual(['eq-3', 'eq-2', 'eq-1']);
    expect(equipos[0].ultimoUso).toBeGreaterThan(equipos[2].ultimoUso!);
  });

  it('libera uno sin tocar los otros dos', async () => {
    const { service, store, code } = await conTresEquipos();
    const license = await service.freeDevice(code, 'eq-2');

    expect(license!.devices.sort()).toEqual(['eq-1', 'eq-3']);
    // Sigue activada: liberar uno no es liberar todos.
    expect(license!.status).toBe('activada');
    expect((await store.listEvents())[0]).toMatchObject({ kind: 'equipos-liberados', meta: { deviceId: 'eq-2' } });
  });

  it('no inventa nada con un equipo o un código que no existe', async () => {
    const { service, code } = await conTresEquipos();
    expect(await service.freeDevice(code, 'equipo-fantasma')).toBeUndefined();
    expect(await service.freeDevice('MRL-AAAA-BBBB', 'eq-1')).toBeUndefined();
    expect(await service.equiposDe('MRL-AAAA-BBBB')).toBeUndefined();
  });

  it('el equipo liberado sigue entrando con su cuenta: el acceso no depende del aparato', async () => {
    const { service, code } = await conTresEquipos();
    await service.freeDevice(code, 'eq-1');

    const ent = await service.entitlement({ deviceId: 'eq-1', email: 'ana@correo.com' });
    expect(ent.level).toBe('licencia');
  });
});

describe('acceso por cuenta, sin códigos ni tope de equipos', () => {
  it('quien compró entra en diez aparatos distintos con su cuenta', async () => {
    const { service } = setup();
    await service.issue({ email: 'Ana@Correo.com' });
    for (let i = 1; i <= 10; i++) {
      const ent = await service.entitlement({ deviceId: `aparato-${i}`, email: 'ana@correo.com' });
      expect(ent.level).toBe('licencia');
    }
  });

  it('el primer acceso marca la compra como activada y la amarra a la cuenta', async () => {
    const { service, store } = setup();
    const { code } = await service.issue({ email: 'ana@correo.com' });
    await service.entitlement({ deviceId: 'x', userId: 'u-ana', email: 'ana@correo.com' });
    const l = (await store.findLicense(code))!;
    expect(l.status).toBe('activada');
    expect(l.userId).toBe('u-ana');
  });

  it('una compra reembolsada o revocada ya no abre en ningún aparato', async () => {
    const { service } = setup();
    const { code } = await service.issue({ email: 'ana@correo.com' });
    await service.entitlement({ deviceId: 'a', email: 'ana@correo.com' });
    await service.refund(code);
    expect((await service.entitlement({ deviceId: 'b', email: 'ana@correo.com' })).licensed).toBe(false);
  });

  it('una cuenta sin compra sigue en prueba', async () => {
    const { service } = setup();
    await service.issue({ email: 'otra@correo.com' });
    expect((await service.entitlement({ deviceId: 'a', email: 'ana@correo.com' })).level).toBe('prueba');
  });
});

describe('el precio de cada quien', () => {
  it('cobra la oferta durante la prueba y el normal al vencer, y no arranca la prueba al preguntar', async () => {
    const { service, store, advance } = setup();
    const { price, trialPrice, trialDays } = await service.settings();
    expect((await service.precioPara('eq')).price).toBe(trialPrice);
    expect(await store.getTrial('eq')).toBeUndefined();
    await service.entitlement({ deviceId: 'eq' });
    expect(await service.precioPara('eq')).toEqual({ price: trialPrice, listPrice: price, offerEndsAt: START + trialDays * DAY_MS });
    advance(trialDays * DAY_MS);
    expect(await service.precioPara('eq')).toEqual({ price, listPrice: null, offerEndsAt: null });
  });
});
