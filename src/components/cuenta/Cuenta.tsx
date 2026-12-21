'use client';

import { useEffect, useRef, useState } from 'react';
import { Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import { useStore } from '@/state/store';
import { GUARANTEE_SHORT, LAUNCH } from '@/content/landing';
import { Arrow } from '@/components/landing/pieces';
import { EVENTOS, datosDeAtribucion, medir, vieneDeIntencion } from '@/content/medicion';
import { Social } from './Social';
import { EntrarWhatsapp } from './EntrarWhatsapp';
import { Icono } from '@/components/app/Icono';

/**
 * Crear cuenta · iniciar sesión · recuperar acceso (entrega-v2 § "Flujo de
 * autenticación").
 *
 * Vive en su propia ruta, fuera de la app: antes era una pantalla interna de
 * `/app`, y eso hacía que salir con el botón de atrás dejara al usuario dentro
 * de la sesión anterior.
 *
 * Habla el idioma visual de la landing —crema, borde de tinta, sombra dura,
 * display Archivo y notas a mano— y por eso reutiliza `landing.css` en vez de
 * los tokens de la app: quien llega aquí viene de la página de venta y no
 * debería sentir que cambió de sitio.
 *
 * Crear cuenta e iniciar sesión no son pestañas dentro de una tarjeta: son dos
 * estados de la misma página, y el cambio entre uno y otro vive en el
 * encabezado.
 *
 * Sólo correo. Google y Apple entran cuando haya OAuth de verdad configurado;
 * un botón que no lleva a ningún lado es peor que no tenerlo.
 */

export type CuentaVista = 'signup' | 'login' | 'reset';

const MAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Fuerza de la contraseña, igual que el prototipo: 0 a 4. */
export function passwordStrength(pass: string): number {
  let n = 0;
  if (pass.length >= 8) n += 1;
  if (pass.length >= 12) n += 1;
  if (/[0-9]/.test(pass)) n += 1;
  if (/[^a-zA-Z0-9]/.test(pass)) n += 1;
  return Math.min(4, n);
}

const STRENGTH: Array<[string, string]> = [
  ['Muy corta', 'var(--rose-d)'],
  ['Débil', 'var(--rose-d)'],
  ['Aceptable', 'var(--amber-d)'],
  ['Buena', 'var(--sage-d)'],
  ['Excelente', 'var(--sage-d)'],
];

/** Los formatos que se preguntan al crear la cuenta (los mismos de la Lección 1). */
export const FORMATOS_CUENTA: ReadonlyArray<[string, string]> = [
  ['puesto', 'Puesto'],
  ['llevar', 'Para llevar'],
  ['mesas', 'Con mesas'],
  ['domicilio', 'Cocina a domicilio'],
];

/** Dónde queda el formato elegido hasta que la app lo pasa al proyecto. */
export const FORMATO_INICIAL_KEY = 'mrl-formato-inicial';

const TEXTOS: Record<CuentaVista, { titulo: string; apoyo: string }> = {
  signup: {
    titulo: 'Empieza tu restaurante hoy',
    apoyo: 'Crea tu cuenta y sigue el mapa, lección por lección, hasta la apertura.',
  },
  login: {
    titulo: 'Continúa donde lo dejaste',
    apoyo: 'Entra con tu WhatsApp o con tu correo y tu contraseña.',
  },
  reset: {
    titulo: 'Recupera tu acceso',
    apoyo: 'Escríbenos con el correo de tu cuenta y te ayudamos a recuperarla a mano.',
  },
};

export function Cuenta({ vistaInicial }: { vistaInicial: CuentaVista }) {
  const { register, login, user, authReady } = useStore();
  const [vista, setVista] = useState<CuentaVista>(vistaInicial);
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [pass, setPass] = useState('');
  const [verPass, setVerPass] = useState(false);
  const [tocado, setTocado] = useState({ nombre: false, correo: false, pass: false });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [formato, setFormato] = useState('');

  // El hash decide la vista, para poder enlazar directo a "iniciar sesión".
  useEffect(() => {
    const h = (window.location.hash || '').replace('#', '');
    if (h === 'login' || h === 'signup' || h === 'reset') setVista(h);
  }, []);

  // Con sesión abierta esta página no tiene nada que hacer.
  useEffect(() => {
    if (authReady && user) window.location.href = '/app';
  }, [authReady, user]);

  const esSignup = vista === 'signup';

  /*
    Abrió el formulario de crear cuenta. Se cuenta una vez por visita, no cada
    vez que alternan entre entrar y registrarse: son dos estados de la misma
    página y el ir y venir no es intención nueva.

    Y no se cuenta si viene de pulsar una entrada en la landing: ese clic ya
    mandó `StartTrial` o `Lead` medio segundo antes. Aquí sólo se mide a quien
    llega directo a esta pantalla.
  */
  const registroContado = useRef(false);
  useEffect(() => {
    if (vista !== 'signup' || registroContado.current) return;
    registroContado.current = true;
    if (!vieneDeIntencion()) medir(EVENTOS.registroIniciado);
  }, [vista]);
  const esLogin = vista === 'login';
  const esReset = vista === 'reset';

  const nombreOk = nombre.trim().length >= 2;
  const correoOk = MAIL_RE.test(correo.trim());
  const passOk = pass.length >= 8;

  const errNombre = esSignup && tocado.nombre && !nombreOk ? 'Escribe tu nombre.' : '';
  const errCorreo = tocado.correo && !correoOk ? (correo.trim() ? 'Ese correo no se ve bien. Revísalo.' : 'Escribe tu correo.') : '';
  const errPass = esSignup && tocado.pass && !passOk ? 'Usa al menos 8 caracteres.' : esLogin && tocado.pass && !pass ? 'Escribe tu contraseña.' : '';

  const puede = esReset ? correoOk : esSignup ? nombreOk && correoOk && passOk : correoOk && !!pass;

  const ir = (v: CuentaVista) => {
    setVista(v);
    setError('');
    setTocado({ nombre: false, correo: false, pass: false });
    try {
      window.history.replaceState(null, '', `#${v}`);
    } catch {
      /* sin historial, la vista igual cambia */
    }
  };

  const enviar = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setTocado({ nombre: true, correo: true, pass: true });
    if (!puede || busy) return;

    if (esReset) {
      // Todavía no hay correo de recuperación: se dice, no se simula.
      setError('');
      setVista('reset');
      setBusy(false);
      window.location.href = `mailto:hola@mirestaurantelisto.com?subject=${encodeURIComponent(
        'Recuperar mi acceso',
      )}&body=${encodeURIComponent(`Mi correo de la cuenta es: ${correo.trim()}`)}`;
      return;
    }

    setBusy(true);
    setError('');
    const r = esSignup
      ? await register({ name: nombre.trim(), email: correo.trim(), password: pass })
      : await login({ email: correo.trim(), password: pass });
    setBusy(false);

    if (!r.ok) {
      setError(r.message ?? 'No pudimos entrar. Inténtalo otra vez.');
      return;
    }
    /*
      Registro terminado. Va por el navegador y por el servidor con el MISMO
      `eventId`: Meta los une y cuenta uno. Dos ids distintos serían dos
      registros. El del servidor rescata a quien trae bloqueador, y no se
      espera su respuesta: la persona ya se ganó su pantalla.
    */
    if (esSignup && formato) {
      try {
        localStorage.setItem(FORMATO_INICIAL_KEY, formato);
      } catch {
        /* sin almacenamiento, se elige en la Lección 1 */
      }
    }
    if (esSignup) {
      const eventId = crypto.randomUUID();
      const atribucion = datosDeAtribucion();
      medir(EVENTOS.completeRegistration, {}, { eventID: eventId });
      void fetch('/api/capi/registration', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // `keepalive` es lo que hace que sobreviva: la línea de abajo cambia de
        // página y sin esto el navegador cancelaría la petición en vuelo.
        keepalive: true,
        body: JSON.stringify({ eventId, fbc: atribucion.fbc, eventSourceUrl: atribucion.eventSourceUrl }),
      }).catch(() => undefined);
    }

    // El servidor decide: una cuenta de administración va al panel.
    window.location.href = r.redirectTo && r.redirectTo !== '/app' ? r.redirectTo : '/app';
  };

  const fuerza = passwordStrength(pass);
  const t = TEXTOS[vista];

  return (
    <div className="cv3">
      <header className="cv3-top">
        <a href="/" className="cv3-marca">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/marca/logos/simbolo-principal.svg" alt="" width={34} height={34} />
          <span>
            Curso
            <br />
            MiRestauranteListo
          </span>
        </a>
      </header>

      <main className="cv3-main">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="cv3-escena" src="/ruta/tienda-abierta.webp" alt="" width={150} height={150} />
        <h1 className="cv3-h1">{t.titulo}</h1>
        <p className="cv3-apoyo">{t.apoyo}</p>
        {esSignup ? (
          <div className="cv3-chips">
            <span>
              <Icono n="check" size={16} /> Prueba {LAUNCH.trialDays} días sin tarjeta
            </span>
            <span>
              <Icono n="candado" size={16} /> Pago único
            </span>
          </div>
        ) : null}

        <div className="cv3-card">
          <h2>{esSignup ? 'Crea tu cuenta' : esLogin ? 'Entra a tu cuenta' : 'Tu correo'}</h2>
          {esLogin ? <EntrarWhatsapp /> : null}
          {esSignup ? (
            <div className="cwa">
              <a className="cwa-btn" href="/empieza">
                Crear cuenta con tu WhatsApp 📲
              </a>
              <p className="cwa-o">
                <span>o con tu correo</span>
              </p>
            </div>
          ) : null}
          <form onSubmit={enviar} className="cta-form">
            {esSignup ? (
              <Campo
                id="cta-nombre"
                icono={<User size={20} />}
                type="text"
                autoComplete="name"
                label="Nombre completo"
                value={nombre}
                error={errNombre}
                onChange={setNombre}
                onBlur={() => setTocado((t) => ({ ...t, nombre: true }))}
              />
            ) : null}

            <Campo
              id="cta-correo"
              icono={<Mail size={20} />}
              type="email"
              autoComplete="email"
              label="Correo electrónico"
              value={correo}
              error={errCorreo}
              onChange={setCorreo}
              onBlur={() => setTocado((t) => ({ ...t, correo: true }))}
            />

            {!esReset ? (
              <Campo
                id="cta-pass"
                icono={<Lock size={20} />}
                type={verPass ? 'text' : 'password'}
                autoComplete={esSignup ? 'new-password' : 'current-password'}
                label={esSignup ? 'Crea una contraseña' : 'Contraseña'}
                value={pass}
                error={errPass}
                onChange={setPass}
                onBlur={() => setTocado((t) => ({ ...t, pass: true }))}
                accion={
                  <button
                    type="button"
                    aria-label={verPass ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    className="cta-ojo"
                    onClick={() => setVerPass((v) => !v)}
                  >
                    {verPass ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                }
              />
            ) : null}

            {esSignup && pass ? (
              <div className="cta-fuerza">
                <span>
                  Seguridad: <b style={{ color: STRENGTH[fuerza][1] }}>{STRENGTH[fuerza][0]}</b>
                </span>
                <span className="cta-barras">
                  {[0, 1, 2, 3].map((i) => (
                    <span key={i} style={{ background: i < fuerza ? STRENGTH[fuerza][1] : 'var(--cream-2)' }} />
                  ))}
                </span>
              </div>
            ) : null}

            {esSignup ? (
              <fieldset className="cv3-formatos">
                <legend>¿Qué formato de restaurante quieres preparar?</legend>
                <div>
                  {FORMATOS_CUENTA.map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={formato === id}
                      onClick={() => setFormato((f) => (f === id ? '' : id))}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={`/ruta/ui-${id}.webp`} alt="" width={44} height={44} />
                      {label}
                    </button>
                  ))}
                </div>
              </fieldset>
            ) : null}

            {esLogin ? (
              <button type="button" className="cta-link" onClick={() => ir('reset')}>
                ¿Olvidaste tu contraseña?
              </button>
            ) : null}

            {error ? (
              <div role="alert" className="cta-error">
                {error}
              </div>
            ) : null}

            <button type="submit" className="cv3-btn" disabled={busy}>
              {busy
                ? esSignup
                  ? 'Creando tu cuenta…'
                  : 'Entrando…'
                : esSignup
                  ? 'Empezar'
                  : esLogin
                    ? 'Entrar'
                    : 'Escribir a soporte'}
              {busy ? null : <Arrow size={19} />}
            </button>

            {esReset ? (
              <button type="button" className="cta-link" onClick={() => ir('login')}>
                Volver a iniciar sesión
              </button>
            ) : null}
          </form>

          {!esReset ? <Social verbo={esSignup ? 'Continuar' : 'Entrar'} /> : null}

          {esSignup ? (
            <p className="cta-legal">
              {/* Enlaces dentro de una frase: la excepción documentada al mínimo de 44px. */}
              Al crear tu cuenta aceptas nuestros{' '}
              <a className="mrl-inline" href="/terminos">
                Términos de uso
              </a>{' '}
              y la{' '}
              <a className="mrl-inline" href="/privacidad">
                Política de privacidad
              </a>
              .
            </p>
          ) : null}
        </div>

        <p className="cv3-cambio">
          {esSignup ? '¿Ya tienes cuenta?' : '¿Aún no tienes cuenta?'}{' '}
          <button type="button" onClick={() => ir(esSignup ? 'login' : 'signup')}>
            {esSignup ? 'Entrar' : 'Crear cuenta'}
          </button>
        </p>
        <p className="cta-garantia">{GUARANTEE_SHORT}</p>
      </main>
    </div>
  );
}

function Campo({
  id,
  icono,
  label,
  value,
  error,
  type,
  autoComplete,
  accion,
  onChange,
  onBlur,
}: {
  id: string;
  icono: React.ReactNode;
  label: string;
  value: string;
  error: string;
  type: string;
  autoComplete: string;
  accion?: React.ReactNode;
  onChange: (v: string) => void;
  onBlur: () => void;
}) {
  return (
    <div>
      <div className="cta-campo" style={error ? { borderColor: 'var(--rose-d)' } : undefined}>
        <span className="cta-campo-i">{icono}</span>
        <input
          id={id}
          type={type}
          autoComplete={autoComplete}
          aria-label={label}
          placeholder={label}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
        />
        {accion}
      </div>
      {error ? (
        <div role="alert" className="cta-campo-err">
          {error}
        </div>
      ) : null}
    </div>
  );
}
