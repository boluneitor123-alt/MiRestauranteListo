import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

/**
 * Las mismas piezas del panel del Club (mesa · src/components/ui.tsx), con sus
 * clases de `src/app/admin/club.css`. Así el panel del curso se ve 1:1.
 */

export function PageHeader({ title, subtitle, actions, eyebrow }: { title: string; subtitle?: ReactNode; actions?: ReactNode; eyebrow?: string }) {
  return (
    <div className="m-head">
      <div style={{ minWidth: 0 }}>
        {eyebrow ? <p className="eyebrow" style={{ margin: '0 0 4px' }}>{eyebrow}</p> : null}
        <h1>{title}</h1>
        {subtitle ? <p className="muted">{subtitle}</p> : null}
      </div>
      {actions ? <div className="m-actions">{actions}</div> : null}
    </div>
  );
}

export function Stat({ label, value, sub, tone = 'plain', icon: Icon }: { label: string; value: ReactNode; sub?: ReactNode; tone?: 'plain' | 'accent' | 'ink'; icon?: LucideIcon }) {
  return (
    <div className={`card ${tone === 'accent' ? 'card-accent' : tone === 'ink' ? 'card-ink' : ''}`}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <span className="eyebrow" style={tone !== 'plain' ? { color: tone === 'ink' ? '#d8d8d4' : '#111' } : undefined}>
          {label}
        </span>
        {Icon ? <Icon size={18} strokeWidth={2} aria-hidden color={tone === 'plain' ? 'var(--n-500)' : undefined} /> : null}
      </div>
      <div className="kpi-value">{value}</div>
      {sub ? <div style={{ marginTop: 4, fontSize: 12.5, color: tone === 'ink' ? '#d8d8d4' : tone === 'accent' ? '#111' : 'var(--n-600)' }}>{sub}</div> : null}
    </div>
  );
}

export function Section({ title, subtitle, actions, children }: { title?: string; subtitle?: ReactNode; actions?: ReactNode; children: ReactNode }) {
  return (
    <section className="card">
      {title || actions ? (
        <div className="sec-head">
          <div>
            {title ? <h2>{title}</h2> : null}
            {subtitle ? <p className="muted">{subtitle}</p> : null}
          </div>
          {actions}
        </div>
      ) : null}
      {children}
    </section>
  );
}

/** Hoy / 7 días / 30 días, como en Ventas por WhatsApp del Club. */
export function Dias({ dias, onDias, opciones = [1, 7, 30] }: { dias: number; onDias: (d: number) => void; opciones?: number[] }) {
  return (
    <div className="pills">
      {opciones.map((d) => (
        <button key={d} type="button" className={`pill ${d === dias ? 'pill-on' : ''}`} onClick={() => onDias(d)}>
          {d === 1 ? 'Hoy' : `${d} días`}
        </button>
      ))}
    </div>
  );
}

/** Barras «hasta dónde llegan». `pct` agrega el porcentaje sobre el primer paso, como en Activación del Club. */
export function Embudo({ pasos, numerado, pct, tinta }: { pasos: { label: string; n: number }[]; numerado?: boolean; pct?: boolean; tinta?: boolean }) {
  const base = pasos[0]?.n ?? 0;
  return (
    <ol className={`fun ${tinta ? 'fun-ink' : ''}`}>
      {pasos.map((p, i) => (
        <li key={p.label}>
          <span className="fun-l">{numerado ? `${i + 1}. ` : ''}{p.label}</span>
          <span className="fun-t">
            <span style={{ width: `${base ? Math.max(2, (p.n / base) * 100) : 2}%` }} />
          </span>
          <b className="fun-n">
            {p.n}
            {pct ? ` · ${base ? Math.round((p.n / base) * 100) : 0}%` : ''}
          </b>
        </li>
      ))}
    </ol>
  );
}

/** El camino de una persona: ✓ en amarillo lo que ya hizo, gris lo que falta. */
export function Camino({ pasos }: { pasos: { label: string; hecho: boolean; cuando?: string }[] }) {
  return (
    <ol aria-label="Su camino" style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
      {pasos.map((p) => (
        <li key={p.label} className={`chip ${p.hecho ? 'chip-on' : ''}`} title={p.cuando ? new Date(p.cuando).toLocaleString('es-MX', { timeZone: 'America/Mexico_City' }) : undefined}>
          {p.hecho ? '✓ ' : ''}
          {p.label}
        </li>
      ))}
    </ol>
  );
}
