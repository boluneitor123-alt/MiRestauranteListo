'use client';

import { useEffect, useState } from 'react';
import { getDeviceId } from '@/lib/device';

/** Navegadores dentro de Facebook, Instagram, TikTok…: Google bloquea ahí su inicio de sesión. */
const inAppBrowser = (ua: string) => /FBAN|FBAV|FB_IAB|FBIOS|Instagram|Messenger|Line\/|TikTok|musical_ly|Bytedance|; wv\)/i.test(ua);

function GoogleG() {
  return (
    <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}

function FacebookF() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="12" fill="#1877F2" />
      <path fill="#fff" d="M15.12 15.47l.53-3.47h-3.33V9.75c0-.95.47-1.87 1.96-1.87h1.51V4.93s-1.37-.23-2.68-.23c-2.74 0-4.53 1.66-4.53 4.66V12H5.53v3.47h3.05V24a12.1 12.1 0 0 0 3.74 0v-8.53h2.8z" />
    </svg>
  );
}

const MENSAJES: Record<string, string> = {
  sincorreo: 'Tu Facebook no comparte un correo. Entra con Google o con tu correo y contraseña.',
  cancelado: 'Cancelaste la entrada. Puedes intentarlo otra vez.',
  error: 'No pudimos entrar con esa cuenta. Inténtalo otra vez o usa tu correo.',
  no: 'Esa opción todavía no está disponible. Usa tu correo y contraseña.',
  enlace: 'Ese botón de WhatsApp no se pudo abrir. Escríbenos por WhatsApp y te mandamos uno nuevo.',
};

/** "Continuar con Google / Facebook", al final del formulario. Solo aparece lo que ya está configurado. */
export function Social({ verbo }: { verbo: 'Continuar' | 'Entrar' }) {
  const [ok, setOk] = useState<{ google?: boolean; facebook?: boolean }>({});
  const [inApp, setInApp] = useState(false);
  const [aviso, setAviso] = useState('');
  useEffect(() => {
    setInApp(inAppBrowser(navigator.userAgent));
    const e = new URLSearchParams(window.location.search).get('entrar');
    if (e) setAviso(MENSAJES[e] ?? MENSAJES.error);
    fetch('/api/auth/oauth').then((r) => r.json()).then(setOk).catch(() => undefined);
  }, []);
  const google = ok.google && !inApp;
  const facebook = ok.facebook;
  if (!google && !facebook && !aviso) return null;
  const ir = (p: string) => () => {
    let d = '';
    try { d = getDeviceId(); } catch { /* sin equipo */ }
    window.location.href = `/api/auth/oauth/${p}${d ? `?d=${encodeURIComponent(d)}` : ''}`;
  };
  return (
    <div className="cta-social">
      {aviso ? <div role="alert" className="cta-error">{aviso}</div> : null}
      {google || facebook ? <div className="cta-o"><span />o<span /></div> : null}
      {facebook ? (
        <button type="button" className="cta-social-btn" onClick={ir('facebook')}>
          <FacebookF />{verbo} con Facebook
        </button>
      ) : null}
      {google ? (
        <button type="button" className="cta-social-btn" onClick={ir('google')}>
          <GoogleG />{verbo} con Google
        </button>
      ) : null}
    </div>
  );
}
