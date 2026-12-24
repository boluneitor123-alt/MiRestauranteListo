'use client';

import { ArrowRight } from 'lucide-react';
import { money } from '@/domain/format';

/**
 * Después de su primera cuenta (embudo, 19 dic 2026): el resultado lleva al
 * siguiente paso pagado. Solo en prueba; con licencia no se pinta. El precio
 * sale del panel vía el entitlement.
 */
export function InvitacionCurso({
  clientes,
  precio,
  precioNormal = null,
  onVerCurso,
  onSeguir,
}: {
  /** Clientes al día para cubrir gastos, si la cuenta fue la de equilibrio. */
  clientes?: number | null;
  precio: number | null;
  /** El normal, si le toca la oferta de la prueba. */
  precioNormal?: number | null;
  onVerCurso: () => void;
  onSeguir: () => void;
}) {
  return (
    <section className="mrl-measure inv" aria-label="Tu siguiente paso">
      {clientes ? (
        <div className="inv-res">
          <span className="inv-pill">Tu resultado</span>
          <p>
            Con los datos que pusiste, necesitas atender a unos <b>{clientes} clientes por día</b> para cubrir tus gastos.
            ¿Ves posible atenderlos en tu horario?
          </p>
        </div>
      ) : null}
      <div className="inv-card">
        <b>Ya hiciste la primera cuenta.</b> Ahora toca decidir qué platillos vender, a quién comprarle y qué preparar antes
        de abrir. Las etapas Construye y Abre te guían paso a paso.
      </div>
      <button type="button" className="hz-boton-negro inv-boton" onClick={onVerCurso}>
        {precio ? (
          <span>
            Ver el curso por {precioNormal ? <s className="ofp-tachado">{money(precioNormal)}</s> : null} {money(precio)} MXN
          </span>
        ) : (
          'Ver el curso completo'
        )}{' '}
        <ArrowRight size={18} strokeWidth={2.8} />
      </button>
      <button type="button" className="cdp-secundario" onClick={onSeguir}>
        Seguir con mi prueba
      </button>
    </section>
  );
}
