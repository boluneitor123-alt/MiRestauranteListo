'use client';

import { ArrowRight, Check } from 'lucide-react';
import { ROUTE_MODULES } from '@/content/route';
import { fechaDeVencimiento } from '@/domain/access';
import { OfertaPrecio } from '@/components/OfertaPrecio';

/** Contado del contenido, nada escrito a mano. */
const LECCIONES = ROUTE_MODULES.filter((m) => !m.course).reduce((n, m) => n + m.tasks.length, 0);
/** Los módulos que se nombran, tal como se llaman en la ruta. Si uno cambia de nombre, sale de la lista. */
const MODULOS = new Set(ROUTE_MODULES.map((m) => m.name));
const INCLUYE = [
  `Las ${LECCIONES} lecciones de tu ruta`,
  'Las etapas Construye y Abre',
  MODULOS.has('Menú') && MODULOS.has('Costeo') && MODULOS.has('Proveedores') ? 'Menú, costeo y proveedores' : null,
  MODULOS.has('Permisos') && MODULOS.has('Equipamiento') ? 'Permisos y equipamiento' : null,
  MODULOS.has('Marketing de apertura') ? 'Marketing de apertura' : null,
  MODULOS.has('Tus primeros 30 días') ? 'Tus primeros 30 días' : null,
].filter((x): x is string => !!x);

/**
 * El último día de prueba (embudo, 19 dic 2026). Sale una vez por día al abrir
 * la app. Quien ya hizo una cuenta ve la oferta; quien no, la ayuda para hacer
 * su primera cuenta antes de que termine. La oferta y su
 * fecha son las reales: el precio sale del panel y el plazo es el de su prueba.
 */
export function CierreDePrueba({
  vence,
  precio,
  precioNormal = null,
  conCalculo,
  onComprar,
  onDuda,
  onPrimeraCuenta,
  onCerrar,
}: {
  vence: Date;
  precio: number | null;
  /** El normal, si le toca la oferta de la prueba. */
  precioNormal?: number | null;
  conCalculo: boolean;
  onComprar: () => void;
  onDuda: () => void;
  onPrimeraCuenta: () => void;
  onCerrar: () => void;
}) {
  const fecha = fechaDeVencimiento(vence);
  return (
    <div className="bwa-fondo cdp-fondo" role="dialog" aria-modal="true" aria-labelledby="cdp-titulo">
      <div className="bwa-tarjeta cdp-tarjeta">
        <span className="cdp-pill">Último día de prueba</span>
        {conCalculo ? (
          <>
            <h2 id="cdp-titulo" className="bwa-titulo">Sigue construyendo tu negocio</h2>
            <p className="bwa-sub">Ya diste tus primeros pasos. Ahora prepara lo que necesitas para abrir.</p>
            <ul className="cdp-lista">
              {INCLUYE.map((t) => (
                <li key={t}>
                  <Check size={16} strokeWidth={3.4} aria-hidden />
                  {t}
                </li>
              ))}
            </ul>
            {precio === null ? null : (
              <OfertaPrecio price={precio} listPrice={precioNormal} offerEndsAt={vence.getTime()} />
            )}
            <p className="cdp-nota">Un solo pago. Acceso de por vida. Sin renovaciones.</p>
            <button type="button" className="hz-boton-negro cdp-boton" onClick={onComprar}>
              Quiero continuar con mi negocio <ArrowRight size={18} strokeWidth={2.8} />
            </button>
            <button type="button" className="cdp-secundario" onClick={onDuda}>
              Tengo una duda antes de comprar
            </button>
          </>
        ) : (
          <>
            <h2 id="cdp-titulo" className="bwa-titulo">Haz tu primera cuenta hoy</h2>
            <p className="bwa-sub">
              Hoy termina tu prueba y no hay cobro automático. Antes de que termine, aprovecha Mis números para calcular
              cuánto te falta para abrir.
            </p>
            <button type="button" className="hz-boton-negro cdp-boton" onClick={onPrimeraCuenta}>
              Hacer mi primera cuenta <ArrowRight size={18} strokeWidth={2.8} />
            </button>
          </>
        )}
        <p className="cdp-fecha">Tu prueba gratuita termina {fecha}.</p>
        <button type="button" className="cdp-secundario" onClick={onCerrar}>
          Ahora no
        </button>
      </div>
    </div>
  );
}
