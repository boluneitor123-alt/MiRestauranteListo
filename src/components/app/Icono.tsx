import type { CSSProperties } from 'react';

/**
 * Un icono de las hojas de la variante 3 (`public/ruta/ui-*.webp`), pintado
 * con máscara para que tome el color del texto, como un icono de trazo.
 */
export function Icono({ n, size = 22, style }: { n: string; size?: number; style?: CSSProperties }) {
  return (
    <span
      aria-hidden
      className="v3-ico"
      style={{ width: size, height: size, ['--src' as string]: `url(/ruta/ui-${n}.webp)`, ...style }}
    />
  );
}
