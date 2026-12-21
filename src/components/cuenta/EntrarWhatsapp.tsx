'use client';

import { useState } from 'react';
import { agruparTelefono, telefonoMx } from '@/domain/telefono';
import { EMPIEZA, enlaceWhatsapp } from '@/content/empieza';

/**
 * «Entrar con tu WhatsApp»: para quien abrió su cuenta con su teléfono (no tiene contraseña).
 * Escribe su número y le mandamos su acceso por WhatsApp; entra desde el botón del mensaje.
 */
export function EntrarWhatsapp() {
  const [tel, setTel] = useState('');
  const [estado, setEstado] = useState<'listo' | 'enviando' | 'enviado' | 'error'>('listo');
  const [error, setError] = useState('');

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (estado === 'enviando') return;
    if (!telefonoMx(tel)) {
      setError(EMPIEZA.errorNumero);
      return;
    }
    setError('');
    setEstado('enviando');
    try {
      const r = await fetch('/api/acceso/whatsapp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ telefono: tel }),
      });
      setEstado(r.ok ? 'enviado' : 'error');
      if (!r.ok) setError(EMPIEZA.errorGeneral);
    } catch {
      setEstado('error');
      setError(EMPIEZA.errorGeneral);
    }
  };

  if (estado === 'enviado') {
    return (
      <div className="cwa-listo" role="status">
        <p>
          <span aria-hidden>📲</span> Si ese número tiene cuenta, ya te mandamos tu acceso por WhatsApp. Toca «Abrir mi curso» en el
          mensaje.
        </p>
        <p className="cwa-nollego">{EMPIEZA.noLlego}</p>
        <a className="cwa-btn" href={enlaceWhatsapp()}>
          {EMPIEZA.abrirWhatsapp}
        </a>
        <p className="cwa-nollego">
          ¿Aún no tienes cuenta? <a href="/empieza">Empieza gratis con tu WhatsApp</a>
        </p>
      </div>
    );
  }

  return (
    <form className="cwa" onSubmit={enviar} noValidate>
      <p className="cwa-titulo">Entra con tu WhatsApp</p>
      <label className="cwa-tel">
        <span aria-hidden>🇲🇽 +52</span>
        <input
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          placeholder="10 dígitos"
          aria-label="Tu WhatsApp (10 dígitos)"
          value={agruparTelefono(tel)}
          onChange={(ev) => {
            setTel(ev.target.value.replace(/\D/g, '').slice(0, 10));
            setError('');
          }}
        />
      </label>
      {error ? (
        <div role="alert" className="cta-error">
          {error}
        </div>
      ) : null}
      <button type="submit" className="cwa-btn" disabled={estado === 'enviando'}>
        {estado === 'enviando' ? 'Enviando…' : 'Mándame mi acceso 📲'}
      </button>
      <p className="cwa-o">
        <span>o con tu correo</span>
      </p>
    </form>
  );
}
