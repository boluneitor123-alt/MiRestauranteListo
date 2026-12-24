'use client';

import { useEffect, useState } from 'react';
import { Check, CreditCard, WifiOff } from 'lucide-react';
import { ROUTE_MODULES } from '@/content/route';
import { money } from '@/domain/format';
import { etiquetaDeAcceso } from '@/domain/access';
import { nivelDeAcceso } from '@/domain/entitlement';
import { LICENSE_DEFAULTS } from '@/domain/license';
import type { Entitlement } from '@/state/store';
import { OfertaPrecio } from '@/components/OfertaPrecio';
import { Button, H, Muted } from '@/components/ui';

/** Lo que trae la ruta, contado del contenido (nada escrito a mano). */
const RUTA = ROUTE_MODULES.filter((m) => !m.course);
const LECCIONES = RUTA.reduce((n, m) => n + m.tasks.length, 0);
const CERTIFICACIONES = ROUTE_MODULES.filter((m) => m.course && !m.giro).length;

const BENEFITS: ReadonlyArray<[string, string]> = [
  [`Tu ruta completa`, `${LECCIONES} lecciones en ${RUTA.length} módulos, con video, de la idea a tu primer mes.`],
  [`${CERTIFICACIONES} certificaciones`, 'Meta Ads, Google Maps, delivery, contratar, permisos y más, con su certificado.'],
  ['Mis números', 'Presupuesto, gastos fijos, precio de tus platillos y punto de equilibrio.'],
  ['Tu documento para socios', 'Todo lo que escribes, listo para presentar en PDF.'],
];

/**
 * Desbloquear con pago único (rediseño 18 dic 2026, estilo de la app): el
 * precio sale del panel; el cobro vive en /pago con tarjeta, OXXO o Mercado Pago.
 * No hay códigos: el acceso va con la cuenta.
 */
export function Paywall({
  entitlement,
  onClose,
  onClaim,
  onCheckout,
}: {
  entitlement: Entitlement | null;
  onClose: () => void;
  onClaim: () => Promise<boolean>;
  onCheckout: () => void;
}) {
  const [claiming, setClaiming] = useState(false);
  const [conMP, setConMP] = useState(false);
  const price = entitlement?.price ?? LICENSE_DEFAULTS.price;
  const installment = Math.round(price / LICENSE_DEFAULTS.installmentCount);
  const garantia = entitlement?.warrantyDays ?? LICENSE_DEFAULTS.warrantyDays;

  useEffect(() => {
    fetch('/api/pago/mercadopago')
      .then((r) => r.json())
      .then((r) => setConMP(!!r.disponible))
      .catch(() => setConMP(false));
  }, []);

  const claim = async () => {
    setClaiming(true);
    await onClaim();
    setClaiming(false);
  };

  return (
    <div className="mrl-measure pw">
      <div className="pw-top">
        <span className="pw-estado">{etiquetaDeAcceso(nivelDeAcceso(entitlement), entitlement?.trial.label)}</span>
        <button type="button" className="ob-atras" onClick={onClose} aria-label="Cerrar">
          ×
        </button>
      </div>

      <div className="pw-hero">
        <div className="pw-hero-txt">
          <span className="pw-kicker">Pago único · acceso de por vida</span>
          <OfertaPrecio price={price} listPrice={entitlement?.listPrice ?? null} offerEndsAt={entitlement?.offerEndsAt ?? null} />
          <span className="pw-meses">
            o {LICENSE_DEFAULTS.installmentCount} meses de {money(installment)} sin intereses con tarjeta
          </span>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/inicio/guia-vamos.webp" alt="" />
      </div>

      <h1 className="pw-titulo">Desbloquea todo tu curso</h1>

      <div className="pw-lista">
        {BENEFITS.map(([t, d]) => (
          <div key={t} className="pw-item">
            <span className="pw-check" aria-hidden>
              <Check size={15} strokeWidth={3.4} />
            </span>
            <div>
              <b>{t}</b>
              <span>{d}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="pw-metodos" aria-label="Formas de pago">
        <span className="pw-logo pw-logo-tarjeta" aria-hidden>
          <CreditCard size={20} strokeWidth={2.4} />
        </span>
        <span className="pw-logo pw-logo-oxxo">OXXO</span>
        {conMP ? <span className="pw-logo pw-logo-mp">MP</span> : null}
        <span className="pw-metodos-txt">Tarjeta, efectivo en OXXO{conMP ? ' o Mercado Pago' : ''}</span>
      </div>

      <button type="button" className="ob-continuar" onClick={onCheckout}>
        Pagar una sola vez
      </button>

      <p className="pw-nota">
        Garantía de {garantia} días pagando con tarjeta: si no te sirve, te devolvemos todo. En OXXO tu acceso se activa cuando
        cae tu pago y no tiene reembolso.
      </p>

      <div className="pw-ya">
        <b>¿Ya pagaste?</b>
        <span>No hay códigos: en cuanto se confirma tu pago, tu cuenta se desbloquea en todos tus equipos.</span>
        <button type="button" className="ob-secundario" disabled={claiming} onClick={claim}>
          {claiming ? 'Buscando tu pago…' : 'Ya pagué, desbloquear ahora'}
        </button>
      </div>

      <button type="button" className="pw-seguir" onClick={onClose}>
        Seguir en versión de prueba
      </button>
    </div>
  );
}

/**
 * Mientras el servidor resuelve el acceso.
 *
 * No es un bloqueo ni un muro de pago: es "todavía no sabemos". Se muestra en
 * lugar del contenido porque abrirlo antes de saber sería regalarlo, y en
 * lugar del muro porque acusar de no haber pagado a quien sí pagó es peor.
 */
export function ValidandoAcceso() {
  return (
    <div className="mrl-measure" style={{ padding: '60px 24px 40px', textAlign: 'center' }}>
      <Muted size={14}>Validando tu acceso…</Muted>
    </div>
  );
}

/**
 * Bloqueo sin conexión (z-80). El producto exige internet para validar el pago:
 * no hay modo offline ni service worker.
 */
export function OfflineGate({ onRetry }: { onRetry: () => Promise<unknown> }) {
  const [retrying, setRetrying] = useState(false);

  useEffect(() => {
    const id = setInterval(() => void onRetry(), 8000);
    return () => clearInterval(id);
  }, [onRetry]);

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 80,
        background: 'var(--color-bg)',
        display: 'grid',
        placeItems: 'center',
        padding: 28,
        textAlign: 'center',
      }}
    >
      <div>
        <WifiOff size={40} color="var(--color-accent)" strokeWidth={2.6} />
        <H size={25} style={{ marginTop: 16 }}>
          Necesitas conexión para usar la app
        </H>
        <Muted size={14} style={{ marginTop: 10, maxWidth: 300 }}>
          Validamos tu acceso en línea cada vez que abres. En cuanto vuelva tu conexión, sigues donde te quedaste.
        </Muted>
        <div style={{ marginTop: 22 }}>
          <Button
            disabled={retrying}
            onClick={async () => {
              setRetrying(true);
              await onRetry();
              setRetrying(false);
            }}
          >
            {retrying ? 'Reintentando…' : 'Volver a intentar'}
          </Button>
        </div>
      </div>
    </div>
  );
}
