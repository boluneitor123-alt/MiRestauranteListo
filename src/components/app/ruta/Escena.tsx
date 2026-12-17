'use client';

import { ArrowLeft } from 'lucide-react';

/**
 * La franja ilustrada de arriba en el módulo y en la lección (rediseño de
 * ChatGPT): colinas pastel como las del mapa, con el letrero del módulo o la
 * tiendita, y el regreso encima.
 */
export function Escena({
  tipo,
  moduloId,
  atras,
  onAtras,
}: {
  tipo: 'modulo' | 'leccion';
  moduloId: string;
  atras: string;
  onAtras: () => void;
}) {
  return (
    <div className="v3-escena" data-tipo={tipo}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="v3-escena-fondo" src="/ruta/lec-banda.webp" alt="" />
      {tipo === 'modulo' ? (
        <span className="v3-escena-letrero" aria-hidden>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/ruta/lec-letrero.webp" alt="" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="v3-escena-letrero-ico" src={`/ruta/mod-${moduloId}.webp`} alt="" onError={(e) => { e.currentTarget.src = `/ruta/curso-${moduloId}.webp`; }} />
        </span>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="v3-escena-tienda" src="/ruta/tienda-abierta.webp" alt="" />
      )}
      <button type="button" className="v3-escena-atras" onClick={onAtras}>
        <ArrowLeft size={18} strokeWidth={2.8} />
        {atras}
      </button>
    </div>
  );
}

/** Las colinas del pie de la página del módulo. */
export function ColinasPie() {
  // eslint-disable-next-line @next/next/no-img-element
  return <img className="v3-colinas-pie" src="/ruta/lec-colinas.webp" alt="" aria-hidden />;
}
