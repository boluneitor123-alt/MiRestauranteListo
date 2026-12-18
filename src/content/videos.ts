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

/**
 * Video de una lección de pago. No vive en `public/`: está en el almacén
 * privado de Vercel Blob (`curso-videos`), y el servidor entrega un enlace
 * firmado que caduca, solo a quien el nivel le abre la lección.
 *
 * Los archivos salen de `contenido-privado/videos/` y los sube
 * `scripts/subir-videos-privados.mjs` durante el build.
 */
export interface VideoPrivado {
  /** Ruta dentro del almacén, p. ej. `lecciones/permisos-01-….mp4`. */
  privado: string;
  /** Ruta de la portada dentro del almacén. */
  portadaPrivada: string;
}

/** Los videos de pago, por título de tarea. */
export const VIDEOS_PRIVADOS: Record<string, VideoPrivado> = {
  'Aviso de funcionamiento': {
    privado: 'lecciones/permisos-01-aviso-de-funcionamiento.mp4',
    portadaPrivada: 'lecciones/permisos-01-aviso-de-funcionamiento.jpg',
  },
  'Licencia municipal': {
    privado: 'lecciones/permisos-02-licencia-municipal.mp4',
    portadaPrivada: 'lecciones/permisos-02-licencia-municipal.jpg',
  },
  'Protección civil': {
    privado: 'lecciones/permisos-03-proteccion-civil.mp4',
    portadaPrivada: 'lecciones/permisos-03-proteccion-civil.jpg',
  },
  'Alta en el SAT': {
    privado: 'lecciones/permisos-04-alta-en-el-sat.mp4',
    portadaPrivada: 'lecciones/permisos-04-alta-en-el-sat.jpg',
  },
  'Elige tus 10 platillos estrella': {
    privado: 'lecciones/menu-01-elige-tus-10-platillos-estrella.mp4',
    portadaPrivada: 'lecciones/menu-01-elige-tus-10-platillos-estrella.jpg',
  },
  'Define porciones estándar': {
    privado: 'lecciones/menu-02-define-porciones-estandar.mp4',
    portadaPrivada: 'lecciones/menu-02-define-porciones-estandar.jpg',
  },
  'Diseña la carta': {
    privado: 'lecciones/menu-03-disena-la-carta.mp4',
    portadaPrivada: 'lecciones/menu-03-disena-la-carta.jpg',
  },
  'Costea 10 platillos': {
    privado: 'lecciones/costeo-01-costea-10-platillos.mp4',
    portadaPrivada: 'lecciones/costeo-01-costea-10-platillos.jpg',
  },
  'Define tu food cost objetivo': {
    privado: 'lecciones/costeo-02-define-tu-food-cost-objetivo.mp4',
    portadaPrivada: 'lecciones/costeo-02-define-tu-food-cost-objetivo.jpg',
  },
  'Fija precios y tu ticket promedio': {
    privado: 'lecciones/costeo-03-fija-precios-y-tu-ticket-promedio.mp4',
    portadaPrivada: 'lecciones/costeo-03-fija-precios-y-tu-ticket-promedio.jpg',
  },
  'Revisa márgenes cada mes': {
    privado: 'lecciones/costeo-04-revisa-margenes-cada-mes.mp4',
    portadaPrivada: 'lecciones/costeo-04-revisa-margenes-cada-mes.jpg',
  },
};

export const VIDEOS: Record<string, VideoDeLeccion> = {
  'Define el tipo de negocio': {
    src: '/video/lecciones/01-define-el-tipo-de-negocio.mp4',
    poster: '/video/lecciones/01-define-el-tipo-de-negocio.jpg',
  },
  'Identifica a tu cliente ideal': {
    src: '/video/lecciones/concepto-02-identifica-a-tu-cliente-ideal.mp4',
    poster: '/video/lecciones/concepto-02-identifica-a-tu-cliente-ideal.jpg',
  },
  'Crea tu propuesta de valor': {
    src: '/video/lecciones/concepto-03-crea-tu-propuesta-de-valor.mp4',
    poster: '/video/lecciones/concepto-03-crea-tu-propuesta-de-valor.jpg',
  },
  'Investiga a tu competencia': {
    src: '/video/lecciones/concepto-04-investiga-a-tu-competencia.mp4',
    poster: '/video/lecciones/concepto-04-investiga-a-tu-competencia.jpg',
  },
  'Valida tu concepto': {
    src: '/video/lecciones/concepto-05-valida-tu-concepto.mp4',
    poster: '/video/lecciones/concepto-05-valida-tu-concepto.jpg',
  },
  'Ponle nombre a tu negocio': {
    src: '/video/lecciones/concepto-06-ponle-nombre-a-tu-negocio.mp4',
    poster: '/video/lecciones/concepto-06-ponle-nombre-a-tu-negocio.jpg',
  },
  'Cuánto necesitas para abrir': {
    src: '/video/lecciones/numeros-01-cuanto-necesitas-para-abrir.mp4',
    poster: '/video/lecciones/numeros-01-cuanto-necesitas-para-abrir.jpg',
  },
  'De dónde sale el dinero': {
    src: '/video/lecciones/numeros-02-de-donde-sale-el-dinero.mp4',
    poster: '/video/lecciones/numeros-02-de-donde-sale-el-dinero.jpg',
  },
  'Separa tu dinero del negocio': {
    src: '/video/lecciones/numeros-03-separa-tu-dinero-del-negocio.mp4',
    poster: '/video/lecciones/numeros-03-separa-tu-dinero-del-negocio.jpg',
  },
  'Tus gastos fijos del mes': {
    src: '/video/lecciones/numeros-04-tus-gastos-fijos-del-mes.mp4',
    poster: '/video/lecciones/numeros-04-tus-gastos-fijos-del-mes.jpg',
  },
  'Cuánto tienes que vender al día': {
    src: '/video/lecciones/numeros-05-cuanto-tienes-que-vender-al-dia.mp4',
    poster: '/video/lecciones/numeros-05-cuanto-tienes-que-vender-al-dia.jpg',
  },
  'Define tu zona objetivo': {
    src: '/video/lecciones/local-01-define-tu-zona-objetivo.mp4',
    poster: '/video/lecciones/local-01-define-tu-zona-objetivo.jpg',
  },
  'Calcula los metros que necesitas': {
    src: '/video/lecciones/local-02-calcula-los-metros-que-necesitas.mp4',
    poster: '/video/lecciones/local-02-calcula-los-metros-que-necesitas.jpg',
  },
  'Revisa uso de suelo': {
    src: '/video/lecciones/local-03-revisa-uso-de-suelo.mp4',
    poster: '/video/lecciones/local-03-revisa-uso-de-suelo.jpg',
  },
  'Visita al menos 5 locales': {
    src: '/video/lecciones/local-04-visita-al-menos-5-locales.mp4',
    poster: '/video/lecciones/local-04-visita-al-menos-5-locales.jpg',
  },
  'Negocia renta y depósito': {
    src: '/video/lecciones/local-05-negocia-renta-y-deposito.mp4',
    poster: '/video/lecciones/local-05-negocia-renta-y-deposito.jpg',
  },
  'Revisa el contrato antes de firmar': {
    src: '/video/lecciones/local-06-revisa-el-contrato-antes-de-firmar.mp4',
    poster: '/video/lecciones/local-06-revisa-el-contrato-antes-de-firmar.jpg',
  },
};
