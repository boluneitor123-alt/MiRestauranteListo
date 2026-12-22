'use client';

import { X } from 'lucide-react';
import { useState } from 'react';
import { money } from '@/domain/format';

/**
 * Al entrar a Mis números: cuánto tiene para invertir. Se puede cerrar con la
 * tacha; en Presupuesto queda «Falta información» y desde ahí se vuelve a abrir.
 */
export function PreguntaInversion({ onGuardar, onCerrar }: { onGuardar: (monto: number) => void; onCerrar: () => void }) {
  const [texto, setTexto] = useState('');
  const monto = Math.min(999_999_999, Number(texto.replace(/[^0-9]/g, '')) || 0);
  return (
    <div className="bwa-fondo pin-fondo" role="dialog" aria-modal="true" aria-labelledby="pin-titulo" onKeyDown={(e) => e.key === 'Escape' && onCerrar()}>
      <form
        className="bwa-tarjeta pin-tarjeta"
        onSubmit={(e) => {
          e.preventDefault();
          if (monto > 0) onGuardar(monto);
        }}
      >
        <button type="button" className="pin-tacha" aria-label="Cerrar" onClick={onCerrar}>
          <X size={22} strokeWidth={2.8} aria-hidden />
        </button>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/numeros/presupuesto.webp" alt="" width={92} height={92} className="pin-dibujo" />
        <h2 id="pin-titulo" className="bwa-titulo">
          ¿Cuánto tienes para invertir?
        </h2>
        <p className="bwa-sub">Así te decimos si te alcanza para abrir. Puede ser aproximado y lo cambias cuando quieras.</p>
        <label className="pin-campo">
          <span aria-hidden>$</span>
          <input
            inputMode="numeric"
            autoComplete="off"
            aria-label="Cuánto tienes para invertir, en pesos"
            placeholder="Escribe la cantidad"
            value={monto > 0 ? money(monto).replace('$', '') : ''}
            onChange={(e) => setTexto(e.target.value)}
          />
        </label>
        <button type="submit" className="hz-boton-amarillo bwa-boton pin-guardar" disabled={monto <= 0}>
          Guardar
        </button>
      </form>
    </div>
  );
}
