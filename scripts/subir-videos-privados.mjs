/**
 * Sube al almacén privado de Vercel Blob (`curso-videos`) los videos de pago
 * de `contenido-privado/videos/`. Corre en cada build, antes de `next build`.
 *
 * - Se autentica con el OIDC de Vercel (BLOB_STORE_ID + VERCEL_OIDC_TOKEN, que
 *   Vercel pone solo en el build porque el almacén está conectado al proyecto).
 *   Nadie maneja llaves.
 * - Lo que ya está arriba con el mismo tamaño no se vuelve a subir.
 * - Si algo falla, avisa y deja seguir el build: la app ya entrega la lección
 *   sin video cuando no puede firmar el enlace.
 */
import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';

const CARPETA = path.join(process.cwd(), 'contenido-privado', 'videos');
const TIPOS = { '.mp4': 'video/mp4', '.jpg': 'image/jpeg' };

async function main() {
  if (!process.env.BLOB_STORE_ID) {
    console.log('[videos privados] sin BLOB_STORE_ID: no se sube nada (build local).');
    return;
  }
  const { put, head } = await import('@vercel/blob');
  const archivos = (await readdir(CARPETA)).filter((f) => TIPOS[path.extname(f)]);
  let subidos = 0;
  let iguales = 0;
  for (const f of archivos) {
    const ruta = `lecciones/${f}`;
    const local = path.join(CARPETA, f);
    const { size } = await stat(local);
    try {
      const arriba = await head(ruta).catch(() => null);
      if (arriba && arriba.size === size) {
        iguales++;
        continue;
      }
      await put(ruta, await readFile(local), {
        access: 'private',
        addRandomSuffix: false,
        allowOverwrite: true,
        contentType: TIPOS[path.extname(f)],
        multipart: size > 8 * 1024 * 1024,
      });
      subidos++;
    } catch (e) {
      console.warn(`[videos privados] no se pudo subir ${f}:`, e instanceof Error ? e.message : e);
    }
  }
  console.log(`[videos privados] ${subidos} subidos, ${iguales} ya estaban, ${archivos.length} en total.`);
}

main().catch((e) => console.warn('[videos privados] falló sin detener el build:', e instanceof Error ? e.message : e));
