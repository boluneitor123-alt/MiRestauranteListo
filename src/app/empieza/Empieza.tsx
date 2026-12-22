'use client';

import { useEffect, useRef, useState } from 'react';
import { EMPIEZA as T, enlaceWhatsapp } from '@/content/empieza';
import { datosDeAtribucion, EVENTOS, espejo, fuenteDeVisita, medir } from '@/content/medicion';
import { telefonoMx } from '@/domain/telefono';
import { getDeviceId } from '@/lib/device';

/**
 * /empieza — diseño «B · Acceso directo» (ChatGPT, 21 dic 2026), 1:1 con su app.js.
 * Lo que era demostración (la ventana de «simulación») ahora registra de verdad:
 * cuenta nueva → entra a su curso; número con cuenta → se le manda su acceso por WhatsApp.
 */

const A = '/empieza'; // carpeta de las ilustraciones, el video y las fuentes del diseño

const FEATURES: Array<[string, string, string]> = [
  ['22', 'Arma tu presupuesto', 'Suma equipo, adecuaciones y compras iniciales.'],
  ['19', 'Pon precio a tus platillos', 'Calcula lo que cuesta preparar cada porción.'],
  ['46', 'Compara locales', 'Revisa cómo cambia tu presupuesto con cada renta.'],
  ['18', 'Define tu meta diaria', 'Descubre cuánto vender para cubrir tus gastos.'],
  ['17', 'Sigue tu ruta de apertura', 'Avanza desde tu primera idea hasta el día de abrir.'],
];

function Marca() {
  return (
    <div className="brand">
      <svg width="38" height="38" viewBox="0 0 40 40" aria-hidden>
        <rect width="40" height="40" rx="10" fill="#ffc436" />
        <path d="M8 30V11L20 22L33 9M29 19V30" stroke="#191814" strokeWidth="6" fill="none" strokeLinejoin="round" />
      </svg>
      <div>MiRestauranteListo</div>
    </div>
  );
}

function IconoWhatsapp() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="M4 17a10 10 0 1 1 3.1 3.6L2 22Z" />
      <path fill="currentColor" stroke="none" d="M8 6q-3 1-1 5t7 6q4 1 4-3l-3-1.6-1.6 1.6q-2.7-1-3.6-3.6L11 9 9.5 6Z" />
    </svg>
  );
}

const Docs = () => (
  <>
    <a target="_blank" rel="noopener" href="/terminos">
      Términos
    </a>{' '}
    y el{' '}
    <a target="_blank" rel="noopener" href="/privacidad">
      Aviso de privacidad
    </a>
  </>
);

type Estado = 'listo' | 'enviando' | 'existe';

export function Empieza({ trialDays }: { trialDays: number }) {
  const tel = useRef<HTMLInputElement>(null);
  const formulario = useRef<HTMLFormElement>(null);
  const [numero, setNumero] = useState('');
  const [ok, setOk] = useState(false);
  const [error, setError] = useState('');
  const [estado, setEstado] = useState<Estado>('listo');
  const [origen, setOrigen] = useState('empieza');

  useEffect(() => {
    // La visita ya queda en el panel como PageView; esto es para verla aparte en Meta.
    medir(EVENTOS.visitaLanding, { landing: 'empieza' }, { unaVez: true, sinEspejo: true });
    const q = new URLSearchParams(window.location.search);
    const o = (q.get('utm_campaign') || q.get('o') || '').replace(/[^\w-]/g, '').slice(0, 40);
    if (o) setOrigen(o);
  }, []);

  const digitos = () => numero.replace(/\D/g, '').replace(/^52(?=\d{10}$)/, '');

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (estado === 'enviando') return;
    if (digitos().length !== 10) {
      setError('Escribe los 10 dígitos de tu WhatsApp.');
      tel.current?.focus();
      return;
    }
    if (!telefonoMx(digitos())) {
      setError(T.errorNumero);
      tel.current?.focus();
      return;
    }
    setEstado('enviando');
    espejo(EVENTOS.registroEnviado, { via: 'whatsapp-web', permiso: ok });
    try {
      const r = await fetch('/api/registro/whatsapp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ telefono: digitos(), acepta: ok, deviceId: getDeviceId(), origen, fuente: fuenteDeVisita(), fbc: datosDeAtribucion().fbc }),
      });
      const b = (await r.json().catch(() => ({}))) as { ok?: boolean; existe?: boolean; redirectTo?: string; error?: string; eventos?: { registro?: string | null; marketing?: string | null } };
      if (!b.ok) {
        setEstado('listo');
        setError(b.error === 'telefono-invalido' ? T.errorNumero : T.errorGeneral);
        return;
      }
      /*
        El servidor ya mandó estos a Meta y los guardó en el panel, una vez por cuenta. El
        navegador repite el mismo id y Meta cuenta uno. Sin id no hubo cuenta nueva: no se mide.
      */
      const { registro, marketing } = b.eventos ?? {};
      if (registro) medir(EVENTOS.completeRegistration, { via: 'whatsapp-web', marketing: ok }, { eventID: registro, unaVez: true, sinEspejo: true });
      if (marketing) medir(EVENTOS.marketingAutorizado, { via: 'whatsapp-web', cuenta: b.existe ? 'existente' : 'nueva' }, { eventID: marketing, unaVez: true, sinEspejo: true });
      if (b.existe) {
        setEstado('existe');
        return;
      }
      window.location.href = b.redirectTo || '/app';
    } catch {
      setEstado('listo');
      setError(T.errorGeneral);
    }
  };

  const volverAlFormulario = () => {
    medir(EVENTOS.verApp, { donde: 'boton-final' });
    tel.current?.focus();
    formulario.current?.scrollIntoView({ block: 'center' });
  };

  return (
    <main className="emb">
      <header>
        <Marca />
        <a href="#recorrido" onClick={() => medir(EVENTOS.verApp, { donde: 'encabezado' }, { unaVez: true })}>
          <span>▶</span> Ver la app
        </a>
      </header>

      <section className="hero">
        <article>
          <b className="badge">{trialDays} días gratis · Sin tarjeta</b>
          <h1>
            Abre tu negocio de comida <em>sin gastar de más.</em>
          </h1>
          <p id="sub">Curso en tu celular, paso a paso: cuánto necesitas, cuánto cobrar y cuánto vender al día.</p>
          <div className="art">
            <div />
            <img src={`${A}/47.webp`} alt="Arnold con su celular" />
            <svg viewBox="0 0 400 230" aria-hidden="true">
              <g stroke="#191814" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
                <path fill="#ffc436" d="M55 70q4 29 24 30-20 4-24 30-4-26-24-30 20-3 24-30ZM320 8q3 22 19 25-17 2-19 24-3-22-19-24 16-3 19-25Z" />
                <path d="M79 55l-18-21m33 14-4-25m-23 44-29-8M331 141l29-14m-24 28 32 1m-33 13 19 15" fill="none" />
              </g>
            </svg>
          </div>
        </article>

        <form id="acceso" ref={formulario} noValidate onSubmit={enviar}>
          <h2>Empieza gratis hoy</h2>
          {estado === 'existe' ? (
            <>
              <div className="opt listo" role="status">
                <strong>Ya tienes cuenta con ese número</strong>
                <p>Te mandamos tu acceso por WhatsApp: toca «Abrir mi curso» en el mensaje.</p>
                <small>{T.noLlego}</small>
              </div>
              <a className="cta" href={enlaceWhatsapp()} onClick={() => medir(EVENTOS.contactoWhatsApp, { donde: 'empieza-ya-tiene' })}>
                <IconoWhatsapp />
                {T.abrirWhatsapp}
              </a>
            </>
          ) : (
            <>
              <label htmlFor="tel">¿A qué WhatsApp te mandamos el curso?</label>
              <div className="number">
                <b>
                  <i /> +52
                </b>
                <input
                  id="tel"
                  ref={tel}
                  autoComplete="tel-national"
                  type="tel"
                  inputMode="numeric"
                  placeholder="Tu WhatsApp (10 dígitos)"
                  aria-label="Tu WhatsApp de 10 dígitos"
                  value={numero}
                  onChange={(ev) => {
                    setNumero(ev.target.value);
                    setError('');
                    medir(EVENTOS.registroIniciado, { via: 'whatsapp-web' }, { unaVez: true });
                  }}
                />
              </div>
              <div role="alert">{error}</div>
              <label className="opt">
                <input
                  id="ok"
                  type="checkbox"
                  checked={ok}
                  onChange={(ev) => {
                    setOk(ev.target.checked);
                    // Marcar no es autorizar: la autorización cuenta al registrarse. Esto es sólo para el panel.
                    if (ev.target.checked) espejo(EVENTOS.permisoMarcado, { donde: 'empieza' });
                  }}
                />
                <span>
                  <strong>Quiero recibir consejos gratis</strong>
                  Acepto consejos, recordatorios y promociones de MiRestauranteListo por WhatsApp.
                  <small>Opcional · Cancela escribiendo BAJA.</small>
                </span>
              </label>
              <button className="cta" disabled={estado === 'enviando'}>
                <IconoWhatsapp />
                {estado === 'enviando' ? T.enviando : `Empezar mis ${trialDays} días gratis`}
              </button>
            </>
          )}
          <div className="trust">✓ Sin tarjeta · Sin cobros automáticos</div>
          <small>
            Al continuar aceptas los <Docs />.
          </small>
        </form>
      </section>
      <div className="tiles" />

      <section id="recorrido">
        <div className="movie">
          <video
            onVolumeChange={(ev) => {
              if (!ev.currentTarget.muted) medir(EVENTOS.videoReproducido, { video: 'ruta', donde: 'empieza' }, { unaVez: true });
            }}
            src={`${A}/ruta.mp4`} poster={`${A}/ruta-portada.jpg`} muted autoPlay loop playsInline controls preload="metadata" aria-label="Recorrido por Mi ruta" />
        </div>
        <div>
          <h2>Mira la app por dentro</h2>
          {FEATURES.map(([img, titulo, texto]) => (
            <div className="item" key={img}>
              <img src={`${A}/${img}.webp`} alt="" />
              <div>
                <strong>{titulo}</strong>
                {texto}
              </div>
            </div>
          ))}
          <button type="button" className="cta" id="back" onClick={volverAlFormulario}>
            Empezar mis {trialDays} días gratis
          </button>
        </div>
      </section>
    </main>
  );
}
