import { fechaDeVencimiento } from '@/domain/access';
import { money } from '@/domain/format';

/** La oferta de la prueba: el precio normal tachado, el de hoy y hasta cuándo. */
export function OfertaPrecio({
  price,
  listPrice,
  offerEndsAt,
}: {
  price: number;
  listPrice: number | null;
  offerEndsAt: number | null;
}) {
  return (
    <span className="ofp">
      {listPrice ? <span className="ofp-sello">Oferta especial</span> : null}
      <span className="ofp-fila">
        {listPrice ? (
          <s className="ofp-antes">
            <span className="ofp-sr">Precio normal: </span>
            {money(listPrice)}
          </s>
        ) : null}
        <b className="ofp-hoy">{money(price)} MXN</b>
      </span>
      {listPrice ? <span className="ofp-plazo">{plazoDeOferta(offerEndsAt)}</span> : null}
    </span>
  );
}

/** El plazo real: el de su prueba. */
export const plazoDeOferta = (offerEndsAt: number | null): string =>
  offerEndsAt ? `Solo si pagas durante tu prueba. Termina ${fechaDeVencimiento(new Date(offerEndsAt))}.` : 'Solo si pagas durante tu prueba gratis.';
