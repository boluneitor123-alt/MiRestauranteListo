'use client';

import { useState, type ReactNode } from 'react';
import { ArrowLeft, Check, ChevronRight } from 'lucide-react';
import { parseNumber } from '@/domain/format';

/**
 * Las piezas del rediseño de Mis números (dic 2026, diseño de ChatGPT).
 *
 * Todo lo de esta carpeta es vista: los cálculos siguen en `domain/` y aquí
 * sólo se pintan. Los dibujos viven en `public/herramientas/`.
 */

export type NombreDeSticker =
  | 'arrancar'
  | 'mes'
  | 'clientes'
  | 'resumen'
  | 'letrero'
  | 'monedas'
  | 'reloj'
  | 'dias'
  | 'ticket'
  | 'calculadora'
  | 'foco'
  | 'chef';

export function Sticker({ n, size = 40, className }: { n: string; size?: number; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={`/herramientas/${n}.webp`} alt="" aria-hidden width={size} height={size} className={className} style={{ width: size, height: size, objectFit: 'contain', flex: 'none' }} />
  );
}

/** «← Mis números»: el regreso de texto de las pantallas de adentro. */
export function Volver({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" className="hz-volver" onClick={onClick}>
      <ArrowLeft size={19} strokeWidth={2.4} aria-hidden />
      {label}
    </button>
  );
}

/** Título de una pantalla de adentro: sticker en su cuadro, título, adorno y bajada. */
export function Cabecera({
  sticker,
  titulo,
  bajada,
  adorno,
}: {
  sticker: string;
  titulo: string;
  bajada: string;
  adorno?: string;
}) {
  return (
    <header className="hz-cab">
      <div className="hz-cab-fila">
        <span className="hz-cuadro">
          <Sticker n={sticker} size={40} />
        </span>
        <h1>{titulo}</h1>
        {adorno ? (
          <span className="hz-adorno" aria-hidden>
            <Sticker n={adorno} size={70} />
            <span className="hz-destello" />
          </span>
        ) : null}
      </div>
      <p>{bajada}</p>
    </header>
  );
}

/** Una fila de la entrada: sticker, título, bajada y flecha. */
export function FilaHerramienta({
  sticker,
  titulo,
  bajada,
  onClick,
}: {
  sticker: string;
  titulo: string;
  bajada: string;
  onClick: () => void;
}) {
  return (
    <button type="button" className="hz-fila" onClick={onClick}>
      <span className="hz-cuadro hz-cuadro-grande">
        <Sticker n={sticker} size={50} />
      </span>
      <span className="hz-fila-txt">
        <b>{titulo}</b>
        <small>{bajada}</small>
      </span>
      <ChevronRight size={20} strokeWidth={2.8} aria-hidden style={{ flex: 'none' }} />
    </button>
  );
}

/** «Empieza así»: los tres pasos de la primera vez, con su palomita cuando ya se hicieron. */
export function EmpiezaAsi({ pasos }: { pasos: Array<{ texto: string; hecho: boolean }> }) {
  return (
    <section className="hz-empieza">
      <Sticker n="letrero" size={52} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <h2>Empieza así:</h2>
        <ol>
          {pasos.map((p, i) => (
            <li key={p.texto} data-hecho={p.hecho || undefined}>
              <span className="hz-num">{p.hecho ? <Check size={11} strokeWidth={3.4} /> : i + 1}</span>
              {p.texto}
            </li>
          ))}
        </ol>
      </div>
      <span className="hz-destello hz-destello-esquina" aria-hidden />
    </section>
  );
}

/** Los pasos de una calculadora: «Tus metas → Tus datos → Resultado». */
export function Pasos({
  pasos,
}: {
  pasos: Array<{ label: string; estado: 'hecho' | 'activo' | 'pendiente'; onClick?: () => void }>;
}) {
  return (
    <ol className="hz-pasos">
      {pasos.map((p, i) => (
        <li key={p.label} data-estado={p.estado}>
          {i ? <span className="hz-pasos-flecha" aria-hidden>→</span> : null}
          <button type="button" onClick={p.onClick} disabled={!p.onClick}>
            <span className="hz-num">{p.estado === 'hecho' ? <Check size={11} strokeWidth={3.4} /> : i + 1}</span>
            {p.label}
          </button>
        </li>
      ))}
    </ol>
  );
}

/** Un dato que se llena: sticker, pregunta, campo y la pista o el ejemplo debajo. */
export function CampoGuiado({
  sticker,
  label,
  pista,
  value,
  onChange,
  prefijo,
  sufijo,
}: {
  sticker: string;
  label: string;
  pista: string;
  value: number;
  onChange: (v: number) => void;
  prefijo?: string;
  sufijo?: string;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <label className="hz-campo">
      <span className="hz-campo-ico">
        <Sticker n={sticker} size={30} />
      </span>
      <span className="hz-campo-cuerpo">
        <b>{label}</b>
        <span className="hz-input">
          {prefijo ? <i>{prefijo}</i> : null}
          <input
            inputMode="decimal"
            value={draft ?? (value || value === 0 ? String(value) : '')}
            onChange={(e) => {
              setDraft(e.target.value);
              onChange(parseNumber(e.target.value));
            }}
            onBlur={() => setDraft(null)}
          />
          {sufijo ? <i>{sufijo}</i> : null}
        </span>
        <small>{pista}</small>
      </span>
    </label>
  );
}

/** Un sí/no con sticker, como «Cierro un día a la semana». */
export function InterruptorGuiado({
  sticker,
  label,
  pista,
  checked,
  onChange,
}: {
  sticker: string;
  label: string;
  pista: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="hz-campo hz-campo-switch">
      <span className="hz-campo-ico">
        <Sticker n={sticker} size={30} />
      </span>
      <span className="hz-campo-cuerpo">
        <b>{label}</b>
        <small>{pista}</small>
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        className="hz-switch"
        onClick={() => onChange(!checked)}
      >
        <span />
      </button>
    </div>
  );
}

/** Caja blanca de la lista de campos. */
export function Tarjeta({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`hz-tarjeta ${className}`}>{children}</section>;
}

/** Los datos de una calculadora: uno debajo de otro, separados por una línea, sin caja. */
export function ListaDeCampos({ children }: { children: ReactNode }) {
  return <section className="hz-lista-campos">{children}</section>;
}

/**
 * El dibujo de un platillo, adivinado por su nombre; si no, por su sección.
 * Es sólo decoración: si no reconoce nada, va el plato con cubiertos.
 */
const POR_NOMBRE: Array<[RegExp, string]> = [
  [/taco|quesadilla|gringa|burrito|flauta|tostada/i, 'taco'],
  [/hamburgues|burger|hot ?dog|bocadillo/i, 'hamburguesa'],
  [/alita|boneless|pollo|nugget/i, 'alitas'],
  [/caf[eé]|latte|capuch|cappu|americano|espresso|t[eé]\b|chocolate/i, 'cafe'],
  [/pastel|postre|flan|pay\b|brownie|helado|churro|gelatina|galleta|pan dulce|concha/i, 'pastel'],
  [/agua|refresco|jugo|limonada|horchata|jamaica|smoothie|licuado|cerveza|bebida|soda|malteada/i, 'agua'],
  [/torta|sandwich|s[aá]ndwich|baguette|lonche/i, 'torta'],
  [/pizza/i, 'pizza'],
  [/ensalada|bowl|verdura/i, 'ensalada'],
  [/sushi|roll|ramen|poke|onigiri/i, 'sushi'],
  [/salsa|guacamole|molcajete/i, 'salsa'],
];

export function dibujoDePlatillo(nombre: string, seccion?: string): string {
  for (const [re, n] of POR_NOMBRE) if (re.test(nombre)) return `pl-${n}`;
  if (seccion === 'Bebidas') return 'pl-agua';
  if (seccion === 'Postres') return 'pl-pastel';
  if (seccion === 'Entradas') return 'pl-ensalada';
  return 'pl-plato';
}

/**
 * La portada ilustrada de «Lo que necesitas para arrancar» y «Lo que pagas
 * cada mes»: colinas, nube, su dibujo a la derecha y el título en un letrero
 * amarillo. El regreso es el círculo blanco de arriba a la izquierda.
 */
export function Portada({
  titulo,
  dibujo,
  onBack,
}: {
  titulo: string;
  /** 'puesto' usa la escena del puestito; cualquier otro nombre de sticker va sobre las colinas. */
  dibujo: 'puesto' | NombreDeSticker;
  onBack: () => void;
}) {
  return (
    <div className="hz-portada" data-dibujo={dibujo === 'puesto' ? 'puesto' : 'sticker'}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="hz-portada-fondo" src="/herramientas/hero.webp" alt="" aria-hidden />
      {dibujo !== 'puesto' ? (
        <span className="hz-portada-sticker" aria-hidden>
          <Sticker n={dibujo} size={104} />
          <span className="hz-destello" />
        </span>
      ) : null}
      <button type="button" className="hz-portada-volver" onClick={onBack} aria-label="Regresar a Cuentas claras">
        <ArrowLeft size={18} strokeWidth={2.6} aria-hidden />
      </button>
      <h1 className="hz-letrero">{titulo}</h1>
    </div>
  );
}

/** El recuadro de «Tip»: foco y una frase. */
export function Tip({ children }: { children: ReactNode }) {
  return (
    <div className="hz-tip">
      <Sticker n="foco" size={30} />
      <p>
        <b>Tip:</b> {children}
      </p>
    </div>
  );
}

/** Un monto en pesos: con comas mientras no se edita, sin reformatear mientras se escribe. */
export function Pesos({ value, onChange, label }: { value: number; onChange: (v: number) => void; label: string }) {
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <span className="hz-input">
      <i>$</i>
      <input
        inputMode="decimal"
        aria-label={label}
        placeholder="0"
        value={draft ?? (value ? value.toLocaleString('es-MX') : '')}
        onFocus={() => setDraft(value ? String(value) : '')}
        onChange={(e) => {
          setDraft(e.target.value);
          onChange(parseNumber(e.target.value));
        }}
        onBlur={() => setDraft(null)}
      />
    </span>
  );
}
