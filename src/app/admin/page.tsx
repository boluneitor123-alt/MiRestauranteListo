'use client';

/**
 * Panel del dueño del curso, con el mismo orden que el panel del Club:
 * barra oscura arriba, menú con íconos a la izquierda, tarjetas de cifras y
 * secciones blancas. El acceso va por cuenta: aquí no hay códigos ni equipos
 * que administrar, sólo personas y lo que pagaron.
 *
 * Regla de la casa: ninguna cifra escrita a mano. Todo sale del servidor.
 */

import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  Activity,
  AlertTriangle,
  CalendarClock,
  Clock,
  CreditCard,
  Filter,
  Gauge,
  Handshake,
  LayoutDashboard,
  Mail,
  Radio,
  Search,
  ShieldCheck,
  Tags,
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
import { PageHeader, Section, Stat } from '@/components/admin/mesa';
import './club.css';

type Page = 'resumen' | 'clientes' | 'pagos' | 'precio' | 'activacion' | 'embudo' | 'whatsapp' | 'actividad' | 'bitacora';

/** Mismo orden y nombres que el menú del Club, adaptados al curso. */
const NAV: Array<{ id: Page; label: string; icon: LucideIcon; subtitle: string }> = [
  { id: 'resumen', label: 'Resumen', icon: LayoutDashboard, subtitle: 'Cómo va el curso: alumnos, pagos y pruebas por vencer.' },
  { id: 'clientes', label: 'Alumnos y accesos', icon: Users, subtitle: 'Una fila por persona registrada. Su acceso va con su cuenta, en cualquier equipo.' },
  { id: 'pagos', label: 'Pagos', icon: CreditCard, subtitle: 'Cada cobro recibido y cada reembolso.' },
  { id: 'precio', label: 'Precio y prueba', icon: Tags, subtitle: 'Precio del pago único, días de prueba y garantía.' },
  { id: 'activacion', label: 'Activación', icon: Gauge, subtitle: 'Qué hace cada alumno por dentro: en qué paso va, quién está atorado y a quién escribirle hoy.' },
  { id: 'embudo', label: 'Embudo del curso', icon: Filter, subtitle: 'Del anuncio a la compra: cuántas personas pasan cada paso.' },
  { id: 'whatsapp', label: 'Ventas por WhatsApp', icon: Handshake, subtitle: 'Lo que platica el vendedor con quien llega con (MRL-curso), y lo que hace después en la app.' },
  { id: 'actividad', label: 'En vivo', icon: Radio, subtitle: 'Lo que hacen ahorita dentro del sitio y la app.' },
  { id: 'bitacora', label: 'Bitácora', icon: Activity, subtitle: 'Todo lo que pasó, en orden.' },
];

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
/** «hace 5 min», «hace 3 h», «ayer»; pasada una semana, la fecha. */
const haceCuanto = (ms?: number, ahora = Date.now()): string => {
  if (!ms) return 'Sin actividad';
  const min = Math.max(0, Math.round((ahora - ms) / 60_000));
  if (min < 1) return 'Ahora mismo';
  if (min < 60) return `Hace ${min} min`;
  const h = Math.round(min / 60);
  if (h < 24) return `Hace ${h} h`;
  const d = Math.round(h / 24);
  if (d === 1) return 'Ayer';
  if (d < 7) return `Hace ${d} días`;
  return fecha(ms);
};
const fechaHora = (ms: number): string =>
  new Date(ms).toLocaleString('es-MX', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });

/** Da acceso hoy: pagada o regalada, sin reembolso ni retiro. */
const vigente = (status?: string) => status === 'activada' || status === 'nueva';
const esCobro = (l: License) => l.source !== 'cortesia' && (l.amount ?? 0) > 0;

export default function AdminPage() {
  const [token, setToken] = useState('');
  const [authed, setAuthed] = useState(false);
  const [checking, setChecking] = useState(true);
  const [page, setPageState] = useState<Page>('resumen');
  /*
    La sección vive en la dirección (`/admin#embudo`): al refrescar se queda ahí,
    se puede guardar el enlace y el botón de atrás regresa a la sección anterior.
  */
  useEffect(() => {
    const leer = () => {
      const id = window.location.hash.slice(1).split('/')[0];
      setPageState(NAV.find((n) => n.id === id)?.id ?? 'resumen');
    };
    leer();
    window.addEventListener('hashchange', leer);
    return () => window.removeEventListener('hashchange', leer);
  }, []);
  const setPage = useCallback((id: Page) => {
    setPageState(id);
    if (window.location.hash.slice(1).split('/')[0] !== id) window.location.hash = id;
  }, []);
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

  if (checking) return <main className="mesa" />;

  if (!authed) {
    return (
      <main className="mesa" style={{ display: 'grid', placeItems: 'center', padding: 20 }}>
        <div className="card" style={{ width: '100%', maxWidth: 380, display: 'grid', gap: 12 }}>
          <h1 style={{ fontSize: 24 }}>Panel del curso</h1>
          <p className="muted" style={{ margin: 0, fontSize: 14, lineHeight: 1.5 }}>
            Entra con tu cuenta de administrador desde la app y vuelve aquí.
          </p>
          <a href="/cuenta#login" className="btn btn-primary">
            Entrar con mi cuenta
          </a>
          <details className="muted" style={{ fontSize: 13 }}>
            <summary>Tengo un token de respaldo</summary>
            <input type="password" value={token} onChange={(e) => setToken(e.target.value)} placeholder="Token" aria-label="Token de respaldo" className="input" />
            <button
              type="button"
              className="btn btn-ghost"
              style={{ width: '100%', marginTop: 8 }}
              onClick={() => {
                window.localStorage.setItem(TOKEN_KEY, token);
                setAuthed(true);
              }}
            >
              Entrar con token
            </button>
          </details>
        </div>
      </main>
    );
  }

  const actual = NAV.find((n) => n.id === page)!;
  // Las pestañas que se arman solas (PanelCurso) traen su propio encabezado con acciones, como en el Club.
  const conEncabezado = !['whatsapp', 'embudo', 'activacion', 'actividad'].includes(page);

  return (
    <div className="mesa">
      <header className="m-top">
        <div className="m-top-in">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/marca/logos/horizontal-oscuro.svg" alt="MiRestauranteListo" width={177} height={30} style={{ height: 30, width: 'auto', display: 'block' }} />
          <span className="m-badge">
            <ShieldCheck size={13} color="#FFC642" aria-hidden />
            Dueño del curso
          </span>
          {me ? <span className="m-me">{me}</span> : null}
          <a href="/app" className="btn btn-sm btn-top">
            Ir al curso
          </a>
        </div>
      </header>

      <div className="m-body">
        <aside className="m-aside">
          <nav className="m-nav" aria-label="Curso">
            <div className="side-group">Curso</div>
            {NAV.map((item) => (
              <button key={item.id} type="button" onClick={() => setPage(item.id)} className={`side-link ${page === item.id ? 'side-link-on' : ''}`}>
                <item.icon size={17} aria-hidden />
                {item.label}
              </button>
            ))}
          </nav>
        </aside>

        <main className="m-main">
          {conEncabezado ? <PageHeader eyebrow={page === 'resumen' ? 'Curso' : undefined} title={actual.label} subtitle={actual.subtitle} /> : null}

          {message ? (
            <div role="status" className="flash">
              {message}
            </div>
          ) : null}

          {page === 'resumen' ? (
            <Resumen
              summary={summary}
              accounts={accounts}
              events={events}
              settings={settings}
              period={period}
              range={range}
              onPeriod={setPeriod}
              onRange={setRange}
              onGo={setPage}
            />
          ) : null}
          {page === 'whatsapp' ? <VentasWhatsappCurso llamar={call} titulo={actual.label} subtitulo={actual.subtitle} /> : null}
          {page === 'embudo' ? <EmbudoCurso llamar={call} titulo={actual.label} subtitulo={actual.subtitle} /> : null}
          {page === 'activacion' ? <ActivacionCurso llamar={call} titulo={actual.label} subtitulo={actual.subtitle} /> : null}
          {page === 'actividad' ? <ActividadCurso llamar={call} titulo={actual.label} subtitulo={actual.subtitle} /> : null}
          {page === 'clientes' ? <Clientes accounts={accounts} acciones={acciones} call={call} /> : null}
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
  settings,
  period,
  range,
  onPeriod,
  onRange,
  onGo,
}: {
  summary: AdminSummary | null;
  accounts: AccountRow[];
  events: AdminEvent[];
  settings: AdminSettings | null;
  period: PeriodId;
  range: { from: string; to: string };
  onPeriod: (id: PeriodId) => void;
  onRange: (r: { from: string; to: string }) => void;
  onGo: (p: Page) => void;
}) {
  // Lo que depende del periodo elegido (Hoy, Ayer, Esta semana…): solo cuentas y compras dentro de él.
  const enPeriodo = (t?: number) => !!summary && t !== undefined && t >= summary.period.from && t < summary.period.to;
  const delPeriodo = accounts.filter((f) => enPeriodo(f.createdAt));
  const cuenta = (a: AccesoCuenta) => delPeriodo.filter((f) => f.acceso === a).length;
  const pagaronEnPeriodo = accounts.filter((f) => f.acceso === 'pagado' && enPeriodo(f.compra?.createdAt)).length;
  const cortesiaEnPeriodo = accounts.filter((f) => f.acceso === 'cortesia' && enPeriodo(f.compra?.createdAt)).length;
  const conAcceso = pagaronEnPeriodo + cortesiaEnPeriodo;
  const porVencer = accounts
    .filter((f) => f.acceso === 'en-prueba' && f.diasDePrueba !== undefined && f.diasDePrueba <= 3)
    .sort((a, b) => (a.diasDePrueba ?? 0) - (b.diasDePrueba ?? 0));
  const vencidas = cuenta('prueba-vencida');
  const conversion = delPeriodo.length ? Math.round((cuenta('pagado') / delPeriodo.length) * 100) : 0;
  // Altas por semana (últimas 12), como la gráfica del Club.
  const SEM = 7 * 86_400_000;
  const ahora = Date.now();
  const semanas = Array.from({ length: 12 }, (_, i) => {
    const hasta = ahora - (11 - i) * SEM;
    return accounts.filter((a) => a.createdAt > hasta - SEM && a.createdAt <= hasta).length;
  });
  const maxSem = Math.max(1, ...semanas);

  return (
    <>
      <div className="pills">
        {PERIODS.map((id) => (
          <button key={id} type="button" onClick={() => onPeriod(id)} className={`pill ${period === id ? 'pill-on' : ''}`}>
            {PERIOD_LABELS[id]}
          </button>
        ))}
        {period === 'personalizado' ? (
          <>
            <input type="date" aria-label="Desde" value={range.from} onChange={(e) => onRange({ ...range, from: e.target.value })} className="pill" />
            <input type="date" aria-label="Hasta" value={range.to} onChange={(e) => onRange({ ...range, to: e.target.value })} className="pill" />
          </>
        ) : null}
      </div>

      <div className="grid-kpis">
        <Stat tone="ink" icon={Wallet} label="Cobrado neto" value={summary ? money(summary.net) : '—'} sub={summary ? `${summary.period.description} · reembolsado ${money(summary.refunded)}` : 'Cargando…'} />
        <Stat icon={Users} label="Alumnos nuevos con acceso" value={conAcceso} sub={`${pagaronEnPeriodo} pagaron · ${cortesiaEnPeriodo} de cortesía`} />
        <Stat tone="accent" icon={TrendingUp} label="Registrados" value={delPeriodo.length} sub={`${conversion}% ya pagó · ${cuenta('en-prueba')} en prueba`} />
        <Stat icon={CreditCard} label="Reembolsos" value={summary ? `${summary.refundRatePct}%` : '—'} sub={summary ? `${summary.refundedOrdersPct}% de las compras del periodo` : ''} />
        <Stat icon={Tags} label="Pago único" value={settings ? money(settings.price) : '—'} sub={settings ? `${settings.trialDays} días de prueba · ${settings.warrantyDays} de garantía` : ''} />
      </div>

      <div className="grid-2">
        <Section title="Pruebas por vencer" subtitle="Próximos 3 días. Buen momento para escribirles." actions={<button type="button" className="btn btn-ghost btn-sm" onClick={() => onGo('activacion')}>Ver todas</button>}>
          {porVencer.length === 0 ? (
            <p className="muted" style={{ margin: 0, fontSize: 14 }}>Ninguna prueba vence en estos días.</p>
          ) : (
            <ul className="rows">
              {porVencer.map((f) => (
                <li key={f.userId}>
                  <CalendarClock size={16} aria-hidden />
                  <span className="grow">
                    <b className="trunc">{f.name || f.email}</b>
                    <span className="muted trunc" style={{ fontSize: 12.5 }}>{f.email}</span>
                  </span>
                  <span className={`tag ${f.diasDePrueba! <= 1 ? 'tag-bad' : 'tag-accent'}`}>{f.diasDePrueba === 0 ? 'hoy' : `${f.diasDePrueba} d`}</span>
                </li>
              ))}
            </ul>
          )}
          {vencidas > 0 ? (
            <p style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 700, color: '#9a2706', margin: '12px 0 0' }}>
              <AlertTriangle size={15} aria-hidden />
              {vencidas} con prueba vencida sin pagar.
              <button type="button" onClick={() => onGo('clientes')} style={{ border: 'none', background: 'none', padding: 0, color: 'inherit', font: 'inherit', textDecoration: 'underline', cursor: 'pointer' }}>
                Revisar
              </button>
            </p>
          ) : null}
        </Section>

        <Section title="Altas por semana" subtitle="Últimas 12 semanas">
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height: 130 }} aria-label="Altas por semana">
            {semanas.map((n, i) => (
              <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', height: '100%', gap: 4 }}>
                {n ? <b style={{ fontSize: 11 }}>{n}</b> : null}
                <span style={{ width: '100%', height: `${Math.max(3, (n / maxSem) * 100)}%`, borderRadius: 4, background: n ? '#111' : 'var(--n-200)' }} />
              </div>
            ))}
          </div>
        </Section>
      </div>

      <div className="grid-2">
        <Section title="Alumnos recientes" actions={<button type="button" className="btn btn-ghost btn-sm" onClick={() => onGo('clientes')}>Todos</button>}>
          {accounts.length === 0 ? (
            <p className="muted" style={{ margin: 0, fontSize: 14 }}>Aún no hay registros.</p>
          ) : (
            <ul className="rows">
              {accounts.slice(0, 6).map((f) => (
                <li key={f.userId}>
                  <span className="grow">
                    <b className="trunc">{f.name || f.email}</b>
                    <span className="muted" style={{ fontSize: 12.5 }}>alta {fecha(f.createdAt)}</span>
                  </span>
                  <AccesoTag fila={f} />
                </li>
              ))}
            </ul>
          )}
        </Section>
        <Section title="Últimos movimientos" actions={<button type="button" className="btn btn-ghost btn-sm" onClick={() => onGo('bitacora')}>Bitácora</button>}>
          {events.length === 0 ? (
            <p className="muted" style={{ margin: 0, fontSize: 14 }}>Aún no hay movimientos.</p>
          ) : (
            <ul className="rows">
              {events.slice(0, 6).map((e) => (
                <li key={e.id} style={{ display: 'block', fontSize: 14 }}>
                  <b>{e.kind}</b> · {e.message}
                  <div className="muted" style={{ fontSize: 12.5 }}>curso · {fechaHora(e.createdAt)}</div>
                </li>
              ))}
            </ul>
          )}
        </Section>
      </div>

      {summary ? (
        <Section title="Cómo va la prueba" subtitle={summary.conversionReading}>
          <div className="grid-kpis">
            <Stat label="Pruebas iniciadas" value={summary.demos.started} />
            <Stat label="Terminadas" value={summary.demos.finished} />
            <Stat label="Sin pagar" value={summary.demos.finishedWithoutPaying} />
            <Stat label="Conversión" value={`${summary.demos.conversionPct}%`} />
          </div>
        </Section>
      ) : null}
    </>
  );
}

/* ───────────────────────────────  Alumnos  ────────────────────────────── */

type Acciones = Record<'darAcceso' | 'quitarAcceso' | 'devolverAcceso' | 'reembolsar', (fila: AccountRow) => Promise<void>>;

type Call = (path: string, init?: RequestInit) => Promise<any>; // eslint-disable-line @typescript-eslint/no-explicit-any

function Clientes({ accounts, acciones, call }: { accounts: AccountRow[]; acciones: Acciones; call: Call }) {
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
      <div className="pills">
        {FILTROS.filter((f) => f === 'todos' || conteo(f) > 0).map((f) => (
          <button key={f} type="button" onClick={() => setFiltro(f)} className={`pill ${filtro === f ? 'pill-on' : ''}`}>
            {f === 'todos' ? 'Todos' : ACCESO_LABELS[f]} <span style={{ opacity: 0.6 }}>{conteo(f)}</span>
          </button>
        ))}
      </div>
      <label className="search">
        <Search size={16} aria-hidden />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por nombre o correo" aria-label="Buscar alumno" />
      </label>

      <section className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {filas.length === 0 ? <p className="muted" style={{ padding: 20, margin: 0 }}>Nadie con ese filtro.</p> : null}
        {filas.map((f) => {
          const open = abierto === f.userId;
          return (
            <div key={f.userId} className="row-wrap">
              <button type="button" className="row-btn" onClick={() => setAbierto(open ? null : f.userId)} aria-expanded={open}>
                <span className="grow">
                  <b className="trunc">{f.name || f.email}</b>
                  <span className="muted trunc" style={{ fontSize: 12.5 }}>{f.email}</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12.5, color: 'var(--n-700)', marginTop: 2 }}>
                    <Clock size={12} aria-hidden style={{ flex: 'none' }} />
                    <span className="trunc">{f.ultimaActividad ? `Activo: ${haceCuanto(f.ultimaActividad).toLowerCase()}` : 'Sin actividad'}</span>
                  </span>
                </span>
                <span className="hide-sm muted" style={{ width: 130, fontSize: 12.5 }}>
                  {f.hechos} de {f.total} tareas
                </span>
                <span className="hide-sm" style={{ width: 90, fontSize: 13, fontWeight: 700 }}>
                  {f.compra && (f.acceso === 'pagado' || f.acceso === 'reembolsado') ? money(f.compra.amount ?? 0) : ''}
                </span>
                <AccesoTag fila={f} />
              </button>
              {open ? <Detalle fila={f} acciones={acciones} call={call} /> : null}
            </div>
          );
        })}
      </section>
    </>
  );
}

function Detalle({ fila, acciones, call }: { fila: AccountRow; acciones: Acciones; call: Call }) {
  const c = fila.compra;
  const datos: Array<[string, ReactNode]> = [
    ['Registro', fecha(fila.createdAt)],
    ['Última actividad', fila.ultimaActividad ? `${haceCuanto(fila.ultimaActividad)} · ${fechaHora(fila.ultimaActividad)}` : 'Sin actividad'],
    ['Último inicio de sesión', fecha(fila.lastLoginAt)],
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
    <div className="detail">
      <dl className="dl">
        {datos.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <div className="pills">
        {!tieneAcceso && fila.acceso !== 'quitado' ? (
          <button type="button" className="btn btn-primary" onClick={() => acciones.darAcceso(fila)}>
            Dar acceso de cortesía
          </button>
        ) : null}
        {fila.acceso === 'quitado' ? (
          <button type="button" className="btn btn-primary" onClick={() => acciones.devolverAcceso(fila)}>
            Devolver acceso
          </button>
        ) : null}
        {fila.acceso === 'pagado' ? (
          <button type="button" className="btn btn-ghost" onClick={() => acciones.reembolsar(fila)}>
            Marcar reembolso
          </button>
        ) : null}
        {tieneAcceso ? (
          <button type="button" className="btn btn-danger" onClick={() => acciones.quitarAcceso(fila)}>
            Quitar acceso
          </button>
        ) : null}
        <a href={`mailto:${fila.email}`} className="btn btn-ghost">
          <Mail size={15} aria-hidden /> Escribirle
        </a>
      </div>
      <Historial userId={fila.userId} call={call} />
    </div>
  );
}

interface PasoHistorial {
  cuando: number;
  que: string;
  detalle?: string;
  veces?: number;
}

const POR_PAGINA = 40;

/** Todo lo que hizo, del más reciente al más viejo, agrupado por día. */
function Historial({ userId, call }: { userId: string; call: Call }) {
  const [pasos, setPasos] = useState<PasoHistorial[] | null>(null);
  const [error, setError] = useState(false);
  const [ver, setVer] = useState(POR_PAGINA);

  useEffect(() => {
    let vivo = true;
    call(`/api/admin/accounts/${encodeURIComponent(userId)}`)
      .then((r) => vivo && setPasos(r.historial ?? []))
      .catch(() => vivo && setError(true));
    return () => {
      vivo = false;
    };
  }, [userId, call]);

  if (error) return <p className="muted" style={{ marginTop: 16 }}>No se pudo cargar lo que hizo. Recarga la página.</p>;
  if (!pasos) return <p className="muted" style={{ marginTop: 16 }}>Cargando lo que hizo…</p>;
  if (pasos.length === 0) return <p className="muted" style={{ marginTop: 16 }}>Todavía no hay nada registrado de esta persona.</p>;

  const dia = (ms: number) => new Date(ms).toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'America/Mexico_City' });
  const hora = (ms: number) => new Date(ms).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Mexico_City' });
  const visibles = pasos.slice(0, ver);
  let diaPrevio = '';

  return (
    <section className="hist" aria-label="Qué hizo">
      <h3 className="hist-tit">Qué hizo</h3>
      <ol className="hist-lista">
        {visibles.map((p, i) => {
          const d = dia(p.cuando);
          const cabeza = d !== diaPrevio ? d : null;
          diaPrevio = d;
          return (
            <li key={`${p.cuando}-${i}`}>
              {cabeza ? <div className="hist-dia">{cabeza}</div> : null}
              <div className="hist-paso">
                <span className="hist-hora">{hora(p.cuando)}</span>
                <span className="grow">
                  <b>{p.que}</b>
                  {p.veces && p.veces > 1 ? <span className="muted"> · {p.veces} veces</span> : null}
                  {p.detalle ? <span className="hist-det">{p.detalle}</span> : null}
                </span>
              </div>
            </li>
          );
        })}
      </ol>
      {pasos.length > ver ? (
        <button type="button" className="btn btn-ghost" onClick={() => setVer((v) => v + POR_PAGINA * 2)}>
          Ver más ({pasos.length - ver})
        </button>
      ) : null}
    </section>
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
      <div className="grid-kpis">
        <Stat tone="ink" icon={Wallet} label="Neto cobrado" value={money(bruto - devuelto)} sub="Desde el inicio" />
        <Stat icon={CreditCard} label="Cobros" value={cobros.length} sub={`Bruto ${money(bruto)}`} />
        <Stat tone="accent" icon={TrendingUp} label="Reembolsado" value={money(devuelto)} sub={`${cobros.filter((l) => l.status === 'reembolsada').length} compras`} />
        <Stat icon={Users} label="Cortesías vigentes" value={cortesias} sub="Acceso sin cobro" />
      </div>
      <Section title="Cobros" subtitle="El más reciente primero.">
        {cobros.length === 0 ? (
          <p className="muted" style={{ margin: 0, fontSize: 14 }}>Aún no hay cobros.</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Alumno</th>
                  <th>Fecha</th>
                  <th>Medio</th>
                  <th>Monto</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {cobros.map((l) => (
                  <tr key={l.code}>
                    <td style={{ fontWeight: 600 }}>{nombre(l)}</td>
                    <td>{fecha(l.createdAt)}</td>
                    <td>{l.source ?? 'checkout'}</td>
                    <td style={{ fontWeight: 700 }}>{money(l.amount ?? 0)}</td>
                    <td>
                      {l.status === 'reembolsada' ? <span className="tag tag-soft">Reembolsado</span> : l.status === 'revocada' ? <span className="tag tag-bad">Acceso quitado</span> : <span className="tag tag-ok">Cobrado</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Section>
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
    <div className="grid-2">
      <Section title="Cobro y prueba" subtitle="El acceso va por cuenta: sin códigos ni límite de equipos.">
        <div style={{ display: 'grid', gap: 14 }}>
          {campos.map(([key, label, ayuda]) => (
            <label key={key}>
              <span className="label">{label}</span>
              <input
                inputMode="decimal"
                className="input"
                value={String(draft[key])}
                onChange={(e) => setDraft({ ...draft, [key]: Number(e.target.value.replace(/[^0-9.]/g, '')) || 0 })}
              />
              <span className="hint">{ayuda}</span>
            </label>
          ))}
          <button type="button" className="btn btn-primary" onClick={() => onSave({ price: draft.price, trialDays: draft.trialDays, warrantyDays: draft.warrantyDays, referralDiscountPct: draft.referralDiscountPct })}>
            Guardar
          </button>
        </div>
      </Section>
      <Section title="Webhook de Stripe" subtitle="Lo que avisa al curso de cada cobro. Sólo crea o reemplaza el del curso; el del Club no se toca.">
        <button type="button" className="btn btn-ghost" onClick={async () => setHook(await onConnectStripe().catch(() => ({ ok: false, error: 'No se pudo conectar.' })))}>
          Preparar Stripe
        </button>
        {hook && !hook.ok ? <p style={{ fontSize: 13, color: '#9a2706', fontWeight: 700 }}>{hook.error}</p> : null}
        {hook?.ok ? (
          <div style={{ marginTop: 10, fontSize: 13, lineHeight: 1.55 }}>
            <p>Listo: {hook.url}</p>
            <p style={{ fontWeight: 700 }}>Copia este secreto y pégalo en Vercel como STRIPE_WEBHOOK_SECRET. Sólo se muestra esta vez.</p>
            <input readOnly value={hook.secret ?? ''} onFocus={(e) => e.currentTarget.select()} className="input" style={{ fontFamily: 'monospace' }} aria-label="Secreto del webhook" />
          </div>
        ) : null}
      </Section>
    </div>
  );
}

/* ───────────────────────────────  Bitácora  ────────────────────────────── */

function Bitacora({ events }: { events: AdminEvent[] }) {
  return (
    <Section title="Movimientos" subtitle="El más reciente primero.">
      {events.length === 0 ? <p className="muted" style={{ margin: 0, fontSize: 14 }}>Sin movimientos todavía.</p> : null}
      <ul className="rows">
        {events.map((e) => (
          <li key={e.id} style={{ display: 'block', fontSize: 14 }}>
            <b>{e.kind}</b> · {e.message}
            <div className="muted" style={{ fontSize: 12.5 }}>curso · {fechaHora(e.createdAt)}</div>
          </li>
        ))}
      </ul>
    </Section>
  );
}

/* ─────────────────────────────  Piezas  ────────────────────────────── */

const ACCESO_CLASE: Record<AccesoCuenta, string> = {
  pagado: 'tag-ok',
  cortesia: 'tag-ink',
  reembolsado: 'tag-soft',
  quitado: 'tag-bad',
  'en-prueba': 'tag-accent',
  'prueba-vencida': 'tag-bad',
  'sin-actividad': 'tag-soft',
};

function AccesoTag({ fila }: { fila: AccountRow }) {
  const extra = fila.acceso === 'en-prueba' && fila.diasDePrueba !== undefined ? ` · ${fila.diasDePrueba} d` : '';
  return <span className={`tag ${ACCESO_CLASE[fila.acceso]}`}>{ACCESO_LABELS[fila.acceso] + extra}</span>;
}
