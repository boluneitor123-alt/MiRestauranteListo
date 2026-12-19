'use client';

/**
 * Panel del dueño del curso, con el mismo orden que el panel del Club:
 * barra oscura arriba, menú con íconos a la izquierda, tarjetas de cifras y
 * secciones blancas. El acceso va por cuenta: aquí no hay códigos ni equipos
 * que administrar, sólo personas y lo que pagaron.
 *
 * Regla de la casa: ninguna cifra escrita a mano. Todo sale del servidor.
 */

import { useCallback, useEffect, useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import {
  Activity,
  AlertTriangle,
  CalendarClock,
  CreditCard,
  Filter,
  LayoutDashboard,
  Mail,
  MessageCircle,
  Radio,
  Rocket,
  Search,
  Settings2,
  ShieldCheck,
  TrendingUp,
  Users,
  Wallet,
  type LucideIcon,
} from 'lucide-react';
import { money } from '@/domain/format';
import type { License } from '@/domain/license';
import { PERIODS, PERIOD_LABELS, type PeriodId } from '@/domain/period';
import type { AdminSummary } from '@/server/admin/metrics';
import { ACCESO_LABELS, type AccesoCuenta, type AccountRow } from '@/server/admin/accounts';
import type { AdminEvent, AdminSettings } from '@/server/licensing/store';
import { ActivacionCurso, ActividadCurso, EmbudoCurso, VentasWhatsappCurso } from '@/components/admin/PanelCurso';

type Page = 'resumen' | 'whatsapp' | 'embudo' | 'activacion' | 'actividad' | 'clientes' | 'pagos' | 'precio' | 'bitacora';

const NAV: Array<{ id: Page; label: string; icon: LucideIcon; subtitle: string }> = [
  { id: 'resumen', label: 'Resumen', icon: LayoutDashboard, subtitle: 'Cómo va el curso: ventas, pruebas por vencer y clientes nuevos.' },
  { id: 'whatsapp', label: 'Ventas por WhatsApp', icon: MessageCircle, subtitle: 'Lo que platica el vendedor con quien llega con (MRL-curso), y lo que hace después en la app.' },
  { id: 'embudo', label: 'Embudo', icon: Filter, subtitle: 'Del anuncio a la compra: cuántas personas pasan cada paso.' },
  { id: 'activacion', label: 'Activación', icon: Rocket, subtitle: 'Quién está en prueba, qué ha hecho y qué mensaje mandarle.' },
  { id: 'actividad', label: 'En vivo', icon: Radio, subtitle: 'Lo que hacen ahorita dentro del sitio y la app.' },
  { id: 'clientes', label: 'Clientes', icon: Users, subtitle: 'Una fila por persona registrada. Su acceso va con su cuenta, en cualquier equipo.' },
  { id: 'pagos', label: 'Pagos', icon: CreditCard, subtitle: 'Cada cobro recibido y cada reembolso.' },
  { id: 'precio', label: 'Precio y prueba', icon: Settings2, subtitle: 'Precio del pago único, días de prueba y garantía.' },
  { id: 'bitacora', label: 'Bitácora', icon: Activity, subtitle: 'Todo lo que pasó, en orden.' },
];

const ACCESO_TONO: Record<AccesoCuenta, { bg: string; fg: string }> = {
  pagado: { bg: '#e3f3ea', fg: '#17633f' },
  cortesia: { bg: '#ece6fb', fg: '#4b2d9a' },
  reembolsado: { bg: '#eeebe6', fg: '#5c564e' },
  quitado: { bg: '#fbe4df', fg: '#9a2706' },
  'en-prueba': { bg: '#fdf0d6', fg: '#8a5a00' },
  'prueba-vencida': { bg: '#fbe4df', fg: '#9a2706' },
  'sin-actividad': { bg: '#eeebe6', fg: '#5c564e' },
};

const FILTROS: Array<AccesoCuenta | 'todos'> = [
  'todos',
  'pagado',
  'cortesia',
  'en-prueba',
  'prueba-vencida',
  'reembolsado',
  'quitado',
  'sin-actividad',
];

const TOKEN_KEY = 'mrl.admin.token';

const fecha = (ms?: number): string =>
  ms ? new Date(ms).toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
const fechaHora = (ms: number): string =>
  new Date(ms).toLocaleString('es-MX', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });

/** Da acceso hoy: pagada o regalada, sin reembolso ni retiro. */
const vigente = (status?: string) => status === 'activada' || status === 'nueva';
const esCobro = (l: License) => l.source !== 'cortesia' && (l.amount ?? 0) > 0;

export default function AdminPage() {
  const [token, setToken] = useState('');
  const [authed, setAuthed] = useState(false);
  const [checking, setChecking] = useState(true);
  const [page, setPage] = useState<Page>('resumen');
  const [period, setPeriod] = useState<PeriodId>('mes');
  const [range, setRange] = useState({ from: '', to: '' });
  const [summary, setSummary] = useState<AdminSummary | null>(null);
  const [licenses, setLicenses] = useState<License[]>([]);
  const [events, setEvents] = useState<AdminEvent[]>([]);
  const [settings, setSettings] = useState<AdminSettings | null>(null);
  const [accounts, setAccounts] = useState<AccountRow[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [me, setMe] = useState<string>('');

  useEffect(() => {
    let vivo = true;
    (async () => {
      try {
        const r = await fetch('/api/auth/me');
        const data = (await r.json()) as { user?: { role?: string; name?: string; email?: string } | null };
        if (vivo && data.user?.role === 'admin') {
          setMe(data.user.name || data.user.email || '');
          setAuthed(true);
          setChecking(false);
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
      if (vivo) setChecking(false);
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

  const load = useCallback(async () => {
    if (!authed) return;
    try {
      const params = new URLSearchParams({ period, ...(period === 'personalizado' ? range : {}) });
      const [summaryData, licenseData, eventData, accountData] = await Promise.all([
        call(`/api/admin/summary?${params}`),
        call('/api/licenses'),
        call('/api/admin/events?limit=80'),
        call('/api/admin/accounts'),
      ]);
      setSummary(summaryData.summary);
      setLicenses(licenseData.licenses ?? []);
      setSettings(licenseData.settings ?? null);
      setEvents(eventData.events ?? []);
      setAccounts(accountData.accounts ?? []);
    } catch {
      // El 401 ya devolvió al acceso.
    }
  }, [authed, call, period, range]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!message) return;
    const t = setTimeout(() => setMessage(null), 5000);
    return () => clearTimeout(t);
  }, [message]);

  /** Acciones por persona. Todas piden confirmación y recargan al terminar. */
  const acciones = useMemo(
    () => ({
      darAcceso: async (fila: AccountRow) => {
        if (!window.confirm(`¿Darle acceso de por vida a ${fila.email} como cortesía? No se le cobra nada.`)) return;
        try {
          const data = await call('/api/licenses', {
            method: 'POST',
            body: JSON.stringify({ email: fila.email, name: fila.name, userId: fila.userId, source: 'cortesia', amount: 0 }),
          });
          setMessage(data.ok ? `Listo: ${fila.email} ya tiene acceso en todos sus equipos.` : 'No se pudo dar el acceso.');
        } catch {
          setMessage('No se pudo dar el acceso.');
        }
        await load();
      },
      quitarAcceso: async (fila: AccountRow) => {
        if (!fila.compra) return;
        if (!window.confirm(`¿Quitarle el acceso a ${fila.email}? Deja de entrar en todos sus equipos. Lo puedes devolver después.`)) return;
        await call(`/api/licenses/${fila.compra.code}/revoke`, { method: 'POST' }).catch(() => null);
        setMessage(`${fila.email} ya no tiene acceso.`);
        await load();
      },
      devolverAcceso: async (fila: AccountRow) => {
        if (!fila.compra) return;
        await call(`/api/licenses/${fila.compra.code}/reactivate`, { method: 'POST' }).catch(() => null);
        setMessage(`${fila.email} recuperó su acceso.`);
        await load();
      },
      reembolsar: async (fila: AccountRow) => {
        if (!fila.compra) return;
        const ok = window.confirm(
          `¿Marcar como reembolsada la compra de ${fila.email} por ${money(fila.compra.amount ?? 0)}? ` +
            'Pierde el acceso. El dinero se devuelve desde Stripe: este botón sólo lo registra aquí.',
        );
        if (!ok) return;
        await call(`/api/licenses/${fila.compra.code}/refund`, { method: 'POST' }).catch(() => null);
        setMessage(`Compra de ${fila.email} marcada como reembolsada.`);
        await load();
      },
    }),
    [call, load],
  );

  if (checking) return <main style={{ minHeight: '100dvh', background: 'var(--color-bg)' }} />;

  if (!authed) {
    return (
      <main style={{ display: 'grid', placeItems: 'center', minHeight: '100dvh', padding: 20, background: 'var(--color-bg)' }}>
        <div style={{ ...card, width: '100%', maxWidth: 380 }}>
          <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: 24, margin: 0 }}>Panel del curso</h1>
          <p style={{ fontSize: 14, color: 'var(--color-neutral-600)', lineHeight: 1.5 }}>
            Entra con tu cuenta de administrador desde la app y vuelve aquí.
          </p>
          <a href="/cuenta#login" style={{ ...btnPrimary, display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none' }}>
            Entrar con mi cuenta
          </a>
          <details style={{ marginTop: 14, fontSize: 13, color: 'var(--color-neutral-600)' }}>
            <summary style={{ cursor: 'pointer', minHeight: 44, display: 'flex', alignItems: 'center' }}>Tengo un token de respaldo</summary>
            <input
              type="password"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Token"
              aria-label="Token de respaldo"
              style={input}
            />
            <button
              type="button"
              onClick={() => {
                window.localStorage.setItem(TOKEN_KEY, token);
                setAuthed(true);
              }}
              style={{ ...btnGhost, width: '100%', marginTop: 8 }}
            >
              Entrar con token
            </button>
          </details>
        </div>
      </main>
    );
  }

  const actual = NAV.find((n) => n.id === page)!;

  return (
    <div className="adm" style={{ minHeight: '100dvh', background: 'var(--color-bg)', color: 'var(--color-text)' }}>
      <style>{CSS}</style>
      <header className="adm-top">
        <div className="adm-top-in">
          <b style={{ fontFamily: 'var(--font-heading)', fontSize: 18, letterSpacing: '-.01em' }}>MiRestauranteListo · Curso</b>
          <span className="adm-pill">
            <ShieldCheck size={13} color="#F5A623" aria-hidden />
            Dueño del curso
          </span>
          {me ? <span className="adm-me">{me}</span> : null}
          <a href="/app" className="adm-top-btn">
            Ir a la app
          </a>
        </div>
      </header>

      <div className="adm-body">
        <aside className="adm-side">
          <nav className="adm-nav" aria-label="Panel">
            <div className="adm-group">Curso</div>
            {NAV.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setPage(item.id)}
                className={`adm-link ${page === item.id ? 'on' : ''}`}
              >
                <item.icon size={17} aria-hidden />
                {item.label}
                {item.id === 'clientes' && accounts.length ? <span className="adm-count">{accounts.length}</span> : null}
              </button>
            ))}
          </nav>
          {settings ? (
            <div className="adm-plan">
              <div style={{ fontSize: 12, color: 'var(--color-neutral-600)' }}>Pago único</div>
              <div style={{ fontFamily: 'var(--font-heading)', fontSize: 22 }}>{money(settings.price)}</div>
              <div style={{ fontSize: 12, color: 'var(--color-neutral-600)', marginTop: 4 }}>
                {settings.trialDays} días de prueba · {settings.warrantyDays} de garantía · acceso por cuenta
              </div>
            </div>
          ) : null}
        </aside>

        <main className="adm-main">
          <div>
            <div className="adm-eyebrow">Curso</div>
            <h1 className="adm-h1">{actual.label}</h1>
            <p className="adm-sub">{actual.subtitle}</p>
          </div>

          {message ? (
            <div role="status" style={{ ...card, padding: '12px 16px', background: '#1A1815', color: '#fff', fontSize: 14 }}>
              {message}
            </div>
          ) : null}

          {page === 'resumen' ? (
            <Resumen
              summary={summary}
              accounts={accounts}
              events={events}
              period={period}
              range={range}
              onPeriod={setPeriod}
              onRange={setRange}
              onGo={setPage}
            />
          ) : null}
          {page === 'whatsapp' ? <VentasWhatsappCurso llamar={call} /> : null}
          {page === 'embudo' ? <EmbudoCurso llamar={call} /> : null}
          {page === 'activacion' ? <ActivacionCurso llamar={call} /> : null}
          {page === 'actividad' ? <ActividadCurso llamar={call} /> : null}
          {page === 'clientes' ? <Clientes accounts={accounts} acciones={acciones} /> : null}
          {page === 'pagos' ? <Pagos licenses={licenses} accounts={accounts} /> : null}
          {page === 'precio' && settings ? (
            <Precio
              settings={settings}
              onSave={async (patch) => {
                const result = await call('/api/admin/settings', { method: 'PATCH', body: JSON.stringify(patch) });
                setSettings(result.settings);
                setMessage('Ajustes guardados.');
                await load();
              }}
              onConnectStripe={async () => call('/api/admin/stripe-webhook', { method: 'POST' })}
            />
          ) : null}
          {page === 'bitacora' ? <Bitacora events={events} /> : null}
        </main>
      </div>
    </div>
  );
}

/* ───────────────────────────────  Resumen  ─────────────────────────────── */

function Resumen({
  summary,
  accounts,
  events,
  period,
  range,
  onPeriod,
  onRange,
  onGo,
}: {
  summary: AdminSummary | null;
  accounts: AccountRow[];
  events: AdminEvent[];
  period: PeriodId;
  range: { from: string; to: string };
  onPeriod: (id: PeriodId) => void;
  onRange: (r: { from: string; to: string }) => void;
  onGo: (p: Page) => void;
}) {
  const cuenta = (a: AccesoCuenta) => accounts.filter((f) => f.acceso === a).length;
  const conAcceso = cuenta('pagado') + cuenta('cortesia');
  const porVencer = accounts
    .filter((f) => f.acceso === 'en-prueba' && f.diasDePrueba !== undefined && f.diasDePrueba <= 3)
    .sort((a, b) => (a.diasDePrueba ?? 0) - (b.diasDePrueba ?? 0));
  const vencidas = cuenta('prueba-vencida');
  const conversion = accounts.length ? Math.round((cuenta('pagado') / accounts.length) * 100) : 0;

  return (
    <>
      <div className="adm-chips">
        {PERIODS.map((id) => (
          <button key={id} type="button" onClick={() => onPeriod(id)} className={`adm-chip ${period === id ? 'on' : ''}`}>
            {PERIOD_LABELS[id]}
          </button>
        ))}
        {period === 'personalizado' ? (
          <>
            <input type="date" aria-label="Desde" value={range.from} onChange={(e) => onRange({ ...range, from: e.target.value })} className="adm-date" />
            <input type="date" aria-label="Hasta" value={range.to} onChange={(e) => onRange({ ...range, to: e.target.value })} className="adm-date" />
          </>
        ) : null}
      </div>

      <div className="adm-kpis">
        <Stat
          ink
          icon={Wallet}
          label="Cobrado neto"
          value={summary ? money(summary.net) : '—'}
          sub={summary ? `${summary.period.description} · reembolsado ${money(summary.refunded)}` : 'Cargando…'}
        />
        <Stat icon={Users} label="Clientes con acceso" value={String(conAcceso)} sub={`${cuenta('pagado')} pagaron · ${cuenta('cortesia')} de cortesía`} />
        <Stat
          icon={TrendingUp}
          label="Registrados"
          value={String(accounts.length)}
          sub={`${conversion}% ya pagó · ${cuenta('en-prueba')} en prueba`}
          accent
        />
        <Stat
          icon={CreditCard}
          label="Reembolsos"
          value={summary ? `${summary.refundRatePct}%` : '—'}
          sub={summary ? `${summary.refundedOrdersPct}% de las compras del periodo` : ''}
          alert={summary?.refundAlert}
        />
      </div>

      <div className="adm-grid2">
        <Section
          title="Pruebas por vencer"
          subtitle="Próximos 3 días. Buen momento para escribirles."
          action={<button type="button" className="adm-ghost" onClick={() => onGo('clientes')}>Ver clientes</button>}
        >
          {porVencer.length === 0 ? (
            <p className="adm-muted">Ninguna prueba vence en estos días.</p>
          ) : (
            <ul className="adm-list">
              {porVencer.map((f) => (
                <li key={f.userId}>
                  <CalendarClock size={16} aria-hidden />
                  <span className="adm-grow">
                    <b>{f.name || f.email}</b>
                    <span className="adm-muted adm-small">{f.email}</span>
                  </span>
                  <Tag bg={f.diasDePrueba! <= 1 ? '#fbe4df' : '#fdf0d6'} fg={f.diasDePrueba! <= 1 ? '#9a2706' : '#8a5a00'}>
                    {f.diasDePrueba === 0 ? 'hoy' : `${f.diasDePrueba} d`}
                  </Tag>
                </li>
              ))}
            </ul>
          )}
          {vencidas > 0 ? (
            <p style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 700, color: '#9a2706', margin: '12px 0 0' }}>
              <AlertTriangle size={15} aria-hidden />
              {vencidas} con la prueba vencida sin pagar.
            </p>
          ) : null}
        </Section>

        <Section title="Cómo va la prueba" subtitle={summary?.conversionReading}>
          {summary ? (
            <div className="adm-metrics">
              <Metric label="Pruebas iniciadas" value={summary.demos.started} />
              <Metric label="Terminadas" value={summary.demos.finished} />
              <Metric label="Sin pagar" value={summary.demos.finishedWithoutPaying} />
              <Metric label="Conversión" value={`${summary.demos.conversionPct}%`} />
            </div>
          ) : (
            <p className="adm-muted">Cargando…</p>
          )}
        </Section>
      </div>

      <div className="adm-grid2">
        <Section
          title="Clientes recientes"
          action={<button type="button" className="adm-ghost" onClick={() => onGo('clientes')}>Todos</button>}
        >
          {accounts.length === 0 ? (
            <p className="adm-muted">Aún no hay registros.</p>
          ) : (
            <ul className="adm-list">
              {accounts.slice(0, 6).map((f) => (
                <li key={f.userId}>
                  <span className="adm-grow">
                    <b>{f.name || f.email}</b>
                    <span className="adm-muted adm-small">alta {fecha(f.createdAt)}</span>
                  </span>
                  <AccesoTag fila={f} />
                </li>
              ))}
            </ul>
          )}
        </Section>
        <Section
          title="Últimos movimientos"
          action={<button type="button" className="adm-ghost" onClick={() => onGo('bitacora')}>Bitácora</button>}
        >
          {events.length === 0 ? (
            <p className="adm-muted">Aún no hay movimientos.</p>
          ) : (
            <ul className="adm-events">
              {events.slice(0, 6).map((e) => (
                <li key={e.id}>
                  {e.message}
                  <div className="adm-muted adm-small">{fechaHora(e.createdAt)}</div>
                </li>
              ))}
            </ul>
          )}
        </Section>
      </div>
    </>
  );
}

/* ───────────────────────────────  Clientes  ────────────────────────────── */

type Acciones = Record<'darAcceso' | 'quitarAcceso' | 'devolverAcceso' | 'reembolsar', (fila: AccountRow) => Promise<void>>;

function Clientes({ accounts, acciones }: { accounts: AccountRow[]; acciones: Acciones }) {
  const [filtro, setFiltro] = useState<AccesoCuenta | 'todos'>('todos');
  const [q, setQ] = useState('');
  const [abierto, setAbierto] = useState<string | null>(null);

  const conteo = (f: AccesoCuenta | 'todos') => (f === 'todos' ? accounts.length : accounts.filter((a) => a.acceso === f).length);
  const filas = accounts.filter((a) => {
    if (filtro !== 'todos' && a.acceso !== filtro) return false;
    const t = q.trim().toLowerCase();
    return !t || a.email.toLowerCase().includes(t) || a.name.toLowerCase().includes(t);
  });

  return (
    <>
      <div className="adm-chips">
        {FILTROS.filter((f) => f === 'todos' || conteo(f) > 0).map((f) => (
          <button key={f} type="button" onClick={() => setFiltro(f)} className={`adm-chip ${filtro === f ? 'on' : ''}`}>
            {f === 'todos' ? 'Todos' : ACCESO_LABELS[f]} <span className="adm-chip-n">{conteo(f)}</span>
          </button>
        ))}
      </div>
      <label className="adm-search">
        <Search size={16} aria-hidden />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por nombre o correo" aria-label="Buscar cliente" />
      </label>

      <section style={{ ...card, padding: 0, overflow: 'hidden' }}>
        {filas.length === 0 ? <p className="adm-muted" style={{ padding: 18, margin: 0 }}>Nadie con ese filtro.</p> : null}
        {filas.map((f) => {
          const open = abierto === f.userId;
          return (
            <div key={f.userId} className="adm-row-wrap">
              <button type="button" className="adm-row" onClick={() => setAbierto(open ? null : f.userId)} aria-expanded={open}>
                <span className="adm-grow">
                  <b>{f.name || f.email}</b>
                  <span className="adm-muted adm-small">{f.email}</span>
                </span>
                <span className="adm-col adm-hide-sm adm-muted adm-small">
                  {f.hechos} de {f.total} tareas
                </span>
                <span className="adm-col adm-hide-sm adm-small">
                  {f.compra && (f.acceso === 'pagado' || f.acceso === 'reembolsado') ? money(f.compra.amount ?? 0) : ''}
                </span>
                <AccesoTag fila={f} />
              </button>
              {open ? <Detalle fila={f} acciones={acciones} /> : null}
            </div>
          );
        })}
      </section>
    </>
  );
}

function Detalle({ fila, acciones }: { fila: AccountRow; acciones: Acciones }) {
  const c = fila.compra;
  const datos: Array<[string, ReactNode]> = [
    ['Registro', fecha(fila.createdAt)],
    ['Última vez que entró', fecha(fila.lastLoginAt)],
    ['Avance', `${fila.hechos} de ${fila.total} tareas`],
    ['Dónde se quedó', fila.pasoPendiente ?? 'Terminó todo'],
  ];
  if (fila.giro) datos.push(['Giro', fila.giro]);
  if (fila.presupuesto !== undefined) datos.push(['Presupuesto', money(fila.presupuesto)]);
  if (c) {
    datos.push(['Compra', c.source === 'cortesia' || !c.amount ? 'Cortesía, sin cobro' : `${money(c.amount)} el ${fecha(c.createdAt)}`]);
    if (c.status === 'reembolsada') datos.push(['Reembolsado', money(c.refundedAmount ?? c.amount ?? 0)]);
    datos.push(['Número de compra', c.code]);
  }
  if (fila.acceso === 'en-prueba' && fila.diasDePrueba !== undefined) datos.push(['Prueba', `le quedan ${fila.diasDePrueba} días`]);

  const tieneAcceso = fila.acceso === 'pagado' || fila.acceso === 'cortesia';

  return (
    <div className="adm-detail">
      <dl className="adm-dl">
        {datos.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <div className="adm-actions">
        {!tieneAcceso && fila.acceso !== 'quitado' ? (
          <button type="button" style={btnPrimary} onClick={() => acciones.darAcceso(fila)}>
            Dar acceso de cortesía
          </button>
        ) : null}
        {fila.acceso === 'quitado' ? (
          <button type="button" style={btnPrimary} onClick={() => acciones.devolverAcceso(fila)}>
            Devolver acceso
          </button>
        ) : null}
        {fila.acceso === 'pagado' ? (
          <button type="button" style={btnGhost} onClick={() => acciones.reembolsar(fila)}>
            Marcar reembolso
          </button>
        ) : null}
        {tieneAcceso ? (
          <button type="button" style={{ ...btnGhost, color: '#9a2706', borderColor: '#e9b6aa' }} onClick={() => acciones.quitarAcceso(fila)}>
            Quitar acceso
          </button>
        ) : null}
        <a href={`mailto:${fila.email}`} style={{ ...btnGhost, display: 'inline-flex', alignItems: 'center', gap: 6, textDecoration: 'none' }}>
          <Mail size={15} aria-hidden /> Escribirle
        </a>
      </div>
    </div>
  );
}

/* ────────────────────────────────  Pagos  ──────────────────────────────── */

function Pagos({ licenses, accounts }: { licenses: License[]; accounts: AccountRow[] }) {
  const cobros = licenses.filter(esCobro).sort((a, b) => b.createdAt - a.createdAt);
  const bruto = cobros.reduce((s, l) => s + (l.amount ?? 0), 0);
  const devuelto = cobros.filter((l) => l.status === 'reembolsada').reduce((s, l) => s + (l.refundedAmount ?? l.amount ?? 0), 0);
  const cortesias = licenses.filter((l) => !esCobro(l) && vigente(l.status)).length;
  const nombre = (l: License) =>
    accounts.find((a) => (l.userId && a.userId === l.userId) || a.email.toLowerCase() === (l.email ?? '').toLowerCase())?.name || l.name || l.email || '—';

  return (
    <>
      <div className="adm-kpis">
        <Stat ink icon={Wallet} label="Neto cobrado" value={money(bruto - devuelto)} sub="Desde el inicio" />
        <Stat icon={CreditCard} label="Cobros" value={String(cobros.length)} sub={`Bruto ${money(bruto)}`} />
        <Stat icon={TrendingUp} label="Reembolsado" value={money(devuelto)} sub={`${cobros.filter((l) => l.status === 'reembolsada').length} compras`} />
        <Stat icon={Users} label="Cortesías vigentes" value={String(cortesias)} sub="Acceso sin cobro" />
      </div>
      <section style={{ ...card, padding: 0, overflow: 'hidden' }}>
        {cobros.length === 0 ? <p className="adm-muted" style={{ padding: 18, margin: 0 }}>Aún no hay cobros.</p> : null}
        {cobros.map((l) => (
          <div key={l.code} className="adm-row" style={{ cursor: 'default' }}>
            <span className="adm-grow">
              <b>{nombre(l)}</b>
              <span className="adm-muted adm-small">
                {fecha(l.createdAt)} · {l.source ?? 'checkout'}
              </span>
            </span>
            <span className="adm-small" style={{ fontWeight: 800 }}>{money(l.amount ?? 0)}</span>
            {l.status === 'reembolsada' ? (
              <Tag bg="#eeebe6" fg="#5c564e">Reembolsado</Tag>
            ) : l.status === 'revocada' ? (
              <Tag bg="#fbe4df" fg="#9a2706">Acceso quitado</Tag>
            ) : (
              <Tag bg="#e3f3ea" fg="#17633f">Cobrado</Tag>
            )}
          </div>
        ))}
      </section>
    </>
  );
}

/* ───────────────────────────  Precio y prueba  ─────────────────────────── */

function Precio({
  settings,
  onSave,
  onConnectStripe,
}: {
  settings: AdminSettings;
  onSave: (patch: Partial<AdminSettings>) => Promise<void>;
  onConnectStripe: () => Promise<{ ok: boolean; url?: string; secret?: string; error?: string }>;
}) {
  const [draft, setDraft] = useState(settings);
  const [hook, setHook] = useState<{ ok: boolean; url?: string; secret?: string; error?: string } | null>(null);
  useEffect(() => setDraft(settings), [settings]);

  const campos: Array<[keyof AdminSettings, string, string]> = [
    ['price', 'Precio del pago único', 'En pesos. Es el que ve el cliente y el que cobra Stripe.'],
    ['trialDays', 'Días de prueba', 'Sin tarjeta.'],
    ['warrantyDays', 'Días de garantía', 'Para pedir reembolso desde el pago.'],
    ['referralDiscountPct', 'Descuento por invitación (%)', 'Lo que se lleva quien entra con el código de un amigo.'],
  ];

  return (
    <div className="adm-grid2">
      <Section title="Cobro y prueba" subtitle="El acceso va por cuenta: sin códigos ni límite de equipos.">
        <div style={{ display: 'grid', gap: 14 }}>
          {campos.map(([key, label, ayuda]) => (
            <label key={key} style={{ fontSize: 13, fontWeight: 700 }}>
              {label}
              <input
                inputMode="decimal"
                value={String(draft[key])}
                onChange={(e) => setDraft({ ...draft, [key]: Number(e.target.value.replace(/[^0-9.]/g, '')) || 0 })}
                style={input}
              />
              <span className="adm-muted adm-small" style={{ fontWeight: 500 }}>{ayuda}</span>
            </label>
          ))}
          <button type="button" style={btnPrimary} onClick={() => onSave({ price: draft.price, trialDays: draft.trialDays, warrantyDays: draft.warrantyDays, referralDiscountPct: draft.referralDiscountPct })}>
            Guardar
          </button>
        </div>
      </Section>
      <Section title="Webhook de Stripe" subtitle="Lo que avisa al curso de cada cobro. Sólo crea o reemplaza el del curso; el del Club no se toca.">
        <button
          type="button"
          style={btnGhost}
          onClick={async () => setHook(await onConnectStripe().catch(() => ({ ok: false, error: 'No se pudo conectar.' })))}
        >
          Preparar Stripe
        </button>
        {hook && !hook.ok ? <p style={{ fontSize: 13, color: '#9a2706', fontWeight: 700 }}>{hook.error}</p> : null}
        {hook?.ok ? (
          <div style={{ marginTop: 10, fontSize: 13, lineHeight: 1.55 }}>
            <p>Listo: {hook.url}</p>
            <p style={{ fontWeight: 700 }}>Copia este secreto y pégalo en Vercel como STRIPE_WEBHOOK_SECRET. Sólo se muestra esta vez.</p>
            <input readOnly value={hook.secret ?? ''} onFocus={(e) => e.currentTarget.select()} style={{ ...input, fontFamily: 'monospace' }} aria-label="Secreto del webhook" />
          </div>
        ) : null}
      </Section>
    </div>
  );
}

/* ───────────────────────────────  Bitácora  ────────────────────────────── */

function Bitacora({ events }: { events: AdminEvent[] }) {
  return (
    <section style={card}>
      {events.length === 0 ? <p className="adm-muted">Sin movimientos todavía.</p> : null}
      <ul className="adm-events">
        {events.map((e) => (
          <li key={e.id} style={{ display: 'flex', gap: 12 }}>
            <span
              aria-hidden
              style={{
                width: 9,
                height: 9,
                borderRadius: 99,
                marginTop: 6,
                flexShrink: 0,
                background: /revocada|reembolsada/.test(e.kind) ? '#d63a26' : /pago/.test(e.kind) ? '#1f8a5a' : '#F5A623',
              }}
            />
            <span>
              {e.message}
              <div className="adm-muted adm-small">{fechaHora(e.createdAt)}</div>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ─────────────────────────────  Piezas  ────────────────────────────── */

function Stat({
  icon: Icon,
  label,
  value,
  sub,
  ink,
  accent,
  alert,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  sub?: string;
  ink?: boolean;
  accent?: boolean;
  alert?: boolean;
}) {
  return (
    <div className={`adm-stat ${ink ? 'ink' : ''} ${accent ? 'accent' : ''}`}>
      <div className="adm-stat-top">
        <span>{label}</span>
        <Icon size={17} aria-hidden />
      </div>
      <div className="adm-stat-v" style={alert ? { color: '#d63a26' } : undefined}>
        {value}
      </div>
      {sub ? <div className="adm-stat-s">{sub}</div> : null}
    </div>
  );
}

function Section({ title, subtitle, action, children }: { title: string; subtitle?: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section style={card}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginBottom: 12 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: 17, margin: 0 }}>{title}</h2>
          {subtitle ? <p className="adm-muted adm-small" style={{ margin: '3px 0 0' }}>{subtitle}</p> : null}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function Metric({ label, value }: { label: string; value: number | string }) {
  return (
    <div>
      <div className="adm-muted adm-small">{label}</div>
      <div style={{ fontFamily: 'var(--font-heading)', fontSize: 22 }}>{value}</div>
    </div>
  );
}

function Tag({ bg, fg, children }: { bg: string; fg: string; children: ReactNode }) {
  return <span style={{ background: bg, color: fg, borderRadius: 99, padding: '4px 10px', fontSize: 12, fontWeight: 800, whiteSpace: 'nowrap' }}>{children}</span>;
}

function AccesoTag({ fila }: { fila: AccountRow }) {
  const t = ACCESO_TONO[fila.acceso];
  const extra = fila.acceso === 'en-prueba' && fila.diasDePrueba !== undefined ? ` · ${fila.diasDePrueba} d` : '';
  return <Tag bg={t.bg} fg={t.fg}>{ACCESO_LABELS[fila.acceso] + extra}</Tag>;
}

const card: CSSProperties = {
  background: '#fff',
  border: '1px solid #ebe5dc',
  borderRadius: 18,
  padding: 18,
  minWidth: 0,
};

const input: CSSProperties = {
  display: 'block',
  width: '100%',
  height: 44,
  marginTop: 6,
  padding: '0 12px',
  borderRadius: 12,
  border: '1.5px solid #e2dbd0',
  fontSize: 15,
  background: '#fff',
};

const btnPrimary: CSSProperties = {
  minHeight: 44,
  padding: '0 18px',
  borderRadius: 999,
  border: 'none',
  background: '#1A1815',
  color: '#fff',
  fontWeight: 800,
  fontSize: 14,
  cursor: 'pointer',
};

const btnGhost: CSSProperties = {
  minHeight: 44,
  padding: '0 16px',
  borderRadius: 999,
  border: '1.5px solid #e2dbd0',
  background: '#fff',
  color: '#1A1815',
  fontWeight: 700,
  fontSize: 14,
  cursor: 'pointer',
};

const CSS = `
.adm *{box-sizing:border-box}
.adm-top{position:sticky;top:0;z-index:30;background:#1A1815;color:#fff}
.adm-top-in{display:flex;flex-wrap:wrap;align-items:center;gap:10px 12px;padding:12px 16px;max-width:1440px;margin:0 auto}
.adm-pill{display:inline-flex;align-items:center;gap:6px;border:1px solid rgba(255,255,255,.25);border-radius:99px;padding:4px 12px;font-size:12px}
.adm-me{margin-left:auto;font-size:13px;color:#d8d4cc}
.adm-top-btn{margin-left:auto;display:inline-flex;align-items:center;min-height:44px;padding:0 16px;border-radius:99px;border:1px solid rgba(255,255,255,.3);color:#fff;text-decoration:none;font-weight:700;font-size:13.5px}
.adm-me + .adm-top-btn{margin-left:0}
.adm-body{max-width:1440px;margin:0 auto;display:flex;flex-direction:column;gap:18px;padding:18px 16px 60px}
.adm-side{display:flex;flex-direction:column;gap:14px;min-width:0}
.adm-nav{display:flex;gap:4px;overflow-x:auto;padding-bottom:4px;scrollbar-width:none}
.adm-group{display:none}
.adm-link{display:inline-flex;align-items:center;gap:10px;flex:none;min-height:44px;padding:0 14px;border-radius:12px;border:none;background:transparent;color:#4a453e;font-weight:600;font-size:14.5px;cursor:pointer;white-space:nowrap;text-align:left}
.adm-link:hover{background:#f1ece4}
.adm-link.on{background:#1A1815;color:#fff;font-weight:800}
.adm-count{margin-left:auto;font-size:12px;opacity:.7}
.adm-plan{display:none;background:#fff;border:1px solid #ebe5dc;border-radius:16px;padding:14px}
.adm-main{flex:1;min-width:0;display:flex;flex-direction:column;gap:18px}
.adm-eyebrow{font-size:12px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#C47F0E}
.adm-h1{font-family:var(--font-heading);font-size:28px;letter-spacing:-.02em;margin:2px 0 0}
.adm-sub{margin:4px 0 0;font-size:14px;color:var(--color-neutral-600);line-height:1.45}
.adm-kpis{display:grid;grid-template-columns:minmax(0,1fr);gap:12px}
.adm-stat{background:#fff;border:1px solid #ebe5dc;border-radius:18px;padding:16px;min-width:0}
.adm-stat.ink{background:#1A1815;border-color:#1A1815;color:#fff}
.adm-stat.accent{background:#FEF3DF;border-color:#f6dcae}
.adm-stat-top{display:flex;justify-content:space-between;align-items:center;font-size:13px;font-weight:700;opacity:.8}
.adm-stat-v{font-family:var(--font-heading);font-size:30px;margin-top:6px;letter-spacing:-.02em;overflow-wrap:anywhere}
.adm-stat-s{font-size:12.5px;margin-top:4px;opacity:.75;line-height:1.4}
.adm-grid2{display:grid;grid-template-columns:minmax(0,1fr);gap:16px}
.adm-chips{display:flex;gap:8px;overflow-x:auto;padding-bottom:2px;scrollbar-width:none}
.adm-chip{flex:none;min-height:44px;padding:0 14px;border-radius:99px;border:1.5px solid #e2dbd0;background:#fff;font-weight:700;font-size:13.5px;cursor:pointer;color:#1A1815}
.adm-chip.on{background:#1A1815;border-color:#1A1815;color:#fff}
.adm-chip-n{opacity:.6;margin-left:4px}
.adm-date{min-height:44px;padding:0 12px;border-radius:99px;border:1.5px solid #e2dbd0;flex:none}
.adm-search{display:flex;align-items:center;gap:8px;background:#fff;border:1.5px solid #e2dbd0;border-radius:99px;padding:0 14px;min-height:46px}
.adm-search input{flex:1;min-width:0;border:none;outline:none;font-size:15px;background:transparent;min-height:44px}
.adm-muted{color:var(--color-neutral-600)}
.adm-small{font-size:12.5px}
.adm-grow{flex:1;min-width:0;display:flex;flex-direction:column}
.adm-grow b,.adm-grow span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.adm-list{list-style:none;margin:0;padding:0}
.adm-list li{display:flex;align-items:center;gap:10px;padding:10px 0;border-top:1px solid #f0ebe3;min-height:44px}
.adm-list li:first-child{border-top:none}
.adm-events{list-style:none;margin:0;padding:0;display:grid;gap:12px;font-size:14px}
.adm-metrics{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
.adm-ghost{min-height:44px;padding:0 14px;border-radius:99px;border:1.5px solid #e2dbd0;background:#fff;font-weight:700;font-size:13px;cursor:pointer;flex:none}
.adm-row-wrap{border-top:1px solid #f0ebe3}
.adm-row-wrap:first-child{border-top:none}
.adm-row{display:flex;align-items:center;gap:12px;width:100%;min-height:60px;padding:10px 16px;background:transparent;border:none;text-align:left;cursor:pointer;font:inherit;color:inherit}
.adm-row + .adm-row{border-top:1px solid #f0ebe3}
.adm-row:hover{background:#faf7f2}
.adm-col{flex:none;width:120px}
.adm-hide-sm{display:none}
.adm-detail{padding:4px 16px 18px;background:#faf7f2}
.adm-dl{display:grid;grid-template-columns:minmax(0,1fr);gap:10px;margin:0 0 14px}
.adm-dl dt{font-size:12px;color:var(--color-neutral-600);font-weight:700}
.adm-dl dd{margin:2px 0 0;font-size:14px;overflow-wrap:anywhere}
.adm-actions{display:flex;flex-wrap:wrap;gap:8px}
@media (min-width:640px){
  .adm-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}
  .adm-metrics{grid-template-columns:repeat(4,minmax(0,1fr))}
  .adm-dl{grid-template-columns:repeat(2,minmax(0,1fr))}
  .adm-hide-sm{display:block}
}
@media (min-width:900px){
  .adm-body{flex-direction:row;gap:28px;padding:24px 24px 60px}
  .adm-side{position:sticky;top:84px;align-self:flex-start;width:240px;flex:none}
  .adm-nav{flex-direction:column;overflow:visible;gap:2px}
  .adm-group{display:block;font-size:11.5px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#9a9286;padding:4px 14px 8px}
  .adm-link{width:100%}
  .adm-plan{display:block}
}
@media (min-width:1180px){
  .adm-kpis{grid-template-columns:repeat(4,minmax(0,1fr))}
  .adm-grid2{grid-template-columns:repeat(2,minmax(0,1fr))}
  .adm-dl{grid-template-columns:repeat(3,minmax(0,1fr))}
}
`;
