/**
 * Videos con voz de las lecciones, por título de tarea (la misma llave que LESSONS).
 *
 * Solo lo lee el servidor (`src/server/contenido/lecciones.ts`), que lo entrega
 * junto con la lección cuando el nivel la abre. Se agregan conforme se producen.
 */
export interface VideoDeLeccion {
  /** Ruta pública del MP4 (vertical, para celular). */
  src: string;
  /** Imagen de portada mientras carga. */
  poster: string;
}

export const VIDEOS: Record<string, VideoDeLeccion> = {
  'Define el tipo de negocio': {
    src: '/video/lecciones/01-define-el-tipo-de-negocio.mp4',
    poster: '/video/lecciones/01-define-el-tipo-de-negocio.jpg',
  },
};
