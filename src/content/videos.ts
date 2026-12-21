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
  'Lista tu equipo mínimo': {
    privado: 'lecciones/equipamiento-01-lista-tu-equipo-minimo.mp4',
    portadaPrivada: 'lecciones/equipamiento-01-lista-tu-equipo-minimo.jpg',
  },
  'Cotiza la cocina básica': {
    privado: 'lecciones/equipamiento-02-cotiza-la-cocina-basica.mp4',
    portadaPrivada: 'lecciones/equipamiento-02-cotiza-la-cocina-basica.jpg',
  },
  'Cotiza refrigeración': {
    privado: 'lecciones/equipamiento-03-cotiza-refrigeracion.mp4',
    portadaPrivada: 'lecciones/equipamiento-03-cotiza-refrigeracion.jpg',
  },
  'Define tu espacio de servicio': {
    privado: 'lecciones/equipamiento-04-define-tu-espacio-de-servicio.mp4',
    portadaPrivada: 'lecciones/equipamiento-04-define-tu-espacio-de-servicio.jpg',
  },
  'Define puestos iniciales': {
    privado: 'lecciones/personal-01-define-puestos-iniciales.mp4',
    portadaPrivada: 'lecciones/personal-01-define-puestos-iniciales.jpg',
  },
  'Calcula tu nómina mensual': {
    privado: 'lecciones/personal-02-calcula-tu-nomina-mensual.mp4',
    portadaPrivada: 'lecciones/personal-02-calcula-tu-nomina-mensual.jpg',
  },
  'Define turnos': {
    privado: 'lecciones/personal-03-define-turnos.mp4',
    portadaPrivada: 'lecciones/personal-03-define-turnos.jpg',
  },
  'Lista tus insumos clave': {
    privado: 'lecciones/proveedores-01-lista-tus-insumos-clave.mp4',
    portadaPrivada: 'lecciones/proveedores-01-lista-tus-insumos-clave.jpg',
  },
  'Cotiza 3 proveedores por insumo': {
    privado: 'lecciones/proveedores-02-cotiza-3-proveedores-por-insumo.mp4',
    portadaPrivada: 'lecciones/proveedores-02-cotiza-3-proveedores-por-insumo.jpg',
  },
  'Negocia crédito o descuento': {
    privado: 'lecciones/proveedores-03-negocia-credito-o-descuento.mp4',
    portadaPrivada: 'lecciones/proveedores-03-negocia-credito-o-descuento.jpg',
  },
  'Define días de entrega': {
    privado: 'lecciones/proveedores-04-define-dias-de-entrega.mp4',
    portadaPrivada: 'lecciones/proveedores-04-define-dias-de-entrega.jpg',
  },
  'Manejo higiénico de alimentos': {
    privado: 'lecciones/cocina-01-manejo-higienico-de-alimentos.mp4',
    portadaPrivada: 'lecciones/cocina-01-manejo-higienico-de-alimentos.jpg',
  },
  'Temperaturas que no se negocian': {
    privado: 'lecciones/cocina-02-temperaturas-que-no-se-negocian.mp4',
    portadaPrivada: 'lecciones/cocina-02-temperaturas-que-no-se-negocian.jpg',
  },
  'Limpieza diaria y control de plagas': {
    privado: 'lecciones/cocina-03-limpieza-diaria-y-control-de-plagas.mp4',
    portadaPrivada: 'lecciones/cocina-03-limpieza-diaria-y-control-de-plagas.jpg',
  },
  'Etiqueta y rota tu inventario': {
    privado: 'lecciones/cocina-04-etiqueta-y-rota-tu-inventario.mp4',
    portadaPrivada: 'lecciones/cocina-04-etiqueta-y-rota-tu-inventario.jpg',
  },
  'Cómo vas a cobrar': {
    privado: 'lecciones/operacion-01-como-vas-a-cobrar.mp4',
    portadaPrivada: 'lecciones/operacion-01-como-vas-a-cobrar.jpg',
  },
  'Haz tu corte de caja': {
    privado: 'lecciones/operacion-02-haz-tu-corte-de-caja.mp4',
    portadaPrivada: 'lecciones/operacion-02-haz-tu-corte-de-caja.jpg',
  },
  'Inventario semanal y merma': {
    privado: 'lecciones/operacion-03-inventario-semanal-y-merma.mp4',
    portadaPrivada: 'lecciones/operacion-03-inventario-semanal-y-merma.jpg',
  },
  'Atiende una queja sin perder al cliente': {
    privado: 'lecciones/operacion-04-atiende-una-queja-sin-perder-al-cliente.mp4',
    portadaPrivada: 'lecciones/operacion-04-atiende-una-queja-sin-perder-al-cliente.jpg',
  },
  'Define tu promoción de apertura': {
    privado: 'lecciones/marketing-01-define-tu-promocion-de-apertura.mp4',
    portadaPrivada: 'lecciones/marketing-01-define-tu-promocion-de-apertura.jpg',
  },
  'Consigue 3 aliados locales': {
    privado: 'lecciones/marketing-02-consigue-3-aliados-locales.mp4',
    portadaPrivada: 'lecciones/marketing-02-consigue-3-aliados-locales.jpg',
  },
  'Haz que tu cliente regrese': {
    privado: 'lecciones/marketing-03-haz-que-tu-cliente-regrese.mp4',
    portadaPrivada: 'lecciones/marketing-03-haz-que-tu-cliente-regrese.jpg',
  },
  'Prueba de cocina': {
    privado: 'lecciones/apertura-01-prueba-de-cocina.mp4',
    portadaPrivada: 'lecciones/apertura-01-prueba-de-cocina.jpg',
  },
  'Simulacro de servicio': {
    privado: 'lecciones/apertura-02-simulacro-de-servicio.mp4',
    portadaPrivada: 'lecciones/apertura-02-simulacro-de-servicio.jpg',
  },
  'Define tu fecha de apertura': {
    privado: 'lecciones/apertura-03-define-tu-fecha-de-apertura.mp4',
    portadaPrivada: 'lecciones/apertura-03-define-tu-fecha-de-apertura.jpg',
  },
  'Checklist del día 1': {
    privado: 'lecciones/apertura-04-checklist-del-dia-1.mp4',
    portadaPrivada: 'lecciones/apertura-04-checklist-del-dia-1.jpg',
  },
  'Anota tus ventas cada día': {
    privado: 'lecciones/primeros30-01-anota-tus-ventas-cada-dia.mp4',
    portadaPrivada: 'lecciones/primeros30-01-anota-tus-ventas-cada-dia.jpg',
  },
  'Revisa tu semana': {
    privado: 'lecciones/primeros30-02-revisa-tu-semana.mp4',
    portadaPrivada: 'lecciones/primeros30-02-revisa-tu-semana.jpg',
  },
  'Ajusta menú y horario con datos': {
    privado: 'lecciones/primeros30-03-ajusta-menu-y-horario-con-datos.mp4',
    portadaPrivada: 'lecciones/primeros30-03-ajusta-menu-y-horario-con-datos.jpg',
  },
  'Qué hacer si no vende': {
    privado: 'lecciones/primeros30-04-que-hacer-si-no-vende.mp4',
    portadaPrivada: 'lecciones/primeros30-04-que-hacer-si-no-vende.jpg',
  },
  'Prepara tu página de Facebook e Instagram': {
    privado: 'lecciones/ventas-01-prepara-tu-pagina-de-facebook-e-instagram.mp4',
    portadaPrivada: 'lecciones/ventas-01-prepara-tu-pagina-de-facebook-e-instagram.jpg',
  },
  'Toma las 9 fotos que sí venden': {
    privado: 'lecciones/ventas-02-toma-las-9-fotos-que-si-venden.mp4',
    portadaPrivada: 'lecciones/ventas-02-toma-las-9-fotos-que-si-venden.jpg',
  },
  'Instala el Administrador de anuncios': {
    privado: 'lecciones/ventas-03-instala-el-administrador-de-anuncios.mp4',
    portadaPrivada: 'lecciones/ventas-03-instala-el-administrador-de-anuncios.jpg',
  },
  'Tu primer anuncio: 3 km a la redonda': {
    privado: 'lecciones/ventas-04-tu-primer-anuncio-3-km-a-la-redonda.mp4',
    portadaPrivada: 'lecciones/ventas-04-tu-primer-anuncio-3-km-a-la-redonda.jpg',
  },
  'Define cuánto invertir al día': {
    privado: 'lecciones/ventas-05-define-cuanto-invertir-al-dia.mp4',
    portadaPrivada: 'lecciones/ventas-05-define-cuanto-invertir-al-dia.jpg',
  },
  'Escribe el texto que hace que vengan': {
    privado: 'lecciones/ventas-06-escribe-el-texto-que-hace-que-vengan.mp4',
    portadaPrivada: 'lecciones/ventas-06-escribe-el-texto-que-hace-que-vengan.jpg',
  },
  'Lee tus resultados sin volverte loco': {
    privado: 'lecciones/ventas-07-lee-tus-resultados-sin-volverte-loco.mp4',
    portadaPrivada: 'lecciones/ventas-07-lee-tus-resultados-sin-volverte-loco.jpg',
  },
  'Contesta y convierte en WhatsApp': {
    privado: 'lecciones/ventas-08-contesta-y-convierte-en-whatsapp.mp4',
    portadaPrivada: 'lecciones/ventas-08-contesta-y-convierte-en-whatsapp.jpg',
  },
  'Repite lo que funcionó': {
    privado: 'lecciones/ventas-09-repite-lo-que-funciono.mp4',
    portadaPrivada: 'lecciones/ventas-09-repite-lo-que-funciono.jpg',
  },
  'Por qué un anuncio le gana a la lona': {
    privado: 'lecciones/metaads-01-por-que-un-anuncio-le-gana-a-la-lona.mp4',
    portadaPrivada: 'lecciones/metaads-01-por-que-un-anuncio-le-gana-a-la-lona.jpg',
  },
  'Cómo decide Meta a quién enseñar tu anuncio': {
    privado: 'lecciones/metaads-02-como-decide-meta-a-quien-ensenar-tu-anuncio.mp4',
    portadaPrivada: 'lecciones/metaads-02-como-decide-meta-a-quien-ensenar-tu-anuncio.jpg',
  },
  'Prepara tu portafolio comercial': {
    privado: 'lecciones/metaads-03-prepara-tu-portafolio-comercial.mp4',
    portadaPrivada: 'lecciones/metaads-03-prepara-tu-portafolio-comercial.jpg',
  },
  'Abre tu cuenta publicitaria bien desde el principio': {
    privado: 'lecciones/metaads-04-abre-tu-cuenta-publicitaria-bien-desde-el-principio.mp4',
    portadaPrivada: 'lecciones/metaads-04-abre-tu-cuenta-publicitaria-bien-desde-el-principio.jpg',
  },
  'Decide qué vas a medir': {
    privado: 'lecciones/metaads-05-decide-que-vas-a-medir.mp4',
    portadaPrivada: 'lecciones/metaads-05-decide-que-vas-a-medir.jpg',
  },
  'Los 3 niveles de un anuncio': {
    privado: 'lecciones/metaads-06-los-3-niveles-de-un-anuncio.mp4',
    portadaPrivada: 'lecciones/metaads-06-los-3-niveles-de-un-anuncio.jpg',
  },
  'Elige el objetivo correcto': {
    privado: 'lecciones/metaads-07-elige-el-objetivo-correcto.mp4',
    portadaPrivada: 'lecciones/metaads-07-elige-el-objetivo-correcto.jpg',
  },
  'Cuánto gastar y cómo se reparte': {
    privado: 'lecciones/metaads-08-cuanto-gastar-y-como-se-reparte.mp4',
    portadaPrivada: 'lecciones/metaads-08-cuanto-gastar-y-como-se-reparte.jpg',
  },
  'Prográmalo para cuando la gente tiene hambre': {
    privado: 'lecciones/metaads-09-programalo-para-cuando-la-gente-tiene-hambre.mp4',
    portadaPrivada: 'lecciones/metaads-09-programalo-para-cuando-la-gente-tiene-hambre.jpg',
  },
  'Tu zona: tu dirección y un radio': {
    privado: 'lecciones/metaads-10-tu-zona-tu-direccion-y-un-radio.mp4',
    portadaPrivada: 'lecciones/metaads-10-tu-zona-tu-direccion-y-un-radio.jpg',
  },
  'Edad, sexo e idioma: límite o sugerencia': {
    privado: 'lecciones/metaads-11-edad-sexo-e-idioma-limite-o-sugerencia.mp4',
    portadaPrivada: 'lecciones/metaads-11-edad-sexo-e-idioma-limite-o-sugerencia.jpg',
  },
  'Público Advantage+ o público original': {
    privado: 'lecciones/metaads-12-publico-advantage-o-publico-original.mp4',
    portadaPrivada: 'lecciones/metaads-12-publico-advantage-o-publico-original.jpg',
  },
  'Segmentación detallada: intereses que sí sirven': {
    privado: 'lecciones/metaads-13-segmentacion-detallada-intereses-que-si-sirven.mp4',
    portadaPrivada: 'lecciones/metaads-13-segmentacion-detallada-intereses-que-si-sirven.jpg',
  },
  'Públicos personalizados: tu gente': {
    privado: 'lecciones/metaads-14-publicos-personalizados-tu-gente.mp4',
    portadaPrivada: 'lecciones/metaads-14-publicos-personalizados-tu-gente.jpg',
  },
  'Públicos similares': {
    privado: 'lecciones/metaads-15-publicos-similares.mp4',
    portadaPrivada: 'lecciones/metaads-15-publicos-similares.jpg',
  },
  'Dónde aparece tu anuncio': {
    privado: 'lecciones/metaads-16-donde-aparece-tu-anuncio.mp4',
    portadaPrivada: 'lecciones/metaads-16-donde-aparece-tu-anuncio.jpg',
  },
  'Formatos y medidas': {
    privado: 'lecciones/metaads-17-formatos-y-medidas.mp4',
    portadaPrivada: 'lecciones/metaads-17-formatos-y-medidas.jpg',
  },
  'Texto principal, título y botón': {
    privado: 'lecciones/metaads-18-texto-principal-titulo-y-boton.mp4',
    portadaPrivada: 'lecciones/metaads-18-texto-principal-titulo-y-boton.jpg',
  },
  'Graba un video de 15 segundos con tu celular': {
    privado: 'lecciones/metaads-19-graba-un-video-de-15-segundos-con-tu-celular.mp4',
    portadaPrivada: 'lecciones/metaads-19-graba-un-video-de-15-segundos-con-tu-celular.jpg',
  },
  'A dónde llega el mensaje': {
    privado: 'lecciones/metaads-20-a-donde-llega-el-mensaje.mp4',
    portadaPrivada: 'lecciones/metaads-20-a-donde-llega-el-mensaje.jpg',
  },
  'Revisa antes de publicar y qué hacer si te lo rechazan': {
    privado: 'lecciones/metaads-21-revisa-antes-de-publicar-y-que-hacer-si-te-lo-rechazan.mp4',
    portadaPrivada: 'lecciones/metaads-21-revisa-antes-de-publicar-y-que-hacer-si-te-lo-rechazan.jpg',
  },
  'Lee tus resultados': {
    privado: 'lecciones/metaads-22-lee-tus-resultados.mp4',
    portadaPrivada: 'lecciones/metaads-22-lee-tus-resultados.jpg',
  },
  'La fase de aprendizaje': {
    privado: 'lecciones/metaads-23-la-fase-de-aprendizaje.mp4',
    portadaPrivada: 'lecciones/metaads-23-la-fase-de-aprendizaje.jpg',
  },
  'Prueba A/B: compara dos versiones': {
    privado: 'lecciones/metaads-24-prueba-a-b-compara-dos-versiones.mp4',
    portadaPrivada: 'lecciones/metaads-24-prueba-a-b-compara-dos-versiones.jpg',
  },
  'Escala sin romper lo que funciona': {
    privado: 'lecciones/metaads-25-escala-sin-romper-lo-que-funciona.mp4',
    portadaPrivada: 'lecciones/metaads-25-escala-sin-romper-lo-que-funciona.jpg',
  },
  'Vuelve a buscar a quien ya te escribió': {
    privado: 'lecciones/metaads-26-vuelve-a-buscar-a-quien-ya-te-escribio.mp4',
    portadaPrivada: 'lecciones/metaads-26-vuelve-a-buscar-a-quien-ya-te-escribio.jpg',
  },
  'Tu reporte del mes: cuánto te costó cada cliente': {
    privado: 'lecciones/metaads-27-tu-reporte-del-mes-cuanto-te-costo-cada-cliente.mp4',
    portadaPrivada: 'lecciones/metaads-27-tu-reporte-del-mes-cuanto-te-costo-cada-cliente.jpg',
  },
  'Define el puesto antes de buscar': {
    privado: 'lecciones/contratar-01-define-el-puesto-antes-de-buscar.mp4',
    portadaPrivada: 'lecciones/contratar-01-define-el-puesto-antes-de-buscar.jpg',
  },
  'Pon tus tres filtros obligatorios': {
    privado: 'lecciones/contratar-02-pon-tus-tres-filtros-obligatorios.mp4',
    portadaPrivada: 'lecciones/contratar-02-pon-tus-tres-filtros-obligatorios.jpg',
  },
  'Publica en los grupos de bolsa de trabajo': {
    privado: 'lecciones/contratar-03-publica-en-los-grupos-de-bolsa-de-trabajo.mp4',
    portadaPrivada: 'lecciones/contratar-03-publica-en-los-grupos-de-bolsa-de-trabajo.jpg',
  },
  'Pide la solicitud de empleo de papelería': {
    privado: 'lecciones/contratar-04-pide-la-solicitud-de-empleo-de-papeleria.mp4',
    portadaPrivada: 'lecciones/contratar-04-pide-la-solicitud-de-empleo-de-papeleria.jpg',
  },
  'Verifica que viva a 5 km': {
    privado: 'lecciones/contratar-05-verifica-que-viva-a-5-km.mp4',
    portadaPrivada: 'lecciones/contratar-05-verifica-que-viva-a-5-km.jpg',
  },
  'Confirma sus 6 meses de cocina': {
    privado: 'lecciones/contratar-06-confirma-sus-6-meses-de-cocina.mp4',
    portadaPrivada: 'lecciones/contratar-06-confirma-sus-6-meses-de-cocina.jpg',
  },
  'Haz la entrevista corta': {
    privado: 'lecciones/contratar-07-haz-la-entrevista-corta.mp4',
    portadaPrivada: 'lecciones/contratar-07-haz-la-entrevista-corta.jpg',
  },
  'Ponle prueba en cocina de una hora': {
    privado: 'lecciones/contratar-08-ponle-prueba-en-cocina-de-una-hora.mp4',
    portadaPrivada: 'lecciones/contratar-08-ponle-prueba-en-cocina-de-una-hora.jpg',
  },
  'Deja claro el sueldo y el horario': {
    privado: 'lecciones/contratar-09-deja-claro-el-sueldo-y-el-horario.mp4',
    portadaPrivada: 'lecciones/contratar-09-deja-claro-el-sueldo-y-el-horario.jpg',
  },
  'Dale de alta como se debe': {
    privado: 'lecciones/contratar-10-dale-de-alta-como-se-debe.mp4',
    portadaPrivada: 'lecciones/contratar-10-dale-de-alta-como-se-debe.jpg',
  },
  'Enséñale su primera semana': {
    privado: 'lecciones/contratar-11-ensenale-su-primera-semana.mp4',
    portadaPrivada: 'lecciones/contratar-11-ensenale-su-primera-semana.jpg',
  },
  'Evalúa a los 30 días': {
    privado: 'lecciones/contratar-12-evalua-a-los-30-dias.mp4',
    portadaPrivada: 'lecciones/contratar-12-evalua-a-los-30-dias.jpg',
  },
  'Reclama tu Perfil de Empresa': {
    privado: 'lecciones/maps-01-reclama-tu-perfil-de-empresa.mp4',
    portadaPrivada: 'lecciones/maps-01-reclama-tu-perfil-de-empresa.jpg',
  },
  'Llena tu perfil al 100%': {
    privado: 'lecciones/maps-02-llena-tu-perfil-al-100.mp4',
    portadaPrivada: 'lecciones/maps-02-llena-tu-perfil-al-100.jpg',
  },
  'Sube las fotos que te posicionan': {
    privado: 'lecciones/maps-03-sube-las-fotos-que-te-posicionan.mp4',
    portadaPrivada: 'lecciones/maps-03-sube-las-fotos-que-te-posicionan.jpg',
  },
  'Escribe tu descripción y tus servicios': {
    privado: 'lecciones/maps-04-escribe-tu-descripcion-y-tus-servicios.mp4',
    portadaPrivada: 'lecciones/maps-04-escribe-tu-descripcion-y-tus-servicios.jpg',
  },
  'Carga tu menú y tus productos': {
    privado: 'lecciones/maps-05-carga-tu-menu-y-tus-productos.mp4',
    portadaPrivada: 'lecciones/maps-05-carga-tu-menu-y-tus-productos.jpg',
  },
  'Aprende a detectar al cliente satisfecho': {
    privado: 'lecciones/maps-06-aprende-a-detectar-al-cliente-satisfecho.mp4',
    portadaPrivada: 'lecciones/maps-06-aprende-a-detectar-al-cliente-satisfecho.jpg',
  },
  'Crea tu QR de reseñas': {
    privado: 'lecciones/maps-07-crea-tu-qr-de-resenas.mp4',
    portadaPrivada: 'lecciones/maps-07-crea-tu-qr-de-resenas.jpg',
  },
  'Coloca el QR donde sí funciona': {
    privado: 'lecciones/maps-08-coloca-el-qr-donde-si-funciona.mp4',
    portadaPrivada: 'lecciones/maps-08-coloca-el-qr-donde-si-funciona.jpg',
  },
  'Enseña a tu equipo la frase exacta': {
    privado: 'lecciones/maps-09-ensena-a-tu-equipo-la-frase-exacta.mp4',
    portadaPrivada: 'lecciones/maps-09-ensena-a-tu-equipo-la-frase-exacta.jpg',
  },
  'Responde todas las reseñas': {
    privado: 'lecciones/maps-10-responde-todas-las-resenas.mp4',
    portadaPrivada: 'lecciones/maps-10-responde-todas-las-resenas.jpg',
  },
  'Publica novedades cada semana': {
    privado: 'lecciones/maps-11-publica-novedades-cada-semana.mp4',
    portadaPrivada: 'lecciones/maps-11-publica-novedades-cada-semana.jpg',
  },
  'Mide y sube de nivel': {
    privado: 'lecciones/maps-12-mide-y-sube-de-nivel.mp4',
    portadaPrivada: 'lecciones/maps-12-mide-y-sube-de-nivel.jpg',
  },
  'Decide si el delivery te conviene': {
    privado: 'lecciones/delivery-01-decide-si-el-delivery-te-conviene.mp4',
    portadaPrivada: 'lecciones/delivery-01-decide-si-el-delivery-te-conviene.jpg',
  },
  'Reúne tus papeles para el alta': {
    privado: 'lecciones/delivery-02-reune-tus-papeles-para-el-alta.mp4',
    portadaPrivada: 'lecciones/delivery-02-reune-tus-papeles-para-el-alta.jpg',
  },
  'Date de alta en Rappi paso a paso': {
    privado: 'lecciones/delivery-03-date-de-alta-en-rappi-paso-a-paso.mp4',
    portadaPrivada: 'lecciones/delivery-03-date-de-alta-en-rappi-paso-a-paso.jpg',
  },
  'Date de alta en UberEats y DiDi Food': {
    privado: 'lecciones/delivery-04-date-de-alta-en-ubereats-y-didi-food.mp4',
    portadaPrivada: 'lecciones/delivery-04-date-de-alta-en-ubereats-y-didi-food.jpg',
  },
  'Negocia tu comisión antes de firmar': {
    privado: 'lecciones/delivery-05-negocia-tu-comision-antes-de-firmar.mp4',
    portadaPrivada: 'lecciones/delivery-05-negocia-tu-comision-antes-de-firmar.jpg',
  },
  'Calcula tu precio de delivery': {
    privado: 'lecciones/delivery-06-calcula-tu-precio-de-delivery.mp4',
    portadaPrivada: 'lecciones/delivery-06-calcula-tu-precio-de-delivery.jpg',
  },
  'Decide qué platillos NO van en la app': {
    privado: 'lecciones/delivery-07-decide-que-platillos-no-van-en-la-app.mp4',
    portadaPrivada: 'lecciones/delivery-07-decide-que-platillos-no-van-en-la-app.jpg',
  },
  'Costea tu empaque de verdad': {
    privado: 'lecciones/delivery-08-costea-tu-empaque-de-verdad.mp4',
    portadaPrivada: 'lecciones/delivery-08-costea-tu-empaque-de-verdad.jpg',
  },
  'Arma tu carta digital con fotos': {
    privado: 'lecciones/delivery-09-arma-tu-carta-digital-con-fotos.mp4',
    portadaPrivada: 'lecciones/delivery-09-arma-tu-carta-digital-con-fotos.jpg',
  },
  'Configura horario, zona y tiempos': {
    privado: 'lecciones/delivery-10-configura-horario-zona-y-tiempos.mp4',
    portadaPrivada: 'lecciones/delivery-10-configura-horario-zona-y-tiempos.jpg',
  },
  'Entiende las promociones y quién las paga': {
    privado: 'lecciones/delivery-11-entiende-las-promociones-y-quien-las-paga.mp4',
    portadaPrivada: 'lecciones/delivery-11-entiende-las-promociones-y-quien-las-paga.jpg',
  },
  'Lee tu estado de cuenta y reclama': {
    privado: 'lecciones/delivery-12-lee-tu-estado-de-cuenta-y-reclama.mp4',
    portadaPrivada: 'lecciones/delivery-12-lee-tu-estado-de-cuenta-y-reclama.jpg',
  },
  'Empuja el pedido directo por WhatsApp': {
    privado: 'lecciones/delivery-13-empuja-el-pedido-directo-por-whatsapp.mp4',
    portadaPrivada: 'lecciones/delivery-13-empuja-el-pedido-directo-por-whatsapp.jpg',
  },
  'Revisa cada mes si sigue conviniendo': {
    privado: 'lecciones/delivery-14-revisa-cada-mes-si-sigue-conviniendo.mp4',
    portadaPrivada: 'lecciones/delivery-14-revisa-cada-mes-si-sigue-conviniendo.jpg',
  },
  'Qué trámites necesitas según tu formato': {
    privado: 'lecciones/regla-01-que-tramites-necesitas-segun-tu-formato.mp4',
    portadaPrivada: 'lecciones/regla-01-que-tramites-necesitas-segun-tu-formato.jpg',
  },
  'Saca tu RFC con tu CURP': {
    privado: 'lecciones/regla-02-saca-tu-rfc-con-tu-curp.mp4',
    portadaPrivada: 'lecciones/regla-02-saca-tu-rfc-con-tu-curp.jpg',
  },
  'Tramita tu e.firma': {
    privado: 'lecciones/regla-03-tramita-tu-e-firma.mp4',
    portadaPrivada: 'lecciones/regla-03-tramita-tu-e-firma.jpg',
  },
  'Elige tu régimen en el SAT': {
    privado: 'lecciones/regla-04-elige-tu-regimen-en-el-sat.mp4',
    portadaPrivada: 'lecciones/regla-04-elige-tu-regimen-en-el-sat.jpg',
  },
  'Activa tu buzón tributario': {
    privado: 'lecciones/regla-05-activa-tu-buzon-tributario.mp4',
    portadaPrivada: 'lecciones/regla-05-activa-tu-buzon-tributario.jpg',
  },
  'Factura sin complicarte': {
    privado: 'lecciones/regla-06-factura-sin-complicarte.mp4',
    portadaPrivada: 'lecciones/regla-06-factura-sin-complicarte.jpg',
  },
  'Tu declaración de cada mes': {
    privado: 'lecciones/regla-07-tu-declaracion-de-cada-mes.mp4',
    portadaPrivada: 'lecciones/regla-07-tu-declaracion-de-cada-mes.jpg',
  },
  'Uso de suelo, paso a paso': {
    privado: 'lecciones/regla-08-uso-de-suelo-paso-a-paso.mp4',
    portadaPrivada: 'lecciones/regla-08-uso-de-suelo-paso-a-paso.jpg',
  },
  'Licencia de funcionamiento municipal': {
    privado: 'lecciones/regla-09-licencia-de-funcionamiento-municipal.mp4',
    portadaPrivada: 'lecciones/regla-09-licencia-de-funcionamiento-municipal.jpg',
  },
  'Aviso de funcionamiento sanitario': {
    privado: 'lecciones/regla-10-aviso-de-funcionamiento-sanitario.mp4',
    portadaPrivada: 'lecciones/regla-10-aviso-de-funcionamiento-sanitario.jpg',
  },
  'Protección civil: qué revisan': {
    privado: 'lecciones/regla-11-proteccion-civil-que-revisan.mp4',
    portadaPrivada: 'lecciones/regla-11-proteccion-civil-que-revisan.jpg',
  },
  'Registro patronal en el IMSS': {
    privado: 'lecciones/regla-12-registro-patronal-en-el-imss.mp4',
    portadaPrivada: 'lecciones/regla-12-registro-patronal-en-el-imss.jpg',
  },
  'Letrero, alcohol y tu carpeta': {
    privado: 'lecciones/regla-13-letrero-alcohol-y-tu-carpeta.mp4',
    portadaPrivada: 'lecciones/regla-13-letrero-alcohol-y-tu-carpeta.jpg',
  },
  'Tu flujo de los primeros 3 meses': {
    privado: 'lecciones/finanzas-01-tu-flujo-de-los-primeros-3-meses.mp4',
    portadaPrivada: 'lecciones/finanzas-01-tu-flujo-de-los-primeros-3-meses.jpg',
  },
  'Tu colchón: cuántos meses aguantas': {
    privado: 'lecciones/finanzas-02-tu-colchon-cuantos-meses-aguantas.mp4',
    portadaPrivada: 'lecciones/finanzas-02-tu-colchon-cuantos-meses-aguantas.jpg',
  },
  'Lee tu punto de equilibrio como dueño': {
    privado: 'lecciones/finanzas-03-lee-tu-punto-de-equilibrio-como-dueno.mp4',
    portadaPrivada: 'lecciones/finanzas-03-lee-tu-punto-de-equilibrio-como-dueno.jpg',
  },
  'Cuándo sí y cuándo no pedir prestado': {
    privado: 'lecciones/finanzas-04-cuando-si-y-cuando-no-pedir-prestado.mp4',
    portadaPrivada: 'lecciones/finanzas-04-cuando-si-y-cuando-no-pedir-prestado.jpg',
  },
  'Compara créditos sin perderte': {
    privado: 'lecciones/finanzas-05-compara-creditos-sin-perderte.mp4',
    portadaPrivada: 'lecciones/finanzas-05-compara-creditos-sin-perderte.jpg',
  },
  'Págate a ti sin quebrar el negocio': {
    privado: 'lecciones/finanzas-06-pagate-a-ti-sin-quebrar-el-negocio.mp4',
    portadaPrivada: 'lecciones/finanzas-06-pagate-a-ti-sin-quebrar-el-negocio.jpg',
  },
  'Revisa tus números cada mes': {
    privado: 'lecciones/finanzas-07-revisa-tus-numeros-cada-mes.mp4',
    portadaPrivada: 'lecciones/finanzas-07-revisa-tus-numeros-cada-mes.jpg',
  },
  'Dibuja el recorrido de la comida': {
    privado: 'lecciones/diseno-01-dibuja-el-recorrido-de-la-comida.mp4',
    portadaPrivada: 'lecciones/diseno-01-dibuja-el-recorrido-de-la-comida.jpg',
  },
  'Mide tus pasillos': {
    privado: 'lecciones/diseno-02-mide-tus-pasillos.mp4',
    portadaPrivada: 'lecciones/diseno-02-mide-tus-pasillos.jpg',
  },
  'Elige tus mesas de trabajo': {
    privado: 'lecciones/diseno-03-elige-tus-mesas-de-trabajo.mp4',
    portadaPrivada: 'lecciones/diseno-03-elige-tus-mesas-de-trabajo.jpg',
  },
  'Planea tu campana': {
    privado: 'lecciones/diseno-04-planea-tu-campana.mp4',
    portadaPrivada: 'lecciones/diseno-04-planea-tu-campana.jpg',
  },
  'Acomoda freidoras y fuego sin accidentes': {
    privado: 'lecciones/diseno-05-acomoda-freidoras-y-fuego-sin-accidentes.mp4',
    portadaPrivada: 'lecciones/diseno-05-acomoda-freidoras-y-fuego-sin-accidentes.jpg',
  },
  'Conoce los equipos de refrigeración': {
    privado: 'lecciones/diseno-06-conoce-los-equipos-de-refrigeracion.mp4',
    portadaPrivada: 'lecciones/diseno-06-conoce-los-equipos-de-refrigeracion.jpg',
  },
  'Ahorra espacio con mesas frías': {
    privado: 'lecciones/diseno-07-ahorra-espacio-con-mesas-frias.mp4',
    portadaPrivada: 'lecciones/diseno-07-ahorra-espacio-con-mesas-frias.jpg',
  },
  'Arma tus estantes y tu almacén': {
    privado: 'lecciones/diseno-08-arma-tus-estantes-y-tu-almacen.mp4',
    portadaPrivada: 'lecciones/diseno-08-arma-tus-estantes-y-tu-almacen.jpg',
  },
  'Elige el piso correcto': {
    privado: 'lecciones/diseno-09-elige-el-piso-correcto.mp4',
    portadaPrivada: 'lecciones/diseno-09-elige-el-piso-correcto.jpg',
  },
  'Muros y techo: azulejo blanco brillante': {
    privado: 'lecciones/diseno-10-muros-y-techo-azulejo-blanco-brillante.mp4',
    portadaPrivada: 'lecciones/diseno-10-muros-y-techo-azulejo-blanco-brillante.jpg',
  },
  'Planea tarjas, lavado y lavamanos': {
    privado: 'lecciones/diseno-11-planea-tarjas-lavado-y-lavamanos.mp4',
    portadaPrivada: 'lecciones/diseno-11-planea-tarjas-lavado-y-lavamanos.jpg',
  },
  'Arma tu plano a escala': {
    privado: 'lecciones/diseno-12-arma-tu-plano-a-escala.mp4',
    portadaPrivada: 'lecciones/diseno-12-arma-tu-plano-a-escala.jpg',
  },
  'Elige tu punto de venta': {
    privado: 'lecciones/local-03-elige-tu-punto-de-venta.mp4',
    portadaPrivada: 'lecciones/local-03-elige-tu-punto-de-venta.jpg',
  },
  'Tramita tu permiso de vía pública': {
    privado: 'lecciones/local-04-tramita-tu-permiso-de-via-publica.mp4',
    portadaPrivada: 'lecciones/local-04-tramita-tu-permiso-de-via-publica.jpg',
  },
  'Arma tu puesto o food truck': {
    privado: 'lecciones/local-05-arma-tu-puesto-o-food-truck.mp4',
    portadaPrivada: 'lecciones/local-05-arma-tu-puesto-o-food-truck.jpg',
  },
  'Asegura luz, agua y gas en tu punto': {
    privado: 'lecciones/local-06-asegura-luz-agua-y-gas-en-tu-punto.mp4',
    portadaPrivada: 'lecciones/local-06-asegura-luz-agua-y-gas-en-tu-punto.jpg',
  },
  'Escribe la receta estándar de cada platillo': {
    privado: 'lecciones/menu-04-escribe-la-receta-estandar-de-cada-platillo.mp4',
    portadaPrivada: 'lecciones/menu-04-escribe-la-receta-estandar-de-cada-platillo.jpg',
  },
  'Toma fotos de tu menú': {
    privado: 'lecciones/menu-05-toma-fotos-de-tu-menu.mp4',
    portadaPrivada: 'lecciones/menu-05-toma-fotos-de-tu-menu.jpg',
  },
  'Suma bebidas y postres': {
    privado: 'lecciones/menu-06-suma-bebidas-y-postres.mp4',
    portadaPrivada: 'lecciones/menu-06-suma-bebidas-y-postres.jpg',
  },
  'Escribe tu reglamento interno': {
    privado: 'lecciones/personal-04-escribe-tu-reglamento-interno.mp4',
    portadaPrivada: 'lecciones/personal-04-escribe-tu-reglamento-interno.jpg',
  },
  'Capacita el primer día': {
    privado: 'lecciones/personal-05-capacita-el-primer-dia.mp4',
    portadaPrivada: 'lecciones/personal-05-capacita-el-primer-dia.jpg',
  },
  'Decide cómo se reparten las propinas': {
    privado: 'lecciones/personal-06-decide-como-se-reparten-las-propinas.mp4',
    portadaPrivada: 'lecciones/personal-06-decide-como-se-reparten-las-propinas.jpg',
  },
  'Abre y cierra con checklist': {
    privado: 'lecciones/operacion-05-abre-y-cierra-con-checklist.mp4',
    portadaPrivada: 'lecciones/operacion-05-abre-y-cierra-con-checklist.jpg',
  },
  'Dale mantenimiento a tu equipo': {
    privado: 'lecciones/operacion-06-dale-mantenimiento-a-tu-equipo.mp4',
    portadaPrivada: 'lecciones/operacion-06-dale-mantenimiento-a-tu-equipo.jpg',
  },
  'Arma tus redes antes de abrir': {
    privado: 'lecciones/marketing-04-arma-tus-redes-antes-de-abrir.mp4',
    portadaPrivada: 'lecciones/marketing-04-arma-tus-redes-antes-de-abrir.jpg',
  },
  'Date de alta en Google Maps': {
    privado: 'lecciones/marketing-05-date-de-alta-en-google-maps.mp4',
    portadaPrivada: 'lecciones/marketing-05-date-de-alta-en-google-maps.jpg',
  },
  'Organiza tu inauguración': {
    privado: 'lecciones/marketing-06-organiza-tu-inauguracion.mp4',
    portadaPrivada: 'lecciones/marketing-06-organiza-tu-inauguracion.jpg',
  },
  'Pide opiniones a tus primeros clientes': {
    privado: 'lecciones/primeros30-05-pide-opiniones-a-tus-primeros-clientes.mp4',
    portadaPrivada: 'lecciones/primeros30-05-pide-opiniones-a-tus-primeros-clientes.jpg',
  },
  'Haz tu primer cierre de mes': {
    privado: 'lecciones/primeros30-06-haz-tu-primer-cierre-de-mes.mp4',
    portadaPrivada: 'lecciones/primeros30-06-haz-tu-primer-cierre-de-mes.jpg',
  },
  '¿Cómo comprar café en mayoreo?': {
    privado: 'lecciones/cafeteria-01-como-comprar-cafe-en-mayoreo.mp4',
    portadaPrivada: 'lecciones/cafeteria-01-como-comprar-cafe-en-mayoreo.jpg',
  },
  '¿Cómo revisar tu máquina de espresso?': {
    privado: 'lecciones/cafeteria-02-como-revisar-tu-maquina-de-espresso.mp4',
    portadaPrivada: 'lecciones/cafeteria-02-como-revisar-tu-maquina-de-espresso.jpg',
  },
  '¿Cómo tener pan casero en tu cafetería?': {
    privado: 'lecciones/cafeteria-03-como-tener-pan-casero-en-tu-cafeteria.mp4',
    portadaPrivada: 'lecciones/cafeteria-03-como-tener-pan-casero-en-tu-cafeteria.jpg',
  },
  '¿Qué platillo deja más margen?': {
    privado: 'lecciones/cafeteria-04-que-platillo-deja-mas-margen.mp4',
    portadaPrivada: 'lecciones/cafeteria-04-que-platillo-deja-mas-margen.jpg',
  },
  '¿Por qué no puedes tener solo bebidas?': {
    privado: 'lecciones/cafeteria-05-por-que-no-puedes-tener-solo-bebidas.mp4',
    portadaPrivada: 'lecciones/cafeteria-05-por-que-no-puedes-tener-solo-bebidas.jpg',
  },
  '¿Cafetería de paso o para quedarse?': {
    privado: 'lecciones/cafeteria-06-cafeteria-de-paso-o-para-quedarse.mp4',
    portadaPrivada: 'lecciones/cafeteria-06-cafeteria-de-paso-o-para-quedarse.jpg',
  },
  '¿Quién va a ser tu cliente de todos los días?': {
    privado: 'lecciones/cafeteria-07-quien-va-a-ser-tu-cliente-de-todos-los-dias.mp4',
    portadaPrivada: 'lecciones/cafeteria-07-quien-va-a-ser-tu-cliente-de-todos-los-dias.jpg',
  },
  '¿Café de especialidad o café tradicional?': {
    privado: 'lecciones/cafeteria-08-cafe-de-especialidad-o-cafe-tradicional.mp4',
    portadaPrivada: 'lecciones/cafeteria-08-cafe-de-especialidad-o-cafe-tradicional.jpg',
  },
  '¿Qué hace diferente a tu cafetería?': {
    privado: 'lecciones/cafeteria-09-que-hace-diferente-a-tu-cafeteria.mp4',
    portadaPrivada: 'lecciones/cafeteria-09-que-hace-diferente-a-tu-cafeteria.jpg',
  },
  '¿Dónde poner tu cafetería?': {
    privado: 'lecciones/cafeteria-10-donde-poner-tu-cafeteria.mp4',
    portadaPrivada: 'lecciones/cafeteria-10-donde-poner-tu-cafeteria.jpg',
  },
  '¿Qué tacos te conviene vender?': {
    privado: 'lecciones/taqueria-01-que-tacos-te-conviene-vender.mp4',
    portadaPrivada: 'lecciones/taqueria-01-que-tacos-te-conviene-vender.jpg',
  },
  '¿Cuántos tacos salen de un kilo de carne?': {
    privado: 'lecciones/taqueria-02-cuantos-tacos-salen-de-un-kilo-de-carne.mp4',
    portadaPrivada: 'lecciones/taqueria-02-cuantos-tacos-salen-de-un-kilo-de-carne.jpg',
  },
  '¿Cómo evitar regalar carne sin darte cuenta?': {
    privado: 'lecciones/taqueria-03-como-evitar-regalar-carne-sin-darte-cuenta.mp4',
    portadaPrivada: 'lecciones/taqueria-03-como-evitar-regalar-carne-sin-darte-cuenta.jpg',
  },
  '¿Puesto, cochera o local?': {
    privado: 'lecciones/taqueria-04-puesto-cochera-o-local.mp4',
    portadaPrivada: 'lecciones/taqueria-04-puesto-cochera-o-local.jpg',
  },
  '¿Cuántos tacos necesitas vender al día?': {
    privado: 'lecciones/taqueria-05-cuantos-tacos-necesitas-vender-al-dia.mp4',
    portadaPrivada: 'lecciones/taqueria-05-cuantos-tacos-necesitas-vender-al-dia.jpg',
  },
  '¿Taquería de mañana, de comida o de noche?': {
    privado: 'lecciones/taqueria-06-taqueria-de-manana-de-comida-o-de-noche.mp4',
    portadaPrivada: 'lecciones/taqueria-06-taqueria-de-manana-de-comida-o-de-noche.jpg',
  },
  '¿Quién va a ser tu cliente?': {
    privado: 'lecciones/taqueria-07-quien-va-a-ser-tu-cliente.mp4',
    portadaPrivada: 'lecciones/taqueria-07-quien-va-a-ser-tu-cliente.jpg',
  },
  '¿Qué hace especial a tus tacos?': {
    privado: 'lecciones/taqueria-08-que-hace-especial-a-tus-tacos.mp4',
    portadaPrivada: 'lecciones/taqueria-08-que-hace-especial-a-tus-tacos.jpg',
  },
  '¿Cómo escoger la ubicación de tu taquería?': {
    privado: 'lecciones/taqueria-09-como-escoger-la-ubicacion-de-tu-taqueria.mp4',
    portadaPrivada: 'lecciones/taqueria-09-como-escoger-la-ubicacion-de-tu-taqueria.jpg',
  },
  '¿Qué tan cerca está tu competencia?': {
    privado: 'lecciones/taqueria-10-que-tan-cerca-esta-tu-competencia.mp4',
    portadaPrivada: 'lecciones/taqueria-10-que-tan-cerca-esta-tu-competencia.jpg',
  },
  '¿Smash, clásica o artesanal?': {
    privado: 'lecciones/hamburgueseria-01-smash-clasica-o-artesanal.mp4',
    portadaPrivada: 'lecciones/hamburgueseria-01-smash-clasica-o-artesanal.jpg',
  },
  '¿Cómo comprar y porcionar la carne?': {
    privado: 'lecciones/hamburgueseria-02-como-comprar-y-porcionar-la-carne.mp4',
    portadaPrivada: 'lecciones/hamburgueseria-02-como-comprar-y-porcionar-la-carne.jpg',
  },
  '¿Cuántas hamburguesas saca tu plancha por hora?': {
    privado: 'lecciones/hamburgueseria-03-cuantas-hamburguesas-saca-tu-plancha-por-hora.mp4',
    portadaPrivada: 'lecciones/hamburgueseria-03-cuantas-hamburguesas-saca-tu-plancha-por-hora.jpg',
  },
  '¿Qué combo te deja más dinero?': {
    privado: 'lecciones/hamburgueseria-04-que-combo-te-deja-mas-dinero.mp4',
    portadaPrivada: 'lecciones/hamburgueseria-04-que-combo-te-deja-mas-dinero.jpg',
  },
  '¿Cómo llega bien una hamburguesa a domicilio?': {
    privado: 'lecciones/hamburgueseria-05-como-llega-bien-una-hamburguesa-a-domicilio.mp4',
    portadaPrivada: 'lecciones/hamburgueseria-05-como-llega-bien-una-hamburguesa-a-domicilio.jpg',
  },
  '¿Hamburguesería en local, desde casa o en food truck?': {
    privado: 'lecciones/hamburgueseria-06-hamburgueseria-en-local-desde-casa-o-en-food-truck.mp4',
    portadaPrivada: 'lecciones/hamburgueseria-06-hamburgueseria-en-local-desde-casa-o-en-food-truck.jpg',
  },
  '¿Quién va a comer tus hamburguesas?': {
    privado: 'lecciones/hamburgueseria-07-quien-va-a-comer-tus-hamburguesas.mp4',
    portadaPrivada: 'lecciones/hamburgueseria-07-quien-va-a-comer-tus-hamburguesas.jpg',
  },
  '¿Qué hace diferente a tu hamburguesa?': {
    privado: 'lecciones/hamburgueseria-08-que-hace-diferente-a-tu-hamburguesa.mp4',
    portadaPrivada: 'lecciones/hamburgueseria-08-que-hace-diferente-a-tu-hamburguesa.jpg',
  },
  '¿Cómo ponerle nombre a tus hamburguesas?': {
    privado: 'lecciones/hamburgueseria-09-como-ponerle-nombre-a-tus-hamburguesas.mp4',
    portadaPrivada: 'lecciones/hamburgueseria-09-como-ponerle-nombre-a-tus-hamburguesas.jpg',
  },
  '¿Dónde te conviene vender hamburguesas?': {
    privado: 'lecciones/hamburgueseria-10-donde-te-conviene-vender-hamburguesas.mp4',
    portadaPrivada: 'lecciones/hamburgueseria-10-donde-te-conviene-vender-hamburguesas.jpg',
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
