'use client';

import { useEffect, useRef, useState } from 'react';
import { EMPIEZA as T, enlaceWhatsapp } from '@/content/empieza';
import { EVENTOS, medir } from '@/content/medicion';
import { agruparTelefono, telefonoMx } from '@/domain/telefono';
import { getDeviceId } from '@/lib/device';

const VIDEO = '/video/whatsapp/tu-curso-por-dentro-cuadrado.mp4';
const POSTER = '/video/whatsapp/tu-curso-por-dentro-cuadrado.jpg';

type Estado = { tipo: 'listo' } | { tipo: 'enviando' } | { tipo: 'error'; texto: string } | { tipo: 'existe' };

export function Empieza({ trialDays }: { trialDays: number }) {
  const video = useRef<HTMLVideoElement>(null);
  const [mudo, setMudo] = useState(true);
  const [tel, setTel] = useState('');
  const [acepta, setAcepta] = useState(false);
  const [estado, setEstado] = useState<Estado>({ tipo: 'listo' });
  const [origen, setOrigen] = useState('empieza');

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const o = (q.get('utm_campaign') || q.get('o') || '').replace(/[^\w-]/g, '').slice(0, 40);
    if (o) setOrigen(o);
  }, []);

  const sonido = () => {
    const v = video.current;
    if (!v) return;
    v.muted = !v.muted;
    setMudo(v.muted);
    if (!v.muted) {
      v.currentTime = 0;
      void v.play().catch(() => undefined);
      medir(EVENTOS.videoReproducido, { video: 'curso-por-dentro', donde: 'empieza' }, { unaVez: true });
    }
  };

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (estado.tipo === 'enviando') return;
    if (!telefonoMx(tel)) return setEstado({ tipo: 'error', texto: T.errorNumero });
    if (!acepta) return setEstado({ tipo: 'error', texto: T.errorPermiso });
    setEstado({ tipo: 'enviando' });
    medir(EVENTOS.registroIniciado, { via: 'whatsapp-web' }, { unaVez: true });
    try {
      const r = await fetch('/api/registro/whatsapp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ telefono: tel, acepta: true, deviceId: getDeviceId(), origen }),
      });
      const b = (await r.json().catch(() => ({}))) as { ok?: boolean; existe?: boolean; redirectTo?: string; error?: string };
      if (!b.ok) return setEstado({ tipo: 'error', texto: b.error === 'telefono-invalido' ? T.errorNumero : T.errorGeneral });
      if (b.existe) return setEstado({ tipo: 'existe' });
      medir(EVENTOS.completeRegistration, { via: 'whatsapp-web' }, { unaVez: true });
      window.location.href = b.redirectTo || '/app';
    } catch {
      setEstado({ tipo: 'error', texto: T.errorGeneral });
    }
  };

  const enviando = estado.tipo === 'enviando';

  return (
    <main className="em">
      <header className="em-top">
        <img src="/marca/logos/simbolo-principal.svg" alt="" width={28} height={28} />
        <b>
          {T.marca}
          <span>{T.bajada}</span>
        </b>
      </header>

      <span className="em-tag">{T.etiquetaVideo}</span>
      <div className="em-video">
        <video ref={video} src={VIDEO} poster={POSTER} autoPlay muted loop playsInline preload="metadata" aria-label={T.etiquetaVideo} />
        <button type="button" className="em-sonido" onClick={sonido} aria-pressed={!mudo} aria-label={mudo ? T.sonido : T.sinSonido} title={mudo ? T.sonido : T.sinSonido}>
          <span aria-hidden>{mudo ? '🔇' : '🔊'}</span>
        </button>
      </div>

      <h1 className="em-h1">
        {T.titulo[0]}
        <em>{T.titulo[1]}</em>
        {T.titulo[2]}
      </h1>
      <p className="em-sub">
        {trialDays} días gratis · sin tarjeta · empiezas hoy con tu 1.ª lección
      </p>

      {estado.tipo === 'existe' ? (
        <div className="em-existe" role="status">
          <p>
            <span aria-hidden>📲</span> {T.yaTienes}
          </p>
          <p className="em-nollego">{T.noLlego}</p>
          <a className="em-wa" href={enlaceWhatsapp()} onClick={() => medir(EVENTOS.entroPorWhatsapp, { donde: 'empieza-ya-tiene' })}>
            {T.abrirWhatsapp}
          </a>
        </div>
      ) : (
        <form className="em-form" onSubmit={enviar} noValidate>
          <label className="em-tel">
            <span className="em-lada" aria-hidden>
              🇲🇽 +52
            </span>
            <input
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              placeholder={T.campo}
              aria-label={T.campo}
              value={agruparTelefono(tel)}
              onChange={(ev) => {
                setTel(ev.target.value.replace(/\D/g, '').slice(0, 10));
                if (estado.tipo === 'error') setEstado({ tipo: 'listo' });
              }}
            />
          </label>
          <label className="em-permiso">
            <input
              type="checkbox"
              checked={acepta}
              onChange={(ev) => {
                setAcepta(ev.target.checked);
                if (estado.tipo === 'error') setEstado({ tipo: 'listo' });
              }}
            />
            <span>
              Acepto recibir por WhatsApp recordatorios y seguimiento de mi prueba, y los{' '}
              <a href="/terminos" target="_blank" rel="noopener">
                Términos
              </a>{' '}
              y el{' '}
              <a href="/privacidad" target="_blank" rel="noopener">
                Aviso de privacidad
              </a>
              . Salgo cuando quiera escribiendo BAJA.
            </span>
          </label>
          {estado.tipo === 'error' && (
            <p className="em-error" role="alert">
              {estado.texto}
            </p>
          )}
          <button className="em-cta" type="submit" disabled={enviando} aria-disabled={!acepta || enviando}>
            {enviando ? T.enviando : `${T.boton} →`}
          </button>
        </form>
      )}
    </main>
  );
}
