'use client';

import { Check, X } from 'lucide-react';
import { ROUTE_MODULES } from '@/content/route';
import { money } from '@/domain/format';
import { loQueQueda } from '@/domain/ofertaLeccion';

/** Contado del contenido, nada escrito a mano. */
const LECCIONES = ROUTE_MODULES.filter((m) => !m.course).reduce((n, m) => n + m.tasks.length, 0);
const CERTIFICACIONES = ROUTE_MODULES.filter((m) => m.course && !m.giro).length;
const INCLUYE = [`${LECCIONES} lecciones paso a paso`, `${CERTIFICACIONES} certificaciones`, 'Tu documento para socios'];

export type SalidaDeOferta = 'comprar' | 'seguir' | 'cerrar';

/**
 * La oferta a pantalla completa después del festejo (opción C de ChatGPT, 24 dic 2026):
 * el camino que le falta hasta su local y luego el precio. Cuándo sale lo decide
 * `tocaOferta`; el precio y el plazo son los del servidor.
 */
export function OfertaLeccion({
  precio,
  precioNormal,
  vence,
  onSalir,
}: {
  precio: number;
  precioNormal: number;
  vence: number;
  onSalir: (como: SalidaDeOferta) => void;
}) {
  return (
    <div className="ofl" role="dialog" aria-modal="true" aria-labelledby="ofl-titulo">
      <div className="ofl-col">
        <div className="ofl-cab">
          <span className="ofl-sello">Oferta especial</span>
          <button type="button" className="ofl-x" onClick={() => onSalir('cerrar')} aria-label="Cerrar">
            <span>
              <X strokeWidth={3.6} aria-hidden />
            </span>
          </button>
          <h1 id="ofl-titulo">
            <span>Sigue hasta </span>
            <span>abrir tu negocio</span>
          </h1>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="ofl-escena" src="/ruta/oferta-camino.webp" alt="" width={1448} height={906} />
        </div>
        <ul className="ofl-lista">
          {INCLUYE.map((t) => (
            <li key={t}>
              <span className="ofl-ok" aria-hidden>
                <Check strokeWidth={4.2} />
              </span>
              {t}
            </li>
          ))}
        </ul>
        <div className="ofl-precio">
          <s>
            <span className="ofp-sr">Precio normal: </span>
            {money(precioNormal)}
          </s>
          <b>
            {money(precio)} <small>MXN</small>
          </b>
          <span>Un solo pago. Acceso de por vida.</span>
        </div>
        <div className="ofl-plazo">
          <b>{loQueQueda(vence, Date.now())}</b>
          <span>Solo si pagas durante tu prueba gratis</span>
        </div>
        <button type="button" className="ofl-boton" onClick={() => onSalir('comprar')}>
          Quiero mi curso completo
        </button>
        <button type="button" className="ofl-seguir" onClick={() => onSalir('seguir')}>
          Seguir con mi prueba
        </button>
      </div>
    </div>
  );
}
