'use client';

import { Fragment, useCallback, useEffect, useMemo, useState } from 'react';
import { money } from '@/domain/format';
import { LICENSE_STATUS_LABELS, type License, type LicenseStatus } from '@/domain/license';
import { PERIODS, PERIOD_LABELS, type PeriodId } from '@/domain/period';
import type { AdminSummary } from '@/server/admin/metrics';
import { ESTADO_LABELS, type AccountRow, type EstadoCuenta } from '@/server/admin/accounts';
import type { LicenciaHuerfana, ResumenDeDuenos } from '@/server/admin/licenciasHuerfanas';
import type { AdminEvent, AdminSettings } from '@/server/licensing/store';

type Page = 'resumen' | 'cuentas' | 'licencias' | 'huerfanas' | 'clientes' | 'ajustes' | 'registro';

const NAV: Array<{ id: Page; label: string }> = [
  { id: 'resumen', label: 'Resumen' },
  { id: 'cuentas', label: 'Cuentas' },
  { id: 'licencias', label: 'Licencias' },
  { id: 'huerfanas', label: 'Sin dueño' },
  { id: 'clientes', label: 'Clientes' },
  { id: 'ajustes', label: 'Ajustes' },
  { id: 'registro', label: 'Registro' },
];

const STATUS_COLOR: Record<LicenseStatus, string> = {
  activada: '#1f8a5a',
  nueva: '#e8a317',
  revocada: '#d63a26',
  reembolsada: '#7b756e',
};

const ESTADO_COLOR: Record<EstadoCuenta, string> = {
  pago: '#1f8a5a',
  'en-prueba': '#e8a317',
  'prueba-vencida': '#d63a26',
  'sin-actividad': '#7b756e',
};

const TOKEN_KEY = 'mrl.admin.token';

/** Panel del dueño (README § 2). Desktop 1440×900. */
export default function AdminPage() {
  const [token, setToken] = useState('');
  const [authed, setAuthed] = useState(false);
  const [page, setPage] = useState<Page>('resumen');
  const [period, setPeriod] = useState<PeriodId>('mes');
  const [range, setRange] = useState({ from: '', to: '' });
  const [summary, setSummary] = useState<AdminSummary | null>(null);
  const [licenses, setLicenses] = useState<License[]>([]);
  const [events, setEvents] = useState<AdminEvent[]>([]);
  const [settings, setSettings] = useState<AdminSettings | null>(null);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<LicenseStatus | 'todas'>('todas');
  const [issuing, setIssuing] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', source: 'manual', amount: '' });
  const [message, setMessage] = useState<string | null>(null);
  const [accounts, setAccounts] = useState<AccountRow[]>([]);
  const [accountsTotal, setAccountsTotal] = useState(0);
  const [accountQuery, setAccountQuery] = useState('');
  const [estadoFilter, setEstadoFilter] = useState<EstadoCuenta | 'todas'>('todas');
  const [soloAbandonadas, setSoloAbandonadas] = useState(false);
  const [huerfanas, setHuerfanas] = useState<LicenciaHuerfana[]>([]);
  /** La licencia cuyos equipos están abiertos, con lo que se leyó de ellos. */
  const [equiposAbiertos, setEquiposAbiertos] = useState<string | null>(null);
  const [equipos, setEquipos] = useState<EquipoDeLicencia[]>([]);
  const [duenos, setDuenos] = useState<ResumenDeDuenos | null>(null);

  /**
   * El acceso al panel lo decide el servidor con el `role` de la cuenta.
   * El token sólo queda como respaldo de operación, para automatizar sin
   * abrir sesión.
   */
  useEffect(() => {
    let vivo = true;
    (async () => {
      try {
        const r = await fetch('/api/auth/me');
        const data = (await r.json()) as { user?: { role?: string } | null };
        if (vivo && data.user?.role === 'admin') {
          setAuthed(true);
          return;
        }
      } catch {
        // Sin red se cae al respaldo del token.
      }
      const stored = window.localStorage.getItem(TOKEN_KEY);
      if (vivo && stored) {
        setToken(stored);
        setAuthed(true);
      }
    })();
    return () => {
      vivo = false;
    };
  }, []);

  const call = useCallback(
    async (path: string, init: RequestInit = {}) => {
      const response = await fetch(path, {
        ...init,
        headers: {
          ...(init.headers ?? {}),
          'Content-Type': 'application/json',
          // Va vacío cuando la sesión ya es de admin: el servidor la lee de la cookie.
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      if (response.status === 401) {
        setAuthed(false);
        window.localStorage.removeItem(TOKEN_KEY);
        throw new Error('no-autorizado');
      }
      return response.json();
    },
    [token],
  );

  const loadAccounts = useCallback(async () => {
    if (!authed) return;
    try {
      const params = new URLSearchParams();
      if (accountQuery.trim()) params.set('q', accountQuery.trim());
      if (estadoFilter !== 'todas') params.set('estado', estadoFilter);
      if (soloAbandonadas) params.set('abandonadas', '1');
      const data = await call(`/api/admin/accounts?${params}`);
      setAccounts(data.accounts ?? []);
      setAccountsTotal(data.total ?? 0);
    } catch {
      // El 401 ya devolvió al formulario de acceso.
    }
  }, [authed, call, accountQuery, estadoFilter, soloAbandonadas]);

  useEffect(() => {
    const t = setTimeout(loadAccounts, 200);
    return () => clearTimeout(t);
  }, [loadAccounts]);

  const loadHuerfanas = useCallback(async () => {
    if (!authed) return;
    try {
      const data = await call('/api/admin/licencias-huerfanas');
      setHuerfanas(data.huerfanas ?? []);
      setDuenos(data.resumen ?? null);
    } catch {
      // El 401 ya devolvió al formulario de acceso.
    }
  }, [authed, call]);

  useEffect(() => {
    void loadHuerfanas();
  }, [loadHuerfanas]);

  /** Le pone dueño a una licencia huérfana: deja de abrir para cualquiera. */
  const asignarDueno = useCallback(
    async (code: string, email: string) => {
      try {
        const data = await call('/api/admin/licencias-huerfanas', {
          method: 'POST',
          body: JSON.stringify({ code, email }),
        });
        setMessage(data.ok ? `Listo: ${code} queda a nombre de ${email}.` : (data.message ?? 'No se pudo.'));
        await loadHuerfanas();
        await loadAccounts();
      } catch {
        setMessage('No se pudo asignar el dueño.');
      }
    },
    [call, loadHuerfanas, loadAccounts],
  );

  /** Revoca todas las licencias vigentes de un correo. */
  const revocarPorCorreo = useCallback(
    async (email: string) => {
      const ok = window.confirm(
        `¿Revocar todas las licencias de ${email}? Esa persona pierde el acceso en todos sus equipos.`,
      );
      if (!ok) return;
      try {
        const data = await call('/api/admin/licencias-huerfanas', {
          method: 'POST',
          body: JSON.stringify({ revocarCorreo: email }),
        });
        const revocadas: string[] = data.revocadas ?? [];
        setMessage(
          revocadas.length
            ? `Revocadas ${revocadas.length}: ${revocadas.join(', ')}.`
            : `${email} no tenía licencias vigentes.`,
        );
        await loadHuerfanas();
        await loadAccounts();
      } catch {
        setMessage('No se pudo revocar.');
      }
    },
    [call, loadHuerfanas, loadAccounts],
  );

  /** Desbloquea a mano: emite una licencia atada a esa cuenta. */
  const desbloquear = useCallback(
    async (fila: AccountRow) => {
      const ok = window.confirm(
        `¿Desbloquear el acceso de ${fila.email}? Se le emite una licencia atada a su cuenta, ` +
          'como si hubiera pagado. Queda registrada con origen "manual".',
      );
      if (!ok) return;
      try {
        const data = await call('/api/licenses', {
          method: 'POST',
          body: JSON.stringify({ email: fila.email, name: fila.name, userId: fila.userId, source: 'manual' }),
        });
        setMessage(
          data.alreadyIssued
            ? `${fila.email} ya tenía la licencia ${data.code}.`
            : `Listo: ${fila.email} queda con la licencia ${data.code}.`,
        );
        await loadAccounts();
      } catch {
        setMessage('No se pudo desbloquear. Vuelve a intentar.');
      }
    },
    [call, loadAccounts],
  );

  const load = useCallback(async () => {
    if (!authed) return;
    try {
      const params = new URLSearchParams({ period, ...(period === 'personalizado' ? range : {}) });
      const [summaryData, licenseData, eventData] = await Promise.all([
        call(`/api/admin/summary?${params}`),
        call(`/api/licenses?q=${encodeURIComponent(query)}&status=${statusFilter}`),
        call('/api/admin/events?limit=60'),
      ]);
      setSummary(summaryData.summary);
      setLicenses(licenseData.licenses ?? []);
      setSettings(licenseData.settings ?? null);
      setEvents(eventData.events ?? []);
    } catch {
      // El 401 ya devolvió al formulario de acceso.
    }
  }, [authed, call, period, range, query, statusFilter]);

  useEffect(() => {
    void load();
  }, [load]);

  const customers = useMemo(() => {
    const map = new Map<string, { email: string; name?: string; licenses: License[]; paid: number }>();
    for (const license of licenses) {
      const key = license.email ?? 'sin correo';
      const entry = map.get(key) ?? { email: key, name: license.name, licenses: [], paid: 0 };
      entry.licenses.push(license);
      entry.paid += license.status === 'reembolsada' ? 0 : (license.amount ?? 0);
      map.set(key, entry);
    }
    return [...map.values()].sort((a, b) => b.paid - a.paid);
  }, [licenses]);

  const act = async (code: string, action: string) => {
    await call(`/api/licenses/${code}/${action}`, { method: 'POST' });
    setMessage(`Licencia ${code}: ${action}`);
    await load();
  };

  /** Abre —o cierra— la lista de equipos de una licencia. */
  const verEquipos = async (code: string) => {
    if (equiposAbiertos === code) {
      setEquiposAbiertos(null);
      setEquipos([]);
      return;
    }
    setEquiposAbiertos(code);
    setEquipos([]);
    const data = await call(`/api/licenses/${code}/devices`);
    setEquipos((data?.equipos as EquipoDeLicencia[]) ?? []);
  };

  /**
   * Saca un equipo de la licencia. No es lo mismo que «Liberar», que los quita
   * todos: esto es para «cambié de teléfono y ya no uso el viejo».
   */
  const liberarUnEquipo = async (code: string, deviceId: string) => {
    if (!window.confirm(`¿Sacar este equipo de ${code}? La persona entra de nuevo la próxima vez que abra la app.`)) {
      return;
    }
    await call(`/api/licenses/${code}/free-device`, { method: 'POST', body: JSON.stringify({ deviceId }) });
    setMessage(`Licencia ${code}: un equipo liberado`);
    const data = await call(`/api/licenses/${code}/devices`);
    setEquipos((data?.equipos as EquipoDeLicencia[]) ?? []);
    await load();
  };

  if (!authed) {
    return (
      <main style={{ display: 'grid', placeItems: 'center', minHeight: '100dvh', padding: 24 }}>
        <div style={{ width: 360 }}>
          <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: 26, letterSpacing: '-.02em' }}>
            Panel de MiRestauranteListo
          </h1>
          <p style={{ fontSize: 13.5, color: 'var(--color-neutral-600)' }}>
            Entra con tu cuenta desde la app: si tiene permiso de administrador, el servidor te trae aquí solo. El
            token de <code>ADMIN_TOKEN</code> es el respaldo para operar sin sesión.
          </p>
          <input
            type="password"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder="Token"
            style={{
              width: '100%',
              height: 46,
              marginTop: 12,
              padding: '0 14px',
              borderRadius: 999,
              border: '1.5px solid var(--color-divider)',
            }}
          />
          <button
            type="button"
            onClick={() => {
              window.localStorage.setItem(TOKEN_KEY, token);
              setAuthed(true);
            }}
            style={{
              width: '100%',
              height: 46,
              marginTop: 10,
              borderRadius: 999,
              border: 'none',
              background: 'var(--color-accent)',
              color: '#fff',
              fontWeight: 800,
              cursor: 'pointer',
            }}
          >
            Entrar
          </button>
        </div>
      </main>
    );
  }

  return (
    <div style={{ display: 'flex', minHeight: '100dvh' }}>
      <aside
        style={{
          width: 248,
          flexShrink: 0,
          background: '#211f1d',
          color: '#f6f2ef',
          padding: '24px 16px',
          display: 'flex',
          flexDirection: 'column',
          gap: 6,
        }}
      >
        <div style={{ fontFamily: 'var(--font-heading)', fontSize: 18, padding: '0 10px 18px' }}>
          MiRestauranteListo
        </div>
        {NAV.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setPage(item.id)}
            style={{
              textAlign: 'left',
              border: 'none',
              borderRadius: 12,
              padding: '11px 14px',
              cursor: 'pointer',
              background: page === item.id ? 'var(--color-accent)' : 'transparent',
              color: page === item.id ? '#fff' : 'rgba(246,242,239,.75)',
              fontWeight: page === item.id ? 800 : 600,
              fontSize: 14,
              display: 'flex',
              justifyContent: 'space-between',
            }}
          >
            {item.label}
            {item.id === 'cuentas' ? <span>{accountsTotal || ''}</span> : null}
            {item.id === 'licencias' ? <span>{licenses.length}</span> : null}
            {item.id === 'registro' ? <span>{events.length}</span> : null}
          </button>
        ))}

        <div style={{ marginTop: 'auto', background: 'rgba(255,255,255,.07)', borderRadius: 16, padding: 14 }}>
          <div style={{ fontSize: 12, opacity: 0.7 }}>Pago único</div>
          <div style={{ fontFamily: 'var(--font-heading)', fontSize: 22 }}>{money(settings?.price ?? 2450)}</div>
          <div style={{ fontSize: 12, opacity: 0.7, marginTop: 6 }}>
            {settings?.trialDays ?? 7} días de prueba · {settings?.maxDevices ?? 3} equipos por licencia
          </div>
        </div>
      </aside>

      <main style={{ flex: 1, padding: '28px 34px', background: 'var(--color-bg)' }}>
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 20 }}>
          <div>
            <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: 26, letterSpacing: '-.02em', margin: 0 }}>
              {NAV.find((n) => n.id === page)?.label}
            </h1>
            <p style={{ fontSize: 13, color: 'var(--color-neutral-600)', margin: '4px 0 0' }}>
              {page === 'resumen'
                ? (summary?.period.description ?? 'Cargando…')
                : page === 'cuentas'
                ? 'Todas las personas registradas, hayan pagado o no'
                : page === 'huerfanas'
                  ? 'Licencias que abren por equipo porque nadie las reclama'
                : page === 'licencias'
                  ? 'Códigos emitidos, equipos y estado'
                  : page === 'clientes'
                    ? 'Quién compró y cuánto pagó'
                    : page === 'ajustes'
                      ? 'Precio, prueba, equipos y garantía'
                      : 'Todo lo que pasó, en orden'}
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button
              type="button"
              onClick={async () => {
                await call('/api/licenses', {
                  method: 'POST',
                  body: JSON.stringify({
                    email: `simulado${Date.now()}@correo.com`,
                    name: 'Pago simulado',
                    source: 'checkout',
                  }),
                });
                setMessage('Pago simulado recibido');
                await load();
              }}
              style={secondaryButton}
            >
              Simular pago recibido
            </button>
            <button type="button" onClick={() => setIssuing((v) => !v)} style={primaryButton}>
              Emitir licencia
            </button>
          </div>
        </header>

        {message ? (
          <div style={{ marginTop: 14, padding: '10px 14px', borderRadius: 12, background: 'var(--color-accent-100)', fontSize: 13 }}>
            {message}
          </div>
        ) : null}

        {issuing ? (
          <section style={{ ...card, marginTop: 18, display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: 12, alignItems: 'end' }}>
            {(
              [
                ['name', 'Nombre'],
                ['email', 'Correo'],
                ['source', 'Origen'],
                ['amount', 'Monto'],
              ] as Array<[keyof typeof form, string]>
            ).map(([key, label]) => (
              <label key={key} style={{ fontSize: 12, fontWeight: 700, color: 'var(--color-neutral-600)' }}>
                {label}
                <input
                  value={form[key]}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                  style={{ width: '100%', height: 42, marginTop: 6, padding: '0 12px', borderRadius: 999, border: '1.5px solid var(--color-divider)' }}
                />
              </label>
            ))}
            <button
              type="button"
              onClick={async () => {
                const result = await call('/api/licenses', {
                  method: 'POST',
                  // Vacío usa el precio del panel; un 0 escrito a mano es 0 (licencia de
                  // cortesía o de prueba), no el precio completo.
                  body: JSON.stringify({ ...form, amount: form.amount.trim() === '' ? undefined : Number(form.amount) }),
                });
                setMessage(result.code ? `Licencia ${result.code} emitida` : 'No se pudo emitir');
                setForm({ name: '', email: '', source: 'manual', amount: '' });
                setIssuing(false);
                await load();
              }}
              style={primaryButton}
            >
              Generar
            </button>
          </section>
        ) : null}

        {page === 'resumen' && summary ? (
          <Resumen
            summary={summary}
            period={period}
            range={range}
            onPeriod={setPeriod}
            onRange={setRange}
          />
        ) : null}

        {page === 'cuentas' ? (
          <Cuentas
            filas={accounts}
            total={accountsTotal}
            query={accountQuery}
            setQuery={setAccountQuery}
            estado={estadoFilter}
            setEstado={setEstadoFilter}
            soloAbandonadas={soloAbandonadas}
            setSoloAbandonadas={setSoloAbandonadas}
            onDesbloquear={desbloquear}
          />
        ) : null}

        {page === 'huerfanas' ? (
          <SinDueno
            filas={huerfanas}
            resumen={duenos}
            onAsignar={asignarDueno}
            onRevocarCorreo={revocarPorCorreo}
          />
        ) : null}

        {page === 'licencias' ? (
          <section style={{ marginTop: 20 }}>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar por código, nombre o correo"
                style={{ height: 42, padding: '0 14px', borderRadius: 999, border: '1.5px solid var(--color-divider)', minWidth: 280 }}
              />
              {(['todas', 'activada', 'nueva', 'revocada', 'reembolsada'] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  style={{
                    ...chip,
                    background: statusFilter === status ? 'var(--color-accent-100)' : 'transparent',
                    borderColor: statusFilter === status ? 'var(--color-accent)' : 'var(--color-divider)',
                  }}
                >
                  {status === 'todas' ? 'Todas' : LICENSE_STATUS_LABELS[status]}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  const rows = [
                    ['codigo', 'estado', 'correo', 'nombre', 'origen', 'monto', 'equipos', 'creada'],
                    ...licenses.map((l) => [
                      l.code,
                      l.status,
                      l.email ?? '',
                      l.name ?? '',
                      l.source ?? '',
                      String(l.amount ?? 0),
                      String(l.devices.length),
                      new Date(l.createdAt).toISOString(),
                    ]),
                  ];
                  const csv = rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(',')).join('\n');
                  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
                  const link = document.createElement('a');
                  link.href = url;
                  link.download = 'licencias.csv';
                  link.click();
                  URL.revokeObjectURL(url);
                }}
                style={secondaryButton}
              >
                Exportar CSV
              </button>
            </div>

            <div style={{ ...card, marginTop: 14, padding: 0, overflow: 'hidden' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                <thead>
                  <tr style={{ background: 'var(--color-neutral-200)', textAlign: 'left' }}>
                    {['Código', 'Estado', 'Cliente', 'Origen', 'Monto', 'Equipos', 'Acciones'].map((h) => (
                      <th key={h} style={{ padding: '12px 14px', fontSize: 11.5, letterSpacing: '.04em', textTransform: 'uppercase' }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {licenses.map((license) => (
                    <Fragment key={license.code}>
                    <tr style={{ borderTop: '1px solid var(--color-divider)' }}>
                      <td style={cell}>{license.code}</td>
                      <td style={cell}>
                        <span style={{ ...tag, background: `${STATUS_COLOR[license.status]}22`, color: STATUS_COLOR[license.status] }}>
                          {LICENSE_STATUS_LABELS[license.status]}
                        </span>
                      </td>
                      <td style={cell}>
                        <div>{license.name ?? '—'}</div>
                        <div style={{ color: 'var(--color-neutral-600)', fontSize: 12 }}>{license.email}</div>
                      </td>
                      <td style={cell}>{license.source}</td>
                      <td style={cell}>{money(license.amount ?? 0)}</td>
                      <td style={cell}>
                        <button
                          type="button"
                          style={{ ...miniButton, minWidth: 74 }}
                          onClick={() => verEquipos(license.code)}
                          aria-expanded={equiposAbiertos === license.code}
                        >
                          {license.devices.length} de {settings?.maxDevices ?? 3}
                          {equiposAbiertos === license.code ? ' ▴' : ' ▾'}
                        </button>
                      </td>
                      <td style={cell}>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                          <button type="button" style={miniButton} onClick={() => navigator.clipboard?.writeText(license.code)}>
                            Copiar
                          </button>
                          <button type="button" style={miniButton} onClick={() => act(license.code, 'resend')}>
                            Reenviar
                          </button>
                          <button type="button" style={miniButton} onClick={() => act(license.code, 'free-devices')}>
                            Liberar
                          </button>
                          <button
                            type="button"
                            style={miniButton}
                            onClick={() => act(license.code, license.status === 'revocada' ? 'reactivate' : 'revoke')}
                          >
                            {license.status === 'revocada' ? 'Reactivar' : 'Revocar'}
                          </button>
                          <button type="button" style={miniButton} onClick={() => act(license.code, 'refund')}>
                            Reembolso
                          </button>
                        </div>
                      </td>
                    </tr>
                    {equiposAbiertos === license.code ? (
                      <tr style={{ background: 'var(--color-neutral-100)' }}>
                        <td colSpan={7} style={{ padding: '10px 14px 14px' }}>
                          <Equipos
                            equipos={equipos}
                            onLiberar={(deviceId) => liberarUnEquipo(license.code, deviceId)}
                          />
                        </td>
                      </tr>
                    ) : null}
                    </Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ) : null}

        {page === 'clientes' ? (
          <section style={{ marginTop: 20, display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 14 }}>
            {customers.map((customer) => (
              <div key={customer.email} style={card}>
                <div style={{ fontWeight: 800, fontSize: 15 }}>{customer.name ?? customer.email}</div>
                <div style={{ fontSize: 12.5, color: 'var(--color-neutral-600)' }}>{customer.email}</div>
                <div style={{ marginTop: 10, fontSize: 13 }}>
                  {customer.licenses.length} licencia(s) · {money(customer.paid)} pagados
                </div>
                <div style={{ marginTop: 6, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {customer.licenses.map((l) => (
                    <span key={l.code} style={{ ...tag, background: `${STATUS_COLOR[l.status]}22`, color: STATUS_COLOR[l.status] }}>
                      {l.code}
                    </span>
                  ))}
                </div>
                <a href={`mailto:${customer.email}`} style={{ display: 'inline-block', marginTop: 12, fontSize: 13, fontWeight: 700, color: 'var(--color-accent-800)' }}>
                  Escribirle por correo →
                </a>
              </div>
            ))}
          </section>
        ) : null}

        {page === 'ajustes' && settings ? (
          <Ajustes
            settings={settings}
            onSave={async (patch) => {
              const result = await call('/api/admin/settings', { method: 'PATCH', body: JSON.stringify(patch) });
              setSettings(result.settings);
              setMessage('Ajustes actualizados');
              await load();
            }}
            onConnectStripe={async () => call('/api/admin/stripe-webhook', { method: 'POST' })}
            onWipeEvents={async () => {
              await call('/api/admin/events', { method: 'DELETE' });
              setMessage('Bitácora borrada');
              await load();
            }}
          />
        ) : null}

        {page === 'registro' ? (
          <section style={{ ...card, marginTop: 20 }}>
            {events.map((event) => (
              <div key={event.id} style={{ display: 'flex', gap: 12, padding: '10px 0', borderBottom: '1px solid var(--color-divider)' }}>
                <span
                  style={{
                    width: 9,
                    height: 9,
                    borderRadius: 999,
                    marginTop: 6,
                    background: event.kind.includes('revocada') || event.kind.includes('reembolsada') ? '#d63a26' : event.kind.includes('pago') ? '#1f8a5a' : '#e8a317',
                    flexShrink: 0,
                  }}
                />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13.5 }}>{event.message}</div>
                  <div style={{ fontSize: 11.5, color: 'var(--color-neutral-600)' }}>
                    {new Date(event.createdAt).toLocaleString('es-MX')}
                  </div>
                </div>
              </div>
            ))}
            {!events.length ? <div style={{ fontSize: 13, color: 'var(--color-neutral-600)' }}>Sin eventos todavía.</div> : null}
          </section>
        ) : null}
      </main>
    </div>
  );
}

function Resumen({
  summary,
  period,
  range,
  onPeriod,
  onRange,
}: {
  summary: AdminSummary;
  period: PeriodId;
  range: { from: string; to: string };
  onPeriod: (id: PeriodId) => void;
  onRange: (range: { from: string; to: string }) => void;
}) {
  return (
    <>
      <section style={{ marginTop: 18, display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        {PERIODS.map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => onPeriod(id)}
            style={{
              ...chip,
              background: period === id ? 'var(--color-accent-100)' : 'transparent',
              borderColor: period === id ? 'var(--color-accent)' : 'var(--color-divider)',
            }}
          >
            {PERIOD_LABELS[id]}
          </button>
        ))}
        {period === 'personalizado' ? (
          <>
            <input type="date" value={range.from} onChange={(e) => onRange({ ...range, from: e.target.value })} style={dateInput} />
            <input type="date" value={range.to} onChange={(e) => onRange({ ...range, to: e.target.value })} style={dateInput} />
          </>
        ) : null}
      </section>

      <section style={{ marginTop: 16, display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 14 }}>
        <Kpi title="Ingresos netos" value={money(summary.net)} hint={`Bruto ${money(summary.gross)} · reembolsado ${money(summary.refunded)}`} />
        <Kpi title="Licencias del periodo" value={String(summary.issued)} hint={`${summary.activated} activadas · ${summary.notActivated} sin activar`} />
        <Kpi
          title="Reembolsos"
          value={`${summary.refundRatePct}%`}
          hint={`${summary.refundedOrdersPct}% de las órdenes`}
          alert={summary.refundAlert}
        />
        <Kpi
          title="Demos terminadas sin pagar"
          value={String(summary.demos.finishedWithoutPaying)}
          hint={`${summary.finishedWithoutPayingPct}% de las demos concluidas`}
        />
      </section>

      <section style={{ marginTop: 16, display: 'grid', gridTemplateColumns: 'minmax(0, 1.4fr) minmax(0, 1fr)', gap: 14 }}>
        <div style={card}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <h2 style={h2}>Ingresos por origen</h2>
            <span style={{ fontWeight: 800 }}>Neto {money(summary.net)}</span>
          </div>
          <div style={{ marginTop: 12, display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 10 }}>
            {summary.revenueBySource.map((row) => (
              <div key={row.source}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                  <span>{row.source}</span>
                  <span style={{ fontWeight: 700 }}>{money(row.net)}</span>
                </div>
                <div style={{ height: 8, background: 'var(--color-neutral-200)', borderRadius: 999, marginTop: 4 }}>
                  <div
                    style={{
                      width: `${summary.net > 0 ? Math.max(0, (row.net / summary.net) * 100) : 0}%`,
                      height: '100%',
                      borderRadius: 999,
                      background: 'var(--color-accent)',
                    }}
                  />
                </div>
              </div>
            ))}
            {!summary.revenueBySource.length ? <div style={{ fontSize: 13, color: 'var(--color-neutral-600)' }}>Sin ventas en el periodo.</div> : null}
          </div>

          <div style={{ marginTop: 18, display: 'flex', gap: 20, fontSize: 13 }}>
            <div>
              <div style={{ color: 'var(--color-neutral-600)' }}>Códigos emitidos</div>
              <div style={{ fontWeight: 800, fontSize: 18 }}>{summary.issued}</div>
            </div>
            <div>
              <div style={{ color: 'var(--color-neutral-600)' }}>Activados</div>
              <div style={{ fontWeight: 800, fontSize: 18 }}>{summary.activated}</div>
            </div>
            <div>
              <div style={{ color: 'var(--color-neutral-600)' }}>Sin activar</div>
              <div style={{ fontWeight: 800, fontSize: 18 }}>{summary.notActivated}</div>
            </div>
          </div>
        </div>

        <div style={card}>
          <h2 style={h2}>Requiere tu atención</h2>
          <div style={{ marginTop: 10, display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 10 }}>
            {summary.attention.map((item) => (
              <div key={item.kind} style={{ background: 'var(--color-neutral-200)', borderRadius: 14, padding: 12 }}>
                <div style={{ fontSize: 13.5, fontWeight: 700 }}>{item.title}</div>
                <div style={{ fontSize: 12.5, color: 'var(--color-neutral-600)', marginTop: 3 }}>{item.detail}</div>
              </div>
            ))}
            {!summary.attention.length ? <div style={{ fontSize: 13, color: 'var(--color-neutral-600)' }}>Nada pendiente.</div> : null}
          </div>
        </div>
      </section>

      <section style={{ ...card, marginTop: 16 }}>
        <h2 style={h2}>Cómo va la demo de prueba</h2>
        <div style={{ marginTop: 12, display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 14 }}>
          <Metric label="Demos iniciadas" value={summary.demos.started} />
          <Metric label="Demos concluidas" value={summary.demos.finished} />
          <Metric label="Concluidas sin pago" value={summary.demos.finishedWithoutPaying} />
          <Metric label="Conversión" value={`${summary.demos.conversionPct}%`} />
        </div>
        <div style={{ height: 8, background: 'var(--color-neutral-200)', borderRadius: 999, marginTop: 14 }}>
          <div style={{ width: `${summary.demos.conversionPct}%`, height: '100%', borderRadius: 999, background: 'var(--color-accent-2-500)' }} />
        </div>
        <p style={{ fontSize: 13, color: 'var(--color-neutral-600)', marginTop: 10 }}>{summary.conversionReading}</p>
      </section>

      <section style={{ ...card, marginTop: 16 }}>
        <h2 style={h2}>Últimas licencias</h2>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13, marginTop: 10 }}>
          <tbody>
            {summary.latest.map((license) => (
              <tr key={license.code} style={{ borderTop: '1px solid var(--color-divider)' }}>
                <td style={cell}>{license.code}</td>
                <td style={cell}>{license.email}</td>
                <td style={cell}>
                  <span style={{ ...tag, background: `${STATUS_COLOR[license.status]}22`, color: STATUS_COLOR[license.status] }}>
                    {LICENSE_STATUS_LABELS[license.status]}
                  </span>
                </td>
                <td style={cell}>{money(license.amount ?? 0)}</td>
                <td style={cell}>{new Date(license.createdAt).toLocaleDateString('es-MX')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}

function Ajustes({
  settings,
  onSave,
  onConnectStripe,
  onWipeEvents,
}: {
  settings: AdminSettings;
  onSave: (patch: Partial<AdminSettings>) => Promise<void>;
  onConnectStripe: () => Promise<{ ok: boolean; url?: string; secret?: string; error?: string; borrados?: string[] }>;
  onWipeEvents: () => Promise<void>;
}) {
  const [hook, setHook] = useState<{ ok: boolean; url?: string; secret?: string; error?: string; borrados?: string[] } | null>(null);
  const [draft, setDraft] = useState(settings);
  useEffect(() => setDraft(settings), [settings]);

  const fields: Array<[keyof AdminSettings, string]> = [
    ['price', 'Precio del pago único'],
    ['trialDays', 'Días de prueba'],
    ['maxDevices', 'Equipos permitidos por licencia'],
    ['referralDiscountPct', 'Descuento por referido (%)'],
    ['warrantyDays', 'Días de garantía'],
  ];

  return (
    <section style={{ marginTop: 20, display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 14 }}>
      <div style={card}>
        <h2 style={h2}>Cobro y acceso</h2>
        <div style={{ marginTop: 12, display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 12 }}>
          {fields.map(([key, label]) => (
            <label key={key} style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--color-neutral-600)' }}>
              {label}
              <input
                inputMode="decimal"
                value={String(draft[key])}
                onChange={(e) => setDraft({ ...draft, [key]: Number(e.target.value.replace(/[^0-9.]/g, '')) || 0 })}
                style={{ width: '100%', height: 42, marginTop: 6, padding: '0 12px', borderRadius: 999, border: '1.5px solid var(--color-divider)' }}
              />
            </label>
          ))}
          <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13.5, fontWeight: 700 }}>
            Activación automática
            <input
              type="checkbox"
              checked={draft.autoActivation}
              onChange={(e) => setDraft({ ...draft, autoActivation: e.target.checked })}
              style={{ width: 20, height: 20 }}
            />
          </label>
          <button type="button" onClick={() => onSave(draft)} style={primaryButton}>
            Guardar ajustes
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 14 }}>
        <div style={card}>
          <h2 style={h2}>Conectar el webhook de Stripe</h2>
          <p style={{ fontSize: 13, lineHeight: 1.55, color: 'var(--color-neutral-700)' }}>
            Crea el webhook del curso en Stripe con la dirección de este sitio. Solo reemplaza webhooks del curso; los del club no se tocan.
          </p>
          <button type="button" onClick={async () => setHook(await onConnectStripe().catch(() => ({ ok: false, error: 'No se pudo conectar.' })))} style={primaryButton}>
            Crear webhook
          </button>
          {hook && !hook.ok ? <p style={{ fontSize: 13, color: '#d63a26', fontWeight: 700 }}>{hook.error}</p> : null}
          {hook?.ok ? (
            <div style={{ marginTop: 10, fontSize: 13, lineHeight: 1.55 }}>
              <p>Listo: {hook.url}</p>
              <p style={{ fontWeight: 700 }}>Copia este secreto y pégalo en Vercel como STRIPE_WEBHOOK_SECRET. Solo se muestra esta vez.</p>
              <input readOnly value={hook.secret ?? ''} onFocus={(e) => e.currentTarget.select()} style={{ width: '100%', height: 44, padding: '0 12px', borderRadius: 12, border: '1.5px solid var(--color-divider)', fontFamily: 'monospace' }} />
            </div>
          ) : null}
        </div>

        <div style={card}>
          <h2 style={h2}>Cómo conectar el cobro real</h2>
          <ol style={{ fontSize: 13, lineHeight: 1.6, color: 'var(--color-neutral-700)', paddingLeft: 18 }}>
            <li>Crea el producto de pago único en Stripe o Mercado Pago con el precio de arriba.</li>
            <li>Apunta el webhook del proveedor a <code>/api/webhooks/payment</code>.</li>
            <li>Guarda su secreto de firma en <code>STRIPE_WEBHOOK_SECRET</code>.</li>
            <li>Configura <code>RESEND_API_KEY</code> para que salga el correo con el código.</li>
            <li>Haz una compra de prueba: la app debe desbloquearse sola, sin teclear nada.</li>
          </ol>
        </div>

        <div style={{ ...card, border: '1.5px solid #d63a26' }}>
          <h2 style={{ ...h2, color: '#d63a26' }}>Zona de riesgo</h2>
          <p style={{ fontSize: 13, color: 'var(--color-neutral-600)' }}>
            Borrar la bitácora no afecta licencias ni clientes, pero se pierde el historial de eventos.
          </p>
          <button type="button" onClick={onWipeEvents} style={{ ...secondaryButton, borderColor: '#d63a26', color: '#d63a26' }}>
            Borrar eventos
          </button>
        </div>
      </div>
    </section>
  );
}

function Kpi({ title, value, hint, alert }: { title: string; value: string; hint: string; alert?: boolean }) {
  return (
    <div style={card}>
      <div style={{ fontSize: 12.5, color: 'var(--color-neutral-600)', fontWeight: 700 }}>{title}</div>
      <div style={{ fontFamily: 'var(--font-heading)', fontSize: 28, marginTop: 4, color: alert ? '#d63a26' : 'inherit' }}>
        {value}
      </div>
      <div style={{ fontSize: 12, color: 'var(--color-neutral-600)', marginTop: 4 }}>{hint}</div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: number | string }) {
  return (
    <div>
      <div style={{ fontSize: 12.5, color: 'var(--color-neutral-600)' }}>{label}</div>
      <div style={{ fontFamily: 'var(--font-heading)', fontSize: 22 }}>{value}</div>
    </div>
  );
}

const card: React.CSSProperties = {
  background: 'var(--color-surface)',
  borderRadius: 20,
  padding: 18,
  boxShadow: 'var(--shadow-sm)',
};

const h2: React.CSSProperties = { fontFamily: 'var(--font-heading)', fontSize: 17, margin: 0, letterSpacing: '-.01em' };

const cell: React.CSSProperties = { padding: '12px 14px', verticalAlign: 'top' };

const tag: React.CSSProperties = { display: 'inline-block', padding: '3px 9px', borderRadius: 999, fontSize: 11.5, fontWeight: 800 };

const chip: React.CSSProperties = {
  height: 36,
  padding: '0 14px',
  borderRadius: 999,
  border: '1.5px solid var(--color-divider)',
  background: 'transparent',
  fontSize: 13,
  fontWeight: 700,
  cursor: 'pointer',
};

const primaryButton: React.CSSProperties = {
  height: 42,
  padding: '0 18px',
  borderRadius: 999,
  border: 'none',
  background: 'var(--color-accent)',
  color: '#fff',
  fontWeight: 800,
  fontSize: 13.5,
  cursor: 'pointer',
};

const secondaryButton: React.CSSProperties = {
  height: 42,
  padding: '0 18px',
  borderRadius: 999,
  border: '1.5px solid var(--color-divider)',
  background: 'transparent',
  color: 'var(--color-text)',
  fontWeight: 700,
  fontSize: 13.5,
  cursor: 'pointer',
};

const miniButton: React.CSSProperties = {
  height: 30,
  padding: '0 10px',
  borderRadius: 999,
  border: '1.5px solid var(--color-divider)',
  background: 'transparent',
  fontSize: 12,
  fontWeight: 700,
  cursor: 'pointer',
};

const dateInput: React.CSSProperties = {
  height: 36,
  padding: '0 12px',
  borderRadius: 999,
  border: '1.5px solid var(--color-divider)',
};

/** Vacío de verdad: un guion tenue, no un cero ni una fecha inventada. */
function Vacio() {
  return <span style={{ color: 'var(--color-neutral-600)', opacity: 0.55 }}>—</span>;
}

const fechaCorta = (ms: number): string =>
  new Date(ms).toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' });

/**
 * Cuentas: una fila por persona registrada, haya pagado o no.
 *
 * El panel se armaba sólo con licencias y pruebas, así que quien se registraba
 * y no compraba no existía para el dueño. Aquí la lista sale de la tabla de
 * cuentas. Las celdas sin dato van vacías a propósito.
 */
function Cuentas({
  filas,
  total,
  query,
  setQuery,
  estado,
  setEstado,
  soloAbandonadas,
  setSoloAbandonadas,
  onDesbloquear,
}: {
  filas: AccountRow[];
  total: number;
  query: string;
  setQuery: (v: string) => void;
  estado: EstadoCuenta | 'todas';
  setEstado: (v: EstadoCuenta | 'todas') => void;
  soloAbandonadas: boolean;
  setSoloAbandonadas: (v: boolean) => void;
  onDesbloquear: (fila: AccountRow) => void;
}) {
  const exportar = () => {
    const encabezados = [
      'correo',
      'nombre',
      'registro',
      'estado',
      'avance_hechos',
      'avance_total',
      'paso_pendiente',
      'giro',
      'presupuesto',
      'ultimo_acceso',
      'abandonada',
      'licencia',
    ];
    const rows = [
      encabezados,
      ...filas.map((f) => [
        f.email,
        f.name,
        new Date(f.createdAt).toISOString(),
        ESTADO_LABELS[f.estado],
        String(f.hechos),
        String(f.total),
        f.pasoPendiente ?? '',
        f.giro ?? '',
        f.presupuesto === undefined ? '' : String(f.presupuesto),
        f.lastLoginAt ? new Date(f.lastLoginAt).toISOString() : '',
        f.abandonada ? 'si' : 'no',
        f.code ?? '',
      ]),
    ];
    const csv = rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([`﻿${csv}`], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'cuentas.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section style={{ marginTop: 20 }}>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar por correo o nombre"
          style={{ height: 42, padding: '0 14px', borderRadius: 999, border: '1.5px solid var(--color-divider)', minWidth: 280 }}
        />
        {(['todas', 'pago', 'en-prueba', 'prueba-vencida', 'sin-actividad'] as const).map((e) => (
          <button
            key={e}
            type="button"
            onClick={() => setEstado(e)}
            style={{
              ...chip,
              background: estado === e ? 'var(--color-accent-100)' : 'transparent',
              borderColor: estado === e ? 'var(--color-accent)' : 'var(--color-divider)',
            }}
          >
            {e === 'todas' ? 'Todas' : ESTADO_LABELS[e]}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setSoloAbandonadas(!soloAbandonadas)}
          style={{
            ...chip,
            background: soloAbandonadas ? 'var(--color-accent-100)' : 'transparent',
            borderColor: soloAbandonadas ? 'var(--color-accent)' : 'var(--color-divider)',
          }}
        >
          Abandonaron
        </button>
        <button type="button" onClick={exportar} style={secondaryButton}>
          Exportar CSV
        </button>
      </div>

      <p style={{ fontSize: 12.5, color: 'var(--color-neutral-600)', margin: '10px 2px 0' }}>
        {filas.length} de {total} cuentas. «Abandonaron» son las que se les venció la prueba sin pagar y sin
        terminar la ruta; la columna de avance dice en qué paso se quedaron. Una celda vacía es un dato que la
        persona no ha dado: el giro sale del diagnóstico y el presupuesto sólo cuando ella lo fija. Vacío nunca
        significa cero.
      </p>

      <div style={{ ...card, marginTop: 14, padding: 0, overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ background: 'var(--color-neutral-200)', textAlign: 'left' }}>
              {['Persona', 'Registro', 'Estado', 'Avance', 'Giro', 'Presupuesto', 'Último acceso', ''].map((h) => (
                <th key={h} style={{ padding: '12px 14px', fontSize: 11.5, letterSpacing: '.04em', textTransform: 'uppercase' }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filas.map((f) => (
              <tr key={f.userId} style={{ borderTop: '1px solid var(--color-divider)' }}>
                <td style={cell}>
                  <div style={{ fontWeight: 700 }}>{f.name || <Vacio />}</div>
                  <div style={{ fontSize: 12, color: 'var(--color-neutral-600)' }}>{f.email}</div>
                </td>
                <td style={cell}>{fechaCorta(f.createdAt)}</td>
                <td style={cell}>
                  <span style={{ color: ESTADO_COLOR[f.estado], fontWeight: 800 }}>{ESTADO_LABELS[f.estado]}</span>
                  {f.abandonada ? (
                    <div style={{ fontSize: 11.5, color: 'var(--color-neutral-600)' }}>Abandonó</div>
                  ) : null}
                  {f.code ? <div style={{ fontSize: 11.5, color: 'var(--color-neutral-600)' }}>{f.code}</div> : null}
                </td>
                <td style={cell}>
                  <div style={{ fontWeight: 700 }}>
                    {f.hechos} de {f.total}
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--color-neutral-600)', maxWidth: 220 }}>
                    {!f.pasoPendiente
                      ? 'Terminó la ruta'
                      : f.hechos === 0
                        ? 'No empezó la ruta'
                        : `Se quedó en: ${f.pasoPendiente}`}
                  </div>
                </td>
                <td style={cell}>{f.giro ?? <Vacio />}</td>
                <td style={cell}>{f.presupuesto === undefined ? <Vacio /> : money(f.presupuesto)}</td>
                <td style={cell}>{f.lastLoginAt ? fechaCorta(f.lastLoginAt) : <Vacio />}</td>
                <td style={cell}>
                  {f.estado === 'pago' ? null : (
                    <button type="button" onClick={() => onDesbloquear(f)} style={{ ...chip, height: 32 }}>
                      Desbloquear
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {filas.length === 0 ? (
              <tr>
                <td style={{ ...cell, textAlign: 'center', color: 'var(--color-neutral-600)' }} colSpan={8}>
                  Nadie coincide con lo que buscas.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </section>
  );
}

/**
 * Licencias sin dueño registrado.
 *
 * Son las que la red de seguridad sigue abriendo por equipo: alguien pagó con
 * un correo que nunca llegó a ser cuenta. No es una falla, pero sí una lista
 * de pendientes: mientras estén aquí, el navegador donde se activaron se las
 * presta a quien lo use después.
 */
function SinDueno({
  filas,
  resumen,
  onAsignar,
  onRevocarCorreo,
}: {
  filas: LicenciaHuerfana[];
  resumen: ResumenDeDuenos | null;
  onAsignar: (code: string, email: string) => Promise<void>;
  onRevocarCorreo: (email: string) => Promise<void>;
}) {
  const [correos, setCorreos] = useState<Record<string, string>>({});
  const [revocar, setRevocar] = useState('');

  return (
    <section style={{ marginTop: 20 }}>
      {resumen ? (
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          {[
            ['Licencias vigentes', resumen.total],
            ['Atadas a una cuenta', resumen.conCuenta],
            ['Sólo por correo con cuenta', resumen.soloCorreo],
            ['Sin dueño registrado', resumen.huerfanas],
          ].map(([label, valor]) => (
            <div key={String(label)} style={{ ...card, padding: '14px 18px', minWidth: 170 }}>
              <div style={{ fontSize: 12, opacity: 0.7 }}>{label}</div>
              <div style={{ fontFamily: 'var(--font-heading)', fontSize: 24 }}>{valor}</div>
            </div>
          ))}
        </div>
      ) : null}

      <p style={{ fontSize: 12.5, color: 'var(--color-neutral-600)', margin: '14px 2px 0', maxWidth: 720 }}>
        Estas licencias abren por equipo porque su correo no corresponde a ninguna cuenta. Es a propósito: quien
        ya pagó no se queda fuera por una regla nueva. Pero mientras sigan así, el navegador donde se activaron
        le da acceso a cualquiera que lo use. Asígnales un correo con cuenta y dejan de prestarse.
      </p>

      <div style={{ ...card, marginTop: 14, padding: 0, overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ background: 'var(--color-neutral-200)', textAlign: 'left' }}>
              {['Código', 'Correo del pago', 'Emitida', 'Activada', 'Equipos', 'Asignar a'].map((h) => (
                <th key={h} style={{ padding: '12px 14px', fontSize: 11.5, letterSpacing: '.04em', textTransform: 'uppercase' }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filas.map((f) => (
              <tr key={f.code} style={{ borderTop: '1px solid var(--color-divider)' }}>
                <td style={cell}>
                  <div style={{ fontWeight: 700 }}>{f.code}</div>
                  <div style={{ fontSize: 11.5, color: 'var(--color-neutral-600)' }}>
                    {LICENSE_STATUS_LABELS[f.status]}
                    {f.source ? ` · ${f.source}` : ''}
                  </div>
                </td>
                <td style={cell}>{f.email ?? <Vacio />}</td>
                <td style={cell}>{fechaCorta(f.createdAt)}</td>
                <td style={cell}>{f.activatedAt ? fechaCorta(f.activatedAt) : <Vacio />}</td>
                <td style={cell}>
                  {f.devices.length === 0 ? (
                    <Vacio />
                  ) : (
                    f.devices.map((d) => (
                      <div key={d} style={{ fontFamily: 'monospace', fontSize: 11.5 }}>
                        {d}
                      </div>
                    ))
                  )}
                </td>
                <td style={cell}>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <input
                      value={correos[f.code] ?? ''}
                      onChange={(e) => setCorreos({ ...correos, [f.code]: e.target.value })}
                      placeholder="correo de la cuenta"
                      style={{ height: 36, padding: '0 12px', borderRadius: 999, border: '1.5px solid var(--color-divider)', minWidth: 200 }}
                    />
                    <button
                      type="button"
                      disabled={!(correos[f.code] ?? '').includes('@')}
                      onClick={() => void onAsignar(f.code, (correos[f.code] ?? '').trim())}
                      style={{ ...chip, height: 36, opacity: (correos[f.code] ?? '').includes('@') ? 1 : 0.45 }}
                    >
                      Asignar
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filas.length === 0 ? (
              <tr>
                <td style={{ ...cell, textAlign: 'center', color: 'var(--color-neutral-600)' }} colSpan={6}>
                  Ninguna licencia anda suelta. Todas tienen dueño.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      <div style={{ ...card, marginTop: 18, maxWidth: 560 }}>
        <div style={{ fontFamily: 'var(--font-heading)', fontSize: 18 }}>Revocar por correo</div>
        <p style={{ fontSize: 12.5, color: 'var(--color-neutral-600)', margin: '6px 0 12px' }}>
          Revoca todas las licencias vigentes de ese correo, en todos sus equipos. Las ya revocadas o
          reembolsadas se quedan como están.
        </p>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <input
            value={revocar}
            onChange={(e) => setRevocar(e.target.value)}
            placeholder="correo@ejemplo.com"
            style={{ height: 42, padding: '0 14px', borderRadius: 999, border: '1.5px solid var(--color-divider)', minWidth: 260 }}
          />
          <button
            type="button"
            disabled={!revocar.includes('@')}
            onClick={() => {
              void onRevocarCorreo(revocar.trim());
              setRevocar('');
            }}
            style={{ ...secondaryButton, opacity: revocar.includes('@') ? 1 : 0.45 }}
          >
            Revocar
          </button>
        </div>
      </div>
    </section>
  );
}


/** Un equipo registrado en una licencia, como lo devuelve el servidor. */
interface EquipoDeLicencia {
  deviceId: string;
  ultimoUso: number | null;
}

/**
 * Los equipos de una licencia, del más reciente al más olvidado.
 *
 * Sirve para dos cosas. Ver si alguien está compartiendo su licencia —tres
 * equipos abiertos el mismo día son tres personas, no una— y sacar uno a mano
 * cuando llaman porque cambiaron de teléfono. El tope ya no rechaza a nadie:
 * cuando llega un equipo nuevo y no hay lugar, sale solo el más olvidado.
 */
function Equipos({ equipos, onLiberar }: { equipos: EquipoDeLicencia[]; onLiberar: (deviceId: string) => void }) {
  if (!equipos.length) {
    return <div style={{ fontSize: 12.5, color: 'var(--color-neutral-600)' }}>Sin equipos registrados.</div>;
  }

  const hace = (cuando: number | null): string => {
    if (!cuando) return 'sin registro de uso';
    const dias = Math.floor((Date.now() - cuando) / 86_400_000);
    if (dias <= 0) return 'hoy';
    return dias === 1 ? 'ayer' : `hace ${dias} días`;
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 6 }}>
      {equipos.map((equipo) => (
        <div
          key={equipo.deviceId}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            flexWrap: 'wrap',
            padding: '8px 10px',
            borderRadius: 8,
            background: 'var(--color-surface)',
            fontSize: 12.5,
          }}
        >
          <code style={{ fontFamily: 'var(--font-mono, monospace)', fontSize: 12 }}>{equipo.deviceId}</code>
          <span style={{ color: 'var(--color-neutral-600)' }}>última vez: {hace(equipo.ultimoUso)}</span>
          <button
            type="button"
            style={{ ...miniButton, marginLeft: 'auto' }}
            onClick={() => onLiberar(equipo.deviceId)}
          >
            Sacar este
          </button>
        </div>
      ))}
    </div>
  );
}
