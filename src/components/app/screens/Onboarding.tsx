'use client';

import { useState } from 'react';
import { Check } from 'lucide-react';
import { ONBOARDING_QUESTIONS } from '@/content/onboarding';
import { FORMATOS_CUENTA } from '@/components/cuenta/Cuenta';

/**
 * Bienvenida y diagnóstico (rediseño de ChatGPT, 18 dic 2026, con el estilo de
 * Inicio): el guía saluda, se elige el formato si todavía no hay uno y luego
 * van las preguntas, una por pantalla, como tarjetas grandes.
 */
export function Onboarding({
  step,
  answers,
  formato,
  saludo,
  onFormato,
  onAnswer,
  onBack,
  onNext,
}: {
  step: number;
  answers: Record<string, string>;
  /** El formato ya elegido (al crear la cuenta); sin él, se pregunta primero. */
  formato?: string;
  /** Título del globo del guía; por defecto, la bienvenida. */
  saludo?: string;
  onFormato: (formato: string) => void;
  onAnswer: (id: string, option: string) => void;
  onBack: () => void;
  onNext: () => void;
}) {
  // La pantalla de formato sale sólo si llegó sin formato (por ejemplo, entrando con Google).
  const [sinFormato] = useState(!formato);
  const [verFormato, setVerFormato] = useState(!formato);
  const [formatoLocal, setFormatoLocal] = useState(formato ?? '');

  const total = ONBOARDING_QUESTIONS.length + (sinFormato ? 1 : 0);
  const question = ONBOARDING_QUESTIONS[step];
  const selected = answers[question.id];
  const last = step === ONBOARDING_QUESTIONS.length - 1;
  const actual = verFormato ? 0 : step + (sinFormato ? 1 : 0);
  const muchas = question.options.length > 5;

  return (
    <div className="ob">
      <div className="ob-top">
        <button
          type="button"
          className="ob-atras"
          aria-label="Atrás"
          onClick={() => (!verFormato && step === 0 && sinFormato ? setVerFormato(true) : onBack())}
        >
          ‹
        </button>
        <div className="ob-barra" aria-label={`Paso ${actual + 1} de ${total}`}>
          <i style={{ width: `${((actual + 1) / total) * 100}%` }} />
        </div>
        <span className="ob-cuenta">
          {actual + 1}/{total}
        </span>
      </div>

      {verFormato || step === 0 ? (
        <div className="ob-hola" data-compacto={!verFormato && muchas ? 'si' : undefined}>
          <div>
            <b>{saludo ?? '¡Bienvenido!'}</b>
            <span>{verFormato ? 'Empecemos por tu negocio.' : 'Cuéntame de tu negocio y ajusto tu ruta.'}</span>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/recorrido/guia-saluda.webp" alt="" />
        </div>
      ) : null}

      {verFormato ? (
        <>
          <span className="ob-kicker">Tu formato</span>
          <h1 className="ob-pregunta">¿Qué tipo de negocio quieres abrir?</h1>
          <div className="ob-formatos">
            {FORMATOS_CUENTA.map(([id, nombre]) => (
              <button
                key={id}
                type="button"
                className="ob-formato"
                data-on={formatoLocal === id ? 'si' : undefined}
                aria-pressed={formatoLocal === id}
                onClick={() => setFormatoLocal(id)}
              >
                {formatoLocal === id ? (
                  <span className="ob-palomita" aria-hidden>
                    <Check size={14} strokeWidth={3.5} />
                  </span>
                ) : null}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/ruta/fmt-${id}.webp`} alt="" />
                <b>{nombre}</b>
              </button>
            ))}
          </div>
          <div className="ob-pie">
            <button
              type="button"
              className="ob-continuar"
              disabled={!formatoLocal}
              onClick={() => {
                onFormato(formatoLocal);
                setVerFormato(false);
              }}
            >
              Continuar
            </button>
          </div>
        </>
      ) : (
        <>
          <span className="ob-kicker">{question.kicker}</span>
          <h1 className="ob-pregunta">{question.question}</h1>
          {question.help ? <p className="ob-ayuda">{question.help}</p> : null}
          <div className="ob-opciones" data-muchas={muchas ? 'si' : undefined}>
            {question.options.map((option) => {
              const active = selected === option;
              return (
                <button
                  key={option}
                  type="button"
                  className="ob-opcion"
                  data-on={active ? 'si' : undefined}
                  aria-pressed={active}
                  onClick={() => onAnswer(question.id, option)}
                >
                  <span>{option}</span>
                  <span className="ob-radio" aria-hidden>
                    {active ? <Check size={14} strokeWidth={3.5} /> : null}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="ob-pie">
            <button type="button" className="ob-continuar" disabled={!selected} onClick={onNext}>
              {last ? 'Ver mi diagnóstico' : 'Continuar'}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
