import { issueSignedToken, presignUrl } from '@vercel/blob';
import { VIDEOS_PRIVADOS, type VideoDeLeccion } from '@/content/videos';

/** Cuánto dura el enlace: alcanza para ver la lección completa, con pausas. */
const VIGENCIA_MS = 6 * 60 * 60 * 1000;

async function firmar(pathname: string, hasta: number): Promise<string> {
  const token = await issueSignedToken({ pathname, operations: ['get'], validUntil: hasta });
  const { presignedUrl } = await presignUrl(token, { operation: 'get', pathname, access: 'private', validUntil: hasta });
  return presignedUrl;
}

/**
 * El video de pago de una lección, con enlaces firmados que caducan.
 *
 * Solo se llama después de que `leerLeccion` confirmó que el nivel abre la
 * lección. Si el almacén no contesta, la lección se entrega sin video en vez
 * de fallar: el texto sigue sirviendo.
 */
export async function videoPrivado(titulo: string, ahora = Date.now()): Promise<VideoDeLeccion | null> {
  const v = VIDEOS_PRIVADOS[titulo];
  if (!v) return null;
  try {
    const hasta = ahora + VIGENCIA_MS;
    const [src, poster] = await Promise.all([firmar(v.privado, hasta), firmar(v.portadaPrivada, hasta)]);
    return { src, poster };
  } catch (e) {
    console.error('[videos privados] no se pudo firmar', titulo, e instanceof Error ? e.message : e);
    return null;
  }
}
