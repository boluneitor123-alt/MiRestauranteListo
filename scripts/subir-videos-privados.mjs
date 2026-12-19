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
  const { put, list } = await import('@vercel/blob');
  const archivos = (await readdir(CARPETA)).filter((f) => TIPOS[path.extname(f)]);

  /*
    Una sola consulta para saber qué ya está arriba. Antes se preguntaba
    archivo por archivo (head) en cada build: ~300 operaciones por despliegue
    agotaron el límite del plan Hobby y Vercel suspendió el almacén.
  */
  const arriba = new Map();
  try {
    let cursor;
    do {
      const r = await list({ prefix: 'lecciones/', cursor, limit: 1000 });
      for (const b of r.blobs) arriba.set(b.pathname, b.size);
      cursor = r.hasMore ? r.cursor : undefined;
    } while (cursor);
  } catch (e) {
    console.warn('[videos privados] no se pudo listar el almacén; no se sube nada:', e instanceof Error ? e.message : e);
    return;
  }

  let subidos = 0;
  let iguales = 0;
  for (const f of archivos) {
    const ruta = `lecciones/${f}`;
    const local = path.join(CARPETA, f);
    const { size } = await stat(local);
    if (arriba.get(ruta) === size) {
      iguales++;
      continue;
    }
    try {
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
