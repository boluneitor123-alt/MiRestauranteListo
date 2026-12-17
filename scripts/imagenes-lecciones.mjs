// Regenera src/content/imagenesLecciones.ts con los dibujos que hay en public/lecciones.
import { readdirSync, writeFileSync } from 'node:fs';
const claves = readdirSync('public/lecciones')
  .filter((f) => f.endsWith('.webp'))
  .map((f) => f.replace(/\.webp$/, ''))
  .sort();
writeFileSync(
  'src/content/imagenesLecciones.ts',
  `/**
 * Lecciones que ya tienen su dibujo en \`public/lecciones/<clave>.webp\`.
 * Lo genera \`scripts/imagenes-lecciones.mjs\` leyendo la carpeta: no lo edites a mano.
 */
export const IMAGENES_LECCIONES: ReadonlySet<string> = new Set(${JSON.stringify(claves, null, 2)});
`,
);
console.log(`${claves.length} dibujos de lección`);
