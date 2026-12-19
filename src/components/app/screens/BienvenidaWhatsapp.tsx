'use client';

import { Check } from 'lucide-react';
import { ultimosDigitos } from '@/lib/cuentaWhatsapp';

/**
 * Lo primero que ve quien tocó el botón de WhatsApp: ya entró, su cuenta está
 * enlazada a su teléfono y no se le pidió nada. Es la pantalla con la que
 * termina el video que recibe por WhatsApp.
 */
export function BienvenidaWhatsapp({
  telefono,
  diasDePrueba,
  onEmpezar,
  boton = 'Empezar mi 1.ª lección',
}: {
  telefono: string;
  diasDePrueba: number | null;
  /** Lo que dice el botón; cambia si el botón de WhatsApp lo manda a una herramienta. */
  boton?: string;
  onEmpezar: () => void;
}) {
  return (
    <div className="bwa-fondo" role="dialog" aria-modal="true" aria-labelledby="bwa-titulo">
      <div className="bwa-tarjeta">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="bwa-guia" src="/recorrido/guia-saluda.webp" alt="" width={140} height={140} />
        <span className="bwa-ok">
          <Check size={14} strokeWidth={3.2} aria-hidden />
          {telefono ? `Entraste con tu WhatsApp ${ultimosDigitos(telefono)}` : 'Entraste con tu WhatsApp'}
        </span>
        <h2 id="bwa-titulo" className="bwa-titulo">
          ¡Bienvenido a tu curso!
        </h2>
        <p className="bwa-sub">
          Tu cuenta ya está enlazada a tu teléfono.
          {diasDePrueba ? ` Tienes ${diasDePrueba} días gratis, sin tarjeta.` : ''}
        </p>
        <button type="button" className="hz-boton-amarillo bwa-boton" onClick={onEmpezar} autoFocus>
          {boton}
        </button>
      </div>
    </div>
  );
}
