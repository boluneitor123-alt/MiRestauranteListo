'use client';

import { useEffect, useState } from 'react';
import type { PlatformInfo } from '@/lib/device';

/** El evento de Chrome que permite instalar sin salir de la página. */
interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
}

/** Recuerda que el usuario dijo "después, gracias": no se le vuelve a preguntar. */
const DISMISSED_KEY = 'mrl.install.dismissed.v1';

export function installDismissed(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(DISMISSED_KEY) === '1';
  } catch {
    return false;
  }
}

function rememberDismissal() {
  try {
    window.localStorage.setItem(DISMISSED_KEY, '1');
  } catch {
    /* Sin almacenamiento la hoja vuelve a salir; es preferible a romper la app. */
  }
}

/**
 * Guarda el evento `beforeinstallprompt` que dispara Chrome antes de que la
 * app pueda ofrecerse a instalar. Sin él no hay botón nativo.
 */
export function useInstallPrompt(): InstallPromptEvent | null {
  const [prompt, setPrompt] = useState<InstallPromptEvent | null>(null);

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setPrompt(e as InstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', onPrompt);
    return () => window.removeEventListener('beforeinstallprompt', onPrompt);
  }, []);

  return prompt;
}

/** Los pasos cambian por dispositivo (mensaje 1, § 2). */
function steps(platform: PlatformInfo): { n: string; t: string; d: string }[] {
  if (platform.os === 'iOS' || platform.os === 'iPadOS') {
    return [
      { n: '1', t: 'Toca el botón Compartir', d: 'El cuadro con la flecha hacia arriba, abajo en Safari.' },
      { n: '2', t: 'Elige “Agregar a inicio”', d: 'Baja un poco en la lista de opciones.' },
      { n: '3', t: 'Toca Agregar', d: 'El ícono queda junto a tus otras apps.' },
    ];
  }
  if (platform.kind === 'desktop') {
    return [
      { n: '1', t: 'Busca el ícono de instalar', d: `A la derecha de la barra de direcciones, en ${platform.browser}.` },
      { n: '2', t: 'Confirma Instalar', d: 'Se abre en su propia ventana.' },
    ];
  }
  return [
    { n: '1', t: 'Toca Instalar aquí abajo', d: 'Tu navegador te va a pedir confirmar.' },
    { n: '2', t: 'Confirma Instalar', d: `Si no aparece: menú de ${platform.browser} › Instalar app.` },
  ];
}

/**
 * Hoja de instalación PWA (mensaje 1, § 2).
 *
 * Se marca al terminar de crear la cuenta pero APARECE cuando el usuario
 * llega al tablero, no en medio del onboarding. Tres condiciones para no
 * molestar, que resuelve `shouldShowInstallSheet`:
 *
 *   1. no aparece si ya está instalada
 *   2. no vuelve si dijo "después, gracias"
 *   3. el botón nativo solo se muestra donde el navegador lo permite
 */
/** La hoja de instalar sale hasta que la persona ya hizo estas lecciones: antes estorba. */
export const LECCIONES_PARA_INSTALAR = 3;

export function shouldShowInstallSheet(platform: PlatformInfo, leccionesHechas: number): boolean {
  return leccionesHechas >= LECCIONES_PARA_INSTALAR && !platform.installed && !installDismissed();
}

export function InstallSheet({
  platform,
  onClose,
  onFlash,
}: {
  platform: PlatformInfo;
  onClose: () => void;
  onFlash: (message: string) => void;
}) {
  const prompt = useInstallPrompt();
  // iOS nunca dispara beforeinstallprompt: ahí solo se explican los pasos.
  const canPromptNatively = !!prompt && platform.os !== 'iOS' && platform.os !== 'iPadOS';

  const install = async () => {
    if (!prompt) return onFlash('Sigue los pasos de arriba para instalarla');
    await prompt.prompt();
    onFlash('Confirma la instalación en el aviso de tu navegador');
    rememberDismissal();
    onClose();
  };

  const later = () => {
    rememberDismissal();
    onFlash('Puedes instalarla después desde Mi cuenta');
    onClose();
  };

  return (
    <div className="ins-fondo" role="dialog" aria-modal="true" aria-label="Instalar la app">
      <div className="ins-hoja">
        <span className="ins-asa" aria-hidden />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="ins-guia" src="/recorrido/guia-festeja.webp" alt="" />
        <h2 className="ins-titulo">¡Ya llevas {LECCIONES_PARA_INSTALAR} lecciones!</h2>
        <p className="ins-sub">
          {platform.kind === 'desktop' ? 'Instálala y ábrela desde tu escritorio en un clic.' : 'Instala la app en tu celular: abre en un toque y a pantalla completa.'}
        </p>
        <div className="ins-pasos">
          {steps(platform).map((step) => (
            <div key={step.n} className="ins-paso">
              <span className="ins-n">{step.n}</span>
              <div>
                <b>{step.t}</b>
                <span>{step.d}</span>
              </div>
            </div>
          ))}
        </div>
        {canPromptNatively ? (
          <button type="button" className="ob-continuar" style={{ marginTop: 14 }} onClick={install}>
            Instalar
          </button>
        ) : null}
        <button type="button" className="ob-secundario" onClick={later}>
          Ahora no
        </button>
      </div>
    </div>
  );
}
