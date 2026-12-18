/**
 * Los casos prácticos de las Certificaciones para Restauranteros.
 *
 * Cada certificación termina con 4 casos de "¿qué harías tú?": una historia
 * corta y 3 decisiones seguidas. Cada opción trae su consecuencia, que se
 * enseña al elegir, así que la historia sigue según lo que escogió. Se
 * certifica con 80% de decisiones correctas.
 *
 * Todo sale del contenido de las lecciones del curso: la decisión correcta es
 * la que enseña la lección y la incorrecta suele ser su "error común".
 *
 * Vive del lado del servidor: llega por `/api/certificacion`, que revisa el
 * nivel igual que las lecciones, nunca en el paquete del navegador.
 */
export interface OpcionDeCaso {
  t: string;
  bien: boolean;
  /** Lo que pasa si eliges esto: se enseña al elegir. */
  r: string;
}

export interface Decision {
  p: string;
  o: OpcionDeCaso[];
}

export interface Caso {
  titulo: string;
  historia: string;
  d: Decision[];
}

/** Porcentaje de decisiones correctas para certificarse. */
export const APROBAR_CON = 0.8;

export const CASOS: Record<string, Caso[]> = {
  // ── ¿Cómo lo venderás? ──────────────────────────────────────────────────
  ventas: [
    {
      titulo: 'La apertura de Doña Mary',
      historia: 'Doña Mary abre su taquería en 10 días. Ya creó su página de Facebook ayer y tiene $2,000 para publicidad.',
      d: [
        {
          p: 'Su página está vacía. ¿Qué hace antes de anunciarse?',
          o: [
            { t: 'Anunciarse ya: el anuncio es lo que trae gente', bien: false, r: 'La gente entra a la página antes de decidir, ve que está vacía y no se anima. El anuncio se paga igual.' },
            { t: 'Publicar unas 6 fotos propias y su WhatsApp visible', bien: true, r: 'Bien: cuando alguien entra a ver quién es, encuentra un negocio real.' },
            { t: 'Esperar a tener 1,000 seguidores', bien: false, r: 'Pierde semanas: no hace falta tener seguidores para anunciarse, hace falta que la página no esté vacía.' },
          ],
        },
        {
          p: '¿Cómo usa sus $2,000?',
          o: [
            { t: 'Todo el día de la apertura', bien: false, r: 'Un anuncio necesita días para aprender a quién enseñarse. El dinero se va en un día y no deja nada que aprender.' },
            { t: 'Repartidos en unas dos semanas, con dos anuncios compitiendo al inicio', bien: true, r: 'Bien: a los 5 días ya sabe cuál anuncio gana y le pasa el presupuesto.' },
            { t: 'Con el botón "Promocionar" de la publicación', bien: false, r: 'Es más fácil, pero no le deja elegir el radio exacto ni ver el costo por resultado. Suele salir más caro.' },
          ],
        },
        {
          p: '¿A quién le enseña el anuncio?',
          o: [
            { t: 'A toda la ciudad, para que la conozcan', bien: false, r: 'Paga por gente que vive a 40 minutos y nunca va a cruzar la ciudad por unos tacos.' },
            { t: 'A 3 km a la redonda, con el botón a su WhatsApp', bien: true, r: 'Bien: menos alcance, pero de gente que sí puede llegar y que le escribe directo.' },
            { t: 'A gente con intereses en "comida mexicana" de todo el país', bien: false, r: 'Le está pagando a Meta por enseñarse a gente que nunca va a ir.' },
          ],
        },
      ],
    },
    {
      titulo: 'Las fotos de Beto',
      historia: 'Beto vende hamburguesas en la noche. Quiere anunciarse esta semana pero sus fotos salen feas.',
      d: [
        {
          p: '¿Qué fotos usa para el anuncio?',
          o: [
            { t: 'Unas de internet, que se ven profesionales', bien: false, r: 'La gente llega, la hamburguesa no se parece y no vuelve. Además se nota que no es su comida.' },
            { t: 'Fotos propias junto a una ventana, con luz natural', bien: true, r: 'Bien: su comida real, sin flash, se ve apetitosa.' },
            { t: 'Fotos propias de noche, con flash', bien: false, r: 'Con flash la comida se ve gris y la gente no se detiene.' },
          ],
        },
        {
          p: 'De sus fotos, ¿cuál pone en el anuncio?',
          o: [
            { t: 'La hamburguesa a medio comer o con la mano sirviendo', bien: true, r: 'Bien: es la que más funciona. El movimiento y las manos detienen el dedo.' },
            { t: 'Una foto del logo', bien: false, r: 'Un logo no da antojo. Nadie se detiene por un logo.' },
            { t: 'La fachada cerrada', bien: false, r: 'La cortina cerrada dice "no hay nadie". Si usa la fachada, que sea abierta.' },
          ],
        },
        {
          p: '¿Qué dice el texto del anuncio?',
          o: [
            { t: 'Un párrafo con la historia de su familia', bien: false, r: 'Se lee en dos segundos: lo que no cabe en tres líneas no se lee.' },
            { t: '"Las hamburguesas más deliciosas y únicas, el mejor sabor"', bien: false, r: 'Los adjetivos no convencen a nadie ni dicen a dónde llegar.' },
            { t: 'El antojo, una razón para ir hoy y la dirección con referencia', bien: true, r: 'Bien: quita las dudas que impiden venir.' },
          ],
        },
      ],
    },
    {
      titulo: 'Los números del lunes',
      historia: 'Lupita lleva 5 días con su anuncio. Invirtió $750 y recibió 38 mensajes por WhatsApp. De esos, 11 llegaron a comer. Su ticket promedio es de $200.',
      d: [
        {
          p: '¿Cuánto le está costando cada cliente que sí llegó?',
          o: [
            { t: 'Unos $20 ($750 entre 38 mensajes)', bien: false, r: 'Eso es lo que cuesta cada mensaje, no cada cliente: no todos los que escriben llegan.' },
            { t: 'Unos $68 ($750 entre 11 clientes)', bien: true, r: 'Bien: ese es el costo real por cliente, y es el que se compara con lo que deja cada cliente.' },
            { t: 'No se puede saber', bien: false, r: 'Sí se puede: lo invertido entre los clientes que llegaron.' },
          ],
        },
        {
          p: 'Con un ticket de $200, ¿qué hace?',
          o: [
            { t: 'Lo apaga: $68 por cliente es muy caro', bien: false, r: 'Mientras traer a alguien cueste menos que la utilidad que deja, conviene seguir. Apagarlo la deja sin clientes nuevos.' },
            { t: 'Sigue invirtiendo y lo compara cada semana', bien: true, r: 'Bien: traer a alguien que deja más de lo que cuesta es negocio.' },
            { t: 'Duplica el presupuesto hoy mismo', bien: false, r: 'Si lo duplica de golpe, Meta reinicia su aprendizaje y el costo sube. Se sube máximo 20% cada 3 días.' },
          ],
        },
        {
          p: 'El jueves le escriben a las 8 de la noche. Está con mucho trabajo. ¿Cuándo contesta?',
          o: [
            { t: 'Al cerrar, como a las 11', bien: false, r: 'Después de 30 minutos la mitad ya comió en otro lado. Pagó el mensaje y lo perdió.' },
            { t: 'En menos de 10 minutos, con sus respuestas rápidas guardadas', bien: true, r: 'Bien: con el menú, la ubicación y el horario guardados contesta en segundos.' },
            { t: 'Al día siguiente, con calma', bien: false, r: 'Para entonces ya no hay venta.' },
          ],
        },
      ],
    },
    {
      titulo: 'El anuncio cansado',
      historia: 'Don Toño tiene un anuncio que le funcionó muy bien. Lleva 3 meses con la misma foto y cada vez le cuesta más cada mensaje.',
      d: [
        {
          p: '¿Por qué subió el costo?',
          o: [
            { t: 'Porque su zona ya vio esa foto muchas veces', bien: true, r: 'Bien: la misma imagen deja de detener a quien ya la vio.' },
            { t: 'Porque Meta lo castiga por anunciarse mucho', bien: false, r: 'No es castigo: es que el anuncio se gastó en su zona.' },
            { t: 'Porque bajó la calidad de su comida', bien: false, r: 'El costo del anuncio sube aunque la comida siga igual. El problema es la foto repetida.' },
          ],
        },
        {
          p: '¿Qué hace?',
          o: [
            { t: 'Apaga todos los anuncios', bien: false, r: 'Se queda sin clientes nuevos. El problema era la foto, no anunciarse.' },
            { t: 'Duplica el anuncio ganador, le cambia solo la foto y los deja competir', bien: true, r: 'Bien: siempre dos compitiendo, y se queda con el que cueste menos por resultado.' },
            { t: 'Cambia todo: foto, texto, radio y presupuesto', bien: false, r: 'Si cambia todo a la vez, no sabe qué fue lo que funcionó.' },
          ],
        },
        {
          p: '¿Qué rutina se queda?',
          o: [
            { t: '20 minutos cada lunes para revisar y repetir lo que funcionó', bien: true, r: 'Bien: la constancia barata gana a la campaña grande.' },
            { t: 'Revisar el anuncio cada hora', bien: false, r: 'Los números se mueven poco por hora; solo desespera y lleva a malas decisiones.' },
            { t: 'Anunciarse solo en temporada alta', bien: false, r: 'Anunciar una vez no sirve: el que se anuncia constante se queda con la zona.' },
          ],
        },
      ],
    },
  ],

  // ── ¿Cómo serás el #1 en Google Maps? ──────────────────────────────────
  maps: [
    {
      titulo: 'La ficha de "Tacos El Güero"',
      historia: 'El Güero quiere aparecer cuando alguien busca "tacos cerca de mí". Su negocio todavía no está en Google Maps.',
      d: [
        {
          p: '¿Qué nombre le pone a su ficha?',
          o: [
            { t: '"Tacos El Güero - Los mejores de Coyoacán"', bien: false, r: 'Google penaliza las palabras clave en el nombre y puede suspender la ficha, que es lo peor que le puede pasar.' },
            { t: '"Tacos El Güero", igual que su rótulo', bien: true, r: 'Bien: el nombre exacto del rótulo, sin agregados.' },
            { t: '"Taquería en Coyoacán abierta 24 horas"', bien: false, r: 'Eso no es el nombre de su negocio: riesgo de suspensión.' },
          ],
        },
        {
          p: '¿Qué categoría principal elige?',
          o: [
            { t: '"Restaurante", que abarca más', bien: false, r: 'Con "Restaurante" aparece en búsquedas genéricas, no en "tacos cerca de mí".' },
            { t: '"Taquería"', bien: true, r: 'Bien: la categoría exacta es lo que más pesa para aparecer en las búsquedas de su giro.' },
            { t: '"Comida"', bien: false, r: 'Muy general: no lo pone frente a quien busca tacos.' },
          ],
        },
        {
          p: 'Google le puso el pin a media cuadra. ¿Qué hace?',
          o: [
            { t: 'Lo deja, está cerca', bien: false, r: 'Las indicaciones llevan al cliente al lugar equivocado y eso termina en malas reseñas.' },
            { t: 'Lo arrastra al punto exacto de su puerta', bien: true, r: 'Bien: quien pide indicaciones llega directo.' },
            { t: 'Borra la dirección para que no se equivoquen', bien: false, r: 'Sin dirección no aparece en el mapa ni le pueden pedir indicaciones.' },
          ],
        },
      ],
    },
    {
      titulo: 'Las reseñas de la fonda',
      historia: 'Rosa tiene una fonda con 4.2 estrellas. Quiere subir su calificación este mes.',
      d: [
        {
          p: '¿A quién le pide reseña?',
          o: [
            { t: 'A todos los clientes al pagar', bien: false, r: 'Ahí nacen las reseñas de 3 estrellas: le pide también a quien salió a medias.' },
            { t: 'A quien dio una señal clara de que le gustó: se acabó todo, lo dijo o le tomó foto', bien: true, r: 'Bien: pedírsela al satisfecho, en el momento del gusto, es toda la técnica.' },
            { t: 'Solo a sus familiares y amigos', bien: false, r: 'No son clientes reales y Google puede filtrarlas.' },
          ],
        },
        {
          p: 'Una mesa esperó 40 minutos su comida. ¿Les pide reseña?',
          o: [
            { t: 'Sí, a todos por igual', bien: false, r: 'Le llega una reseña de 2 estrellas que pesa más de lo que cree en su promedio.' },
            { t: 'No: primero resuelve lo que salió mal', bien: true, r: 'Bien: si algo salió mal, lo que toca es resolver, no pedir.' },
            { t: 'Sí, pero les regala un postre a cambio', bien: false, r: 'Google prohíbe dar algo a cambio de reseñas y puede borrarle todas.' },
          ],
        },
        {
          p: '¿Cómo lo pide su mesero?',
          o: [
            { t: '"¿Nos dejarías una reseña? Nos ayudarías muchísimo", con la tarjeta del QR en la mano', bien: true, r: 'Bien: frase corta, sin presionar, y el QR abre directo el formulario.' },
            { t: '"Búsquenos en Google y déjenos 5 estrellas"', bien: false, r: 'Buscar el negocio y el botón es donde se pierde la mitad. Y pedir 5 estrellas presiona.' },
            { t: 'Ofreciendo un refresco gratis por la reseña', bien: false, r: 'Además de prohibido, trae reseñas huecas que Google detecta y filtra.' },
          ],
        },
      ],
    },
    {
      titulo: 'La reseña de 1 estrella',
      historia: 'A Memo le dejan una reseña de 1 estrella: "Tardaron mucho y la comida llegó fría". Ese día sí se les juntaron los pedidos.',
      d: [
        {
          p: '¿Responde?',
          o: [
            { t: 'No, mejor ignorarla', bien: false, r: 'Los siguientes cien que la lean ven que no le importa.' },
            { t: 'Sí, en menos de 48 horas', bien: true, r: 'Bien: responder rápido es señal de actividad para Google y de respeto para quien lee.' },
            { t: 'Sí, cuando se le pase el coraje, en unas semanas', bien: false, r: 'Para entonces ya la leyeron muchos sin respuesta.' },
          ],
        },
        {
          p: '¿Qué dice la respuesta?',
          o: [
            { t: 'Explica con detalle que ese día había muchos pedidos y no fue su culpa', bien: false, r: 'Quien lee no juzga lo que pasó, juzga cómo respondió. Defenderse resta.' },
            { t: 'Agradece, reconoce lo que pasó sin excusas, dice qué va a corregir y ofrece resolverlo en privado', bien: true, r: 'Bien: una mala reseña bien contestada vende más que diez buenas sin responder.' },
            { t: 'Le dice al cliente que es mentira', bien: false, r: 'Pelear en público ahuyenta a los que están decidiendo si ir.' },
          ],
        },
        {
          p: '¿Para quién escribe esa respuesta?',
          o: [
            { t: 'Para el cliente que se quejó', bien: false, r: 'Ese cliente ya decidió. La respuesta la leen los que todavía no deciden.' },
            { t: 'Para los siguientes cien que la van a leer', bien: true, r: 'Bien: por eso se responde con calma y sin excusas.' },
            { t: 'Para Google', bien: false, r: 'A Google le importa que responda, pero quien decide ir es la gente que lee.' },
          ],
        },
      ],
    },
    {
      titulo: 'La ficha que se quedó quieta',
      historia: 'Sandra subió 30 fotos a su ficha el primer día. Tres meses después, cada vez le piden menos indicaciones.',
      d: [
        {
          p: '¿Qué pasó?',
          o: [
            { t: 'Su ficha se quedó quieta: sin fotos ni publicaciones nuevas', bien: true, r: 'Bien: Google lee la frecuencia, no solo la cantidad.' },
            { t: 'Le faltaron fotos: necesitaba 100', bien: false, r: 'No es la cantidad: tres fotos por semana rinden más que treinta de golpe.' },
            { t: 'Google la castigó por subir muchas fotos', bien: false, r: 'No es castigo: es que la ficha dejó de moverse.' },
          ],
        },
        {
          p: '¿Qué rutina se pone?',
          o: [
            { t: 'Subir otras 30 fotos el mismo día', bien: false, r: 'Repite el error: un empujón y luego otra vez quieta.' },
            { t: '3 fotos nuevas y una publicación cada semana, el mismo día', bien: true, r: 'Bien: la constancia mantiene viva la ficha y Google la favorece.' },
            { t: 'Pagar un anuncio en Google', bien: false, r: 'Puede ayudar, pero no arregla una ficha que se quedó quieta, y lo que sí la arregla es gratis.' },
          ],
        },
        {
          p: '¿Cada cuándo revisa sus estadísticas?',
          o: [
            { t: 'Todos los días', bien: false, r: 'Se mueven poco por día y solo desespera.' },
            { t: 'Una vez al mes, anotando búsquedas, indicaciones y llamadas', bien: true, r: 'Bien: la tendencia mes con mes es lo que dice si va subiendo.' },
            { t: 'Nunca, no sirven', bien: false, r: 'Sin medir no sabe si lo que hace funciona.' },
          ],
        },
      ],
    },
  ],

  // ── ¿Cuánto ganas de verdad en Rappi y UberEats? ──────────────────────
  delivery: [
    {
      titulo: 'El taco de pastor en la app',
      historia: 'Paco vende el taco de pastor a $32 en su mostrador. Le cuesta $9.12 hacerlo y el empaque $3.50. La app le cobra 27% de comisión.',
      d: [
        {
          p: '¿A qué precio lo sube a la app?',
          o: [
            { t: '$32, igual que en el mostrador', bien: false, r: 'Le quedan $10.74 por taco contra $19.36 en mostrador: regala la comisión.' },
            { t: 'Lo calcula al revés: (costo + empaque + utilidad) ÷ (1 − comisión), y redondea hacia arriba: $45', bien: true, r: 'Bien: con $45 le quedan unos $20, lo mismo que en su mostrador.' },
            { t: '$35, solo un poquito más para no espantar', bien: false, r: 'El cliente de app compara con otras apps, no con su mostrador. A $35 sigue perdiendo margen.' },
          ],
        },
        {
          p: 'El cálculo le dio $43.32. ¿Cómo redondea?',
          o: [
            { t: 'A $43', bien: false, r: 'Redondear hacia abajo es quitarse utilidad en cada taco.' },
            { t: 'A $45', bien: true, r: 'Bien: siempre hacia arriba, a un precio que se vea bien.' },
            { t: 'A $40, número redondo', bien: false, r: 'Se come buena parte de la utilidad que buscaba.' },
          ],
        },
        {
          p: 'La app le ofrece un 2x1 en el taco. ¿Qué hace?',
          o: [
            { t: 'Lo acepta, la app lo promueve', bien: false, r: 'El descuento casi siempre lo paga él además de la comisión: la utilidad se le baja a la mitad.' },
            { t: 'Pregunta quién paga el descuento, corre el número y, si quiere promo, la hace en un platillo de food cost bajo', bien: true, r: 'Bien: sabe lo que está pagando antes de aceptar.' },
            { t: 'Acepta todas las promociones para subir pedidos', bien: false, r: 'La meta del ejecutivo es volumen de la plataforma, no su utilidad.' },
          ],
        },
      ],
    },
    {
      titulo: 'El alta de Mariana',
      historia: 'Mariana quiere entrar a las apps de delivery. Un conocido le ofrece darla de alta por $1,500.',
      d: [
        {
          p: '¿Acepta?',
          o: [
            { t: 'Sí, así se ahorra el trámite', bien: false, r: 'Paga por algo gratis que hace ella en media hora desde el portal oficial.' },
            { t: 'No: se da de alta ella en el portal oficial, que es gratis', bien: true, r: 'Bien: el alta es gratis y la hace en media hora con sus papeles listos.' },
            { t: 'Sí, pero solo para una app', bien: false, r: 'Sigue pagando por algo que no cuesta.' },
          ],
        },
        {
          p: 'El ejecutivo le dice la comisión por teléfono. ¿Qué hace?',
          o: [
            { t: 'Firma, ya se la dijo', bien: false, r: 'De palabra le dicen un número y en el contrato aparece otro.' },
            { t: 'Pide por escrito su comisión, cada cuándo depositan y quién paga las promociones', bien: true, r: 'Bien: esas respuestas por escrito valen más que cualquier promesa.' },
            { t: 'Acepta el primer número que le dan', bien: false, r: 'Es un precio de lista: preguntar por la comisión mínima ya le baja puntos.' },
          ],
        },
        {
          p: '¿En cuántas apps empieza?',
          o: [
            { t: 'En las tres el mismo día', bien: false, r: 'Tres tablets el primer mes saturan la cocina y la calificación de la primera semana, la que más pesa, se arruina.' },
            { t: 'En dos', bien: true, r: 'Bien: duplica su alcance sin saturar la cocina.' },
            { t: 'En ninguna hasta tener 3 sucursales', bien: false, r: 'No hace falta: con números claros puede probar desde una sola cocina.' },
          ],
        },
      ],
    },
    {
      titulo: 'La carta de la app',
      historia: 'Jorge va a subir su carta a la app. Tiene 35 platillos, entre ellos papas a la francesa, helado y un molcajete que tarda 25 minutos.',
      d: [
        {
          p: '¿Cuántos platillos sube?',
          o: [
            { t: 'Los 35, para que haya de todo', bien: false, r: 'Más opciones significa más tiempo de cocina y peor calificación.' },
            { t: 'Entre 8 y 14, los que viajan bien y tienen buen margen', bien: true, r: 'Bien: una carta corta se cocina más rápido y vende más en pantalla.' },
            { t: 'Solo 2', bien: false, r: 'Tan corta que el cliente no encuentra lo que busca.' },
          ],
        },
        {
          p: '¿Qué hace con las papas, el helado y el molcajete?',
          o: [
            { t: 'Los deja fuera de la app', bien: true, r: 'Bien: lo crujiente y el helado llegan mal, y lo que tarda más de 15 minutos baja su calificación de tiempo.' },
            { t: 'Los sube con un aviso de "puede llegar frío"', bien: false, r: 'Aun con aviso, el cliente califica mal y la app lo esconde.' },
            { t: 'Los sube más baratos', bien: false, r: 'Pierde dinero y reputación al mismo tiempo.' },
          ],
        },
        {
          p: 'En hora pico tarda 18 minutos en preparar un pedido. ¿Qué tiempo pone en la app?',
          o: [
            { t: '12 minutos, para verse mejor', bien: false, r: 'La app mide su tiempo real y lo castiga con menos visibilidad.' },
            { t: '20 minutos', bien: true, r: 'Bien: el tiempo real medido, con un poco de margen.' },
            { t: '45 minutos, para no fallar nunca', bien: false, r: 'Tanto tiempo ahuyenta a los clientes que comparan.' },
          ],
        },
      ],
    },
    {
      titulo: 'El fin de mes de Karla',
      historia: 'Karla lleva 6 meses en apps. Ya el 55% de lo que vende viene de ahí.',
      d: [
        {
          p: 'Le llega el depósito semanal. ¿Qué hace?',
          o: [
            { t: 'Lo da por bueno', bien: false, r: 'Nadie le devuelve un cobro mal aplicado si no reclama.' },
            { t: 'Lo compara con sus pedidos, revisa la comisión cobrada y reclama diferencias', bien: true, r: 'Bien: diez minutos cada semana que recuperan pesos.' },
            { t: 'Lo revisa a fin de año', bien: false, r: 'Para reclamar tiene días, no meses.' },
          ],
        },
        {
          p: '¿Qué tan grave es que el 55% de su venta venga de apps?',
          o: [
            { t: 'Nada, mientras más mejor', bien: false, r: 'Si mañana suben la comisión, no tiene cómo responder.' },
            { t: 'Ya depende demasiado: arriba del 40% es riesgoso', bien: true, r: 'Bien: le conviene empujar el pedido directo.' },
            { t: 'Debería salirse de las apps hoy', bien: false, r: 'Cortar de golpe le baja la venta. Lo sano es bajar la dependencia poco a poco.' },
          ],
        },
        {
          p: '¿Cómo empuja el pedido directo?',
          o: [
            { t: 'Volante con su WhatsApp en cada pedido y un descuento menor a la comisión', bien: true, r: 'Bien: el cliente paga menos y ella gana más.' },
            { t: 'Un descuento de 50% por pedir directo', bien: false, r: 'Pierde más que con la comisión de la app.' },
            { t: 'Un volante que dice que la app es abusiva', bien: false, r: 'Hablar mal de la app puede costarle la cuenta, y no convence al cliente.' },
          ],
        },
      ],
    },
  ],

  // ── ¿Cómo contratar a mi primer trabajador? ────────────────────────────
  contratar: [
    {
      titulo: 'Don Ramiro necesita ayuda',
      historia: 'Don Ramiro ya no se da abasto y quiere contratar a alguien esta semana. Pensaba pagarle $1,800 a la semana.',
      d: [
        {
          p: '¿Qué hace antes de publicar la vacante?',
          o: [
            { t: 'Publica "se busca alguien que me ayude"', bien: false, r: 'Sin puesto definido nadie sabe qué hacer, y a los quince días vuelve a buscar.' },
            { t: 'Escribe el puesto: qué hace, horario, sueldo, descanso y a quién le reporta', bien: true, r: 'Bien: sabe exactamente a quién busca.' },
            { t: 'Contrata al primer conocido que acepte', bien: false, r: 'Contrata a quien le cae bien, no a quien sirve para el puesto.' },
          ],
        },
        {
          p: '¿Cuánto presupuesta al mes por ese trabajador?',
          o: [
            { t: '$7,800: el sueldo', bien: false, r: 'Se le olvidan las prestaciones. Se sorprende con unos $2,000 de diferencia cada mes.' },
            { t: 'Unos $10,000: el sueldo más 25% a 30% de IMSS, aguinaldo y vacaciones', bien: true, r: 'Bien: ese es su costo real, y lo revisa contra sus gastos fijos.' },
            { t: '$5,000: lo demás se lo paga en comida', bien: false, r: 'La comida no sustituye el sueldo ni las prestaciones de ley.' },
          ],
        },
        {
          p: '¿Qué pone en la publicación?',
          o: [
            { t: 'Puesto, colonia, horario, sueldo semanal y los tres requisitos', bien: true, r: 'Bien: le escribe quien de verdad puede cubrir el turno.' },
            { t: 'Solo "buen ambiente de trabajo"', bien: false, r: 'Sin sueldo ni horario se llena de mensajes de quien ni puede cubrir el turno.' },
            { t: '"Sueldo a tratar"', bien: false, r: 'Las vacantes sin sueldo reciben la mitad de respuestas y atraen a quien está desesperado.' },
          ],
        },
      ],
    },
    {
      titulo: 'El candidato simpático',
      historia: 'Llega Javier: muy amable y con ganas. Vive a 15 km, no trajo la solicitud llena y dice que trabajó "un rato" en una cocina.',
      d: [
        {
          p: 'No trajo la solicitud. Dice "luego se la traigo". ¿Qué hace?',
          o: [
            { t: 'Lo entrevista de todos modos, se ve buena persona', bien: false, r: 'Quien no cumple el primer compromiso antes de entrar, tampoco cumple los de adentro.' },
            { t: 'Le dice que sin solicitud llena no hay entrevista, y que la traiga', bien: true, r: 'Bien: los filtros no miden si es buena persona, miden si va a durar.' },
            { t: 'Se la llena él mismo', bien: false, r: 'La tarea es parte de la prueba: cómo la llena dice cómo va a trabajar.' },
          ],
        },
        {
          p: 'Vive a 15 km. ¿Qué tanto importa?',
          o: [
            { t: 'Nada, si tiene ganas llega', bien: false, r: 'Llega tarde, gasta casi un cuarto de su sueldo en pasajes y renuncia al mes. No es su culpa: es la distancia.' },
            { t: 'Mucho: es la causa número uno de renuncia al mes', bien: true, r: 'Bien: o le ajusta sueldo u horario para que le funcione, o no lo contrata.' },
            { t: 'Le pide que se mude', bien: false, r: 'No es realista y no resuelve el puesto esta semana.' },
          ],
        },
        {
          p: '¿Cómo confirma su experiencia en cocina?',
          o: [
            { t: 'Le cree, no quiere molestar a nadie', bien: false, r: 'Todo el mundo pone experiencia. Sin llamada, no está comprobada.' },
            { t: 'Llama a su último trabajo: cuánto tiempo y qué hacía, su asistencia y si lo volverían a contratar', bien: true, r: 'Bien: tres minutos que ahorran tres meses de problema.' },
            { t: 'Le pide que le cuente sus mejores recetas', bien: false, r: 'Saber recetas no dice si aguanta seis meses ni cómo es su asistencia.' },
          ],
        },
      ],
    },
    {
      titulo: 'La entrevista y la prueba',
      historia: 'Quedaron dos candidatas que cumplen los tres filtros: Ana y Lucy. Las dos se ven bien en papel.',
      d: [
        {
          p: '¿Cómo hace la entrevista?',
          o: [
            { t: 'Una hora contándoles cómo es el negocio', bien: false, r: 'Si habla él el 80% del tiempo, no aprende nada de ellas.' },
            { t: '15 minutos con sus cinco preguntas, escuchando más de lo que habla', bien: true, r: 'Bien: con "cuéntame un día completo" ya sabe quién sí estuvo en una cocina.' },
            { t: 'Solo les pregunta si tienen ganas de trabajar', bien: false, r: 'Todas dicen que sí. No predice nada.' },
          ],
        },
        {
          p: 'Las dos salieron parejas. ¿Qué hace?',
          o: [
            { t: 'Elige a la que le cayó mejor', bien: false, r: 'La simpatía no dice si es limpia ni si aguanta el ritmo.' },
            { t: 'Les pone una prueba de una hora en cocina, pagada', bien: true, r: 'Bien: una hora frente a la plancha dice lo que ninguna entrevista.' },
            { t: 'Contrata a las dos y ve quién dura', bien: false, r: 'Paga dos sueldos y desgasta al equipo.' },
          ],
        },
        {
          p: 'En la prueba, Ana inventa cuando no sabe y Lucy pregunta. ¿A quién elige?',
          o: [
            { t: 'A Ana, se ve más segura', bien: false, r: 'Quien inventa en la cocina descompone platillos toda la vida.' },
            { t: 'A Lucy', bien: true, r: 'Bien: quien pregunta se puede enseñar. Es lo más importante de la prueba.' },
            { t: 'A ninguna', bien: false, r: 'Lucy hizo justo lo que se busca.' },
          ],
        },
      ],
    },
    {
      titulo: 'Los primeros 30 días de Lucy',
      historia: 'Lucy empieza el lunes. Hay mucho trabajo esa semana.',
      d: [
        {
          p: '¿Cómo deja claro el acuerdo?',
          o: [
            { t: 'De palabra: "ya luego vemos lo demás"', bien: false, r: 'Ahí nacen casi todos los pleitos del primer trabajador: cada uno recuerda algo distinto.' },
            { t: 'Por escrito y firmado: sueldo, día de pago, horario, descanso, festivos y comida del personal', bien: true, r: 'Bien: una hoja firmada evita la discusión del mes tres.' },
            { t: 'Le promete un aumento en dos meses', bien: false, r: 'Si no está seguro, mejor prometer una revisión a los tres meses.' },
          ],
        },
        {
          p: '¿Cuándo la da de alta en el IMSS?',
          o: [
            { t: 'Cuando pase el periodo de prueba', bien: false, r: 'Si se accidenta en esas semanas, el costo es todo suyo. La obligación empieza el primer día.' },
            { t: 'Antes de que empiece a trabajar', bien: true, r: 'Bien: el alta es un seguro para los dos.' },
            { t: 'Nunca, es su primer trabajador', bien: false, r: 'Tener solo uno no lo exime, y un accidente cuesta más que un año de cuotas.' },
          ],
        },
        {
          p: 'Su primer día hay mucho trabajo. ¿Qué hace con Lucy?',
          o: [
            { t: 'La pone a producir desde la primera hora', bien: false, r: 'Es la forma más rápida de perderla en dos semanas: la gente renuncia de no saber qué hacer.' },
            { t: 'Día 1 recorrido y equipo; día 2 una sola tarea; día 3 su platillo con la ficha técnica enfrente', bien: true, r: 'Bien: tres días bien enseñados ahorran volver a contratar.' },
            { t: 'Le pide al cocinero cansado que la enseñe', bien: false, r: 'Delegar la enseñanza al que ya está cansado es casi garantía de que aprenda mal.' },
          ],
        },
      ],
    },
  ],

  // ── ¿Cómo abrir en regla? ───────────────────────────────────────────────
  regla: [
    {
      titulo: 'El local de la esquina',
      historia: 'Carmen encontró un local perfecto para su cocina económica. El dueño le pide firmar la renta hoy.',
      d: [
        {
          p: '¿Firma hoy?',
          o: [
            { t: 'Sí, antes de que se lo ganen', bien: false, r: 'Si el uso de suelo no permite vender alimentos ahí, no le dan la licencia aunque ya pagó renta y obra.' },
            { t: 'Primero confirma en el municipio que el uso de suelo permite vender alimentos', bien: true, r: 'Bien: el documento antes de firmar.' },
            { t: 'Sí: el local ya fue fonda antes, así que seguro se puede', bien: false, r: 'Los permisos del negocio anterior dan una pista, pero el trámite se hace a su nombre y puede no aplicar.' },
          ],
        },
        {
          p: '¿Por dónde empieza sus trámites?',
          o: [
            { t: 'Por la licencia municipal', bien: false, r: 'Sin saber si el uso de suelo lo permite, puede perder semanas.' },
            { t: 'Haciendo su lista en tres columnas: SAT e IMSS, salud y municipio', bien: true, r: 'Bien: ordena las tres ventanillas y no va y viene.' },
            { t: 'Por el permiso de anuncio del letrero', bien: false, r: 'El letrero es de lo último: primero lo que le deja abrir.' },
          ],
        },
        {
          p: 'El dueño anterior le ofrece prestarle su licencia de funcionamiento. ¿Le sirve?',
          o: [
            { t: 'Sí, es el mismo local', bien: false, r: 'La licencia debe estar a su nombre y en ese domicilio.' },
            { t: 'No: tiene que tramitar la suya', bien: true, r: 'Bien: un permiso de otro dueño no le sirve.' },
            { t: 'Sí, si le cambia el nombre a mano', bien: false, r: 'Eso no es válido y la expone a una clausura.' },
          ],
        },
      ],
    },
    {
      titulo: 'El SAT de Pepe',
      historia: 'Pepe va a abrir su primer negocio de comida como persona física. Nunca ha tenido RFC.',
      d: [
        {
          p: '¿Qué saca primero?',
          o: [
            { t: 'Su RFC con su CURP', bien: true, r: 'Bien: sin RFC no puede facturar, abrir cuenta de negocio ni sacar varios permisos.' },
            { t: 'La licencia municipal', bien: false, r: 'Varios permisos piden el RFC antes.' },
            { t: 'Nada, hasta que empiece a vender', bien: false, r: 'Lo que vende sin estar dado de alta también se declara, y se mete en problemas.' },
          ],
        },
        {
          p: 'Un amigo le dice que se ponga en el mismo régimen que él. ¿Qué hace?',
          o: [
            { t: 'Le hace caso, a él le funciona', bien: false, r: 'Las reglas cambian y su caso no es el de su amigo: elegir mal le cuesta todo el año.' },
            { t: 'Lo revisa con un contador con sus propios números', bien: true, r: 'Bien: compara RESICO contra actividad empresarial con sus cifras.' },
            { t: 'Elige el que tenga el nombre más fácil', bien: false, r: 'El régimen decide cuánto impuesto paga: no se elige al azar.' },
          ],
        },
        {
          p: 'Un mes casi no vendió. ¿Presenta su declaración?',
          o: [
            { t: 'No, si no vendió casi nada no hace falta', bien: false, r: 'Aunque sea poco, se presenta. Las atrasadas generan recargos y lo pueden sacar del RESICO.' },
            { t: 'Sí, a más tardar el 17 del mes siguiente, y guarda el acuse', bien: true, r: 'Bien: se presenta siempre.' },
            { t: 'La junta con la del siguiente mes', bien: false, r: 'Cada mes tiene su fecha: atrasarla genera recargos.' },
          ],
        },
      ],
    },
    {
      titulo: 'La inspección sanitaria',
      historia: 'A Luis le llega una visita de la autoridad sanitaria. Ya tiene su licencia municipal.',
      d: [
        {
          p: 'Le piden su aviso de funcionamiento. ¿Qué responde?',
          o: [
            { t: 'Enseña la licencia municipal: es lo mismo', bien: false, r: 'Son dos trámites distintos. La licencia no sustituye el aviso sanitario.' },
            { t: 'Enseña el acuse de su aviso de funcionamiento, que guarda en su carpeta', bien: true, r: 'Bien: el aviso es requisito para restaurantes, fondas y taquerías, y no cuesta.' },
            { t: 'Dice que se le olvidó en casa y lo trae otro día', bien: false, r: 'Si no lo presentó, la falta es real: guardarlo en la carpeta evita el problema.' },
          ],
        },
        {
          p: 'Protección civil va a revisar. ¿Qué tiene listo?',
          o: [
            { t: 'Extintores vigentes, salidas señalizadas, botiquín y gas revisado', bien: true, r: 'Bien: lo básico de una cocina con fuego y gas.' },
            { t: 'Nada, el local ya pasó otras revisiones', bien: false, r: 'Revisan su negocio, no el anterior.' },
            { t: 'Solo un extintor, aunque esté vencido', bien: false, r: 'Vencido no cuenta, y es de lo primero que revisan.' },
          ],
        },
        {
          p: '¿Cómo guarda sus permisos?',
          o: [
            { t: 'En una carpeta física y otra en el celular, con la fecha en que vence cada uno', bien: true, r: 'Bien: no se entera de que algo venció el día de la visita.' },
            { t: 'Donde caigan, ya los tiene', bien: false, r: 'Un permiso perdido o vencido le puede costar una clausura.' },
            { t: 'Solo en la memoria del contador', bien: false, r: 'Si el contador no está el día de la visita, no tiene nada que enseñar.' },
          ],
        },
      ],
    },
    {
      titulo: 'El primer trabajador y la cerveza',
      historia: 'Ana va a contratar a su primer ayudante y quiere vender cerveza con los alimentos.',
      d: [
        {
          p: '¿Cuándo saca su registro patronal en el IMSS?',
          o: [
            { t: 'Antes de que empiece su primer trabajador', bien: true, r: 'Bien: con el registro da de alta a cada persona antes de su primer día.' },
            { t: 'Cuando el ayudante pase la prueba', bien: false, r: 'La obligación empieza el primer día que trabaja.' },
            { t: 'Cuando tenga 5 trabajadores', bien: false, r: 'Desde el primero. Si se accidenta sin seguro, el costo es suyo.' },
          ],
        },
        {
          p: '¿Puede vender cerveza con su licencia de funcionamiento?',
          o: [
            { t: 'Sí, ya tiene licencia', bien: false, r: 'La venta de alcohol es un trámite aparte, y no todos los domicilios lo permiten.' },
            { t: 'Pregunta en su municipio por el permiso de alcoholes', bien: true, r: 'Bien: aunque sea cerveza con alimentos, lleva su propio permiso.' },
            { t: 'Sí, si solo la vende con comida', bien: false, r: 'Con o sin comida, necesita el permiso de alcoholes.' },
          ],
        },
        {
          p: 'Le piden factura. ¿Qué datos le pide al cliente?',
          o: [
            { t: 'Solo su RFC', bien: false, r: 'La factura sale mal y hay que rehacerla.' },
            { t: 'RFC, nombre o razón social, régimen fiscal, código postal y uso de la factura', bien: true, r: 'Bien: con eso la factura sale bien a la primera.' },
            { t: 'Ninguno: le da su ticket', bien: false, r: 'Pierde al cliente que la necesita para su trabajo.' },
          ],
        },
      ],
    },
  ],

  // ── ¿Cómo no quedarte sin dinero? ──────────────────────────────────────
  finanzas: [
    {
      titulo: 'El primer trimestre de Sofía',
      historia: 'Sofía abre en un mes. Sus gastos fijos son de $30,000 al mes y tiene $60,000 guardados.',
      d: [
        {
          p: '¿Cómo planea su dinero de los primeros meses?',
          o: [
            { t: 'Por mes: si al mes le alcanza, está bien', bien: false, r: 'Puede no ver que en la segunda semana no le alcanza para la nómina.' },
            { t: 'Por semana, 12 semanas, para ver cuál es la más apretada', bien: true, r: 'Bien: sabe cuánto efectivo necesita tener en la peor semana.' },
            { t: 'No planea: lo que entre, sale', bien: false, r: 'Se puede vender bien y quedarse sin efectivo: las cuentas llegan antes que las ventas.' },
          ],
        },
        {
          p: '¿Cuántos meses aguanta sin vender?',
          o: [
            { t: '2 meses ($60,000 entre $30,000)', bien: true, r: 'Bien: si tardaría más en llegar a su punto de equilibrio, tiene que ajustar antes de abrir.' },
            { t: 'Medio mes', bien: false, r: 'El cálculo es lo guardado entre los gastos fijos del mes: le salen 2.' },
            { t: 'Un año', bien: false, r: 'Sus $60,000 cubren 2 meses de gastos fijos, no 12.' },
          ],
        },
        {
          p: 'Ve una plancha nueva de $25,000. ¿La compra con su colchón?',
          o: [
            { t: 'Sí, se va a recuperar', bien: false, r: 'El colchón se le baja a menos de un mes, y los primeros meses casi nunca se vende lo esperado.' },
            { t: 'No: el colchón está separado y no se toca', bien: true, r: 'Bien: ese dinero decide si aguanta o cierra.' },
            { t: 'Sí, y ya verá cómo le hace', bien: false, r: 'Es justo como se cierran negocios que vendían bien.' },
          ],
        },
      ],
    },
    {
      titulo: 'El préstamo de Héctor',
      historia: 'Héctor lleva 3 meses vendiendo menos de lo que gasta. Le ofrecen un crédito con "mensualidad baja".',
      d: [
        {
          p: '¿Lo pide para tapar el hueco de cada mes?',
          o: [
            { t: 'Sí, así respira', bien: false, r: 'Si el negocio pierde cada mes, el préstamo solo aplaza el problema y lo hace más grande.' },
            { t: 'No: un préstamo es para algo que genere venta o ahorro', bien: true, r: 'Bien: primero tiene que arreglar por qué pierde.' },
            { t: 'Sí, y pide el doble por si acaso', bien: false, r: 'Más deuda sobre un negocio que pierde.' },
          ],
        },
        {
          p: 'Si algún día pide un crédito, ¿cómo compara opciones?',
          o: [
            { t: 'Por la mensualidad más baja', bien: false, r: 'La mensualidad baja puede esconder un pago total mucho más alto.' },
            { t: 'Por el CAT y el pago total, con al menos dos opciones', bien: true, r: 'Bien: el CAT incluye intereses, comisiones y otros cargos.' },
            { t: 'Por el banco que le quede más cerca', bien: false, r: 'La cercanía no dice cuánto le cuesta el crédito.' },
          ],
        },
        {
          p: '¿Cuándo sí cabe una mensualidad?',
          o: [
            { t: 'Cuando cabe con holgura en lo que le sobra después de gastos fijos y de pagarse', bien: true, r: 'Bien: la mensualidad se paga vendas o no.' },
            { t: 'Cuando vende bien un fin de semana', bien: false, r: 'Un buen fin de semana no es venta estable.' },
            { t: 'Siempre, el banco ya lo revisó', bien: false, r: 'El banco revisa si puede cobrarle, no si a él le conviene.' },
          ],
        },
      ],
    },
    {
      titulo: 'El sueldo de la dueña',
      historia: 'Paty saca dinero de la caja cada vez que lo necesita para su casa. Siente que el negocio gana mucho.',
      d: [
        {
          p: '¿Qué está mal?',
          o: [
            { t: 'Nada, el negocio es suyo', bien: false, r: 'Sin sueldo definido, el negocio parece ganar más de lo que gana y no sabe su punto de equilibrio real.' },
            { t: 'No se paga un sueldo fijo, así que no sabe si el negocio de verdad gana', bien: true, r: 'Bien: su sueldo es un gasto fijo más.' },
            { t: 'Que saca poco', bien: false, r: 'El problema no es cuánto, es que no está definido ni capturado.' },
          ],
        },
        {
          p: '¿Cómo define su sueldo?',
          o: [
            { t: 'Uno que cubra lo básico de su casa, capturado como gasto fijo', bien: true, r: 'Bien: así su punto de equilibrio es real.' },
            { t: 'Todo lo que sobre al final del mes', bien: false, r: 'Lo deja sin colchón para el negocio.' },
            { t: 'Lo mismo que ganaba en su empleo anterior, desde el primer mes', bien: false, r: 'Puede descapitalizar el negocio. Se empieza con lo básico.' },
          ],
        },
        {
          p: '¿Cuándo se sube el sueldo?',
          o: [
            { t: 'Cuando tres meses seguidos le sobre dinero después de todo', bien: true, r: 'Bien: con constancia, no con un buen mes.' },
            { t: 'En diciembre', bien: false, r: 'Diciembre suele ser buen mes, pero no dice si el negocio aguanta el aumento.' },
            { t: 'Cuando tenga un mes muy bueno', bien: false, r: 'Un mes bueno no es tendencia.' },
          ],
        },
      ],
    },
    {
      titulo: 'La revisión de cada mes',
      historia: 'Alberto vende bien pero nunca sabe si va ganando. Solo revisa sus números cuando ya no le alcanza.',
      d: [
        {
          p: '¿Qué hábito le falta?',
          o: [
            { t: 'Un día fijo al mes para revisar ventas, food cost, gastos fijos y caja', bien: true, r: 'Bien: los problemas de dinero avisan con tiempo si se miran a tiempo.' },
            { t: 'Revisar solo en diciembre', bien: false, r: 'Se entera demasiado tarde.' },
            { t: 'Contratar a alguien que lo haga sin decirle nada', bien: false, r: 'Las decisiones son suyas: tiene que ver los números.' },
          ],
        },
        {
          p: 'Su punto de equilibrio es de 60 clientes al día y abre 6 horas. ¿Qué meta le da a su equipo?',
          o: [
            { t: '10 clientes por hora', bien: true, r: 'Bien: 60 entre 6 horas. Así ve en el momento si va llegando.' },
            { t: '60 clientes al día y ya', bien: false, r: 'Se entera hasta la noche de que no llegó.' },
            { t: '1,800 al mes', bien: false, r: 'Mirar solo el mes avisa muy tarde.' },
          ],
        },
        {
          p: 'Subió el precio de sus insumos. ¿Qué revisa?',
          o: [
            { t: 'Su food cost con los precios actuales', bien: true, r: 'Bien: si no actualiza, cada platillo le deja menos sin que se dé cuenta.' },
            { t: 'Nada, ya hizo su costeo cuando abrió', bien: false, r: 'Ese costeo ya no es real con los precios de hoy.' },
            { t: 'Solo el precio del refresco', bien: false, r: 'Tiene que revisar todos los insumos que subieron.' },
          ],
        },
      ],
    },
  ],
  // ── Meta Ads para restaurantes ─────────────────────────────────────────
  metaads: [
    {
      "titulo": "Don Beto y su lona nueva",
      "historia": "Don Beto tiene una taquería y acaba de pagar una lona grande. Su sobrina le dice que mejor haga un anuncio en Facebook, pero él nunca ha anunciado.",
      "d": [
        {
          "p": "¿Qué le dice a Don Beto para que entienda la diferencia?",
          "o": [
            {
              "t": "Que con el anuncio puede escoger a quién llega y saber cuánto le costó cada cliente",
              "bien": true,
              "r": "Bien: eso es lo que la lona no puede hacer."
            },
            {
              "t": "Que el anuncio sale más barato que cualquier lona, siempre",
              "bien": false,
              "r": "No siempre. La ventaja no es el precio: es que puedes medirlo y apuntarlo."
            },
            {
              "t": "Que con un anuncio ya no necesita letrero",
              "bien": false,
              "r": "El letrero sigue sirviendo. El anuncio hace algo distinto: va a buscar a la gente."
            }
          ]
        },
        {
          "p": "Don Beto quiere que le escriban por WhatsApp. ¿Qué objetivo escoge?",
          "o": [
            {
              "t": "Interacción",
              "bien": true,
              "r": "Bien: es el objetivo para conseguir mensajes por WhatsApp, Messenger o Instagram."
            },
            {
              "t": "Tráfico",
              "bien": false,
              "r": "Tráfico trae clics, y un clic no es un mensaje."
            },
            {
              "t": "Promoción de aplicación",
              "bien": false,
              "r": "Ese es para apps, no para restaurantes."
            }
          ]
        },
        {
          "p": "¿Dónde decide Don Beto su zona y su presupuesto?",
          "o": [
            {
              "t": "En el conjunto de anuncios",
              "bien": true,
              "r": "Bien: ahí se pone a quién, dónde y cuánto."
            },
            {
              "t": "En la campaña",
              "bien": false,
              "r": "En la campaña se escoge el objetivo."
            },
            {
              "t": "En el anuncio",
              "bien": false,
              "r": "En el anuncio va la foto, el texto y el botón."
            }
          ]
        }
      ]
    },
    {
      "titulo": "La pizzería de Lupita",
      "historia": "Lupita abrió una pizzería en su colonia. Hace entregas hasta unos 4 km. Va a hacer su primer anuncio en el Administrador de anuncios.",
      "d": [
        {
          "p": "En Lugares dice México. ¿Qué hace?",
          "o": [
            {
              "t": "Pone la dirección de su pizzería con un radio de unos 4 km",
              "bien": true,
              "r": "Bien: es hasta donde llega a entregar."
            },
            {
              "t": "Lo deja en México para que llegue a más gente",
              "bien": false,
              "r": "Pagaría por gente que nunca podría pedirle."
            },
            {
              "t": "Pone toda su ciudad",
              "bien": false,
              "r": "Mucha gente quedaría fuera de su zona de entrega."
            }
          ]
        },
        {
          "p": "Lupita pone \"mujeres de 25 a 40\" en Sugerencias. ¿Qué pasa?",
          "o": [
            {
              "t": "Meta lo toma como pista y puede enseñarlo a otras personas",
              "bien": true,
              "r": "Bien: lo que está en Sugerencias no es una regla."
            },
            {
              "t": "Meta solo se lo enseña a mujeres de 25 a 40",
              "bien": false,
              "r": "Eso pasaría si fuera un control; la edad y el género en Sugerencias son pistas."
            },
            {
              "t": "Meta rechaza el anuncio",
              "bien": false,
              "r": "No pasa nada malo, solo es una pista."
            }
          ]
        },
        {
          "p": "¿Cuántos intereses agrega en Segmentación detallada?",
          "o": [
            {
              "t": "2 o 3 que tengan que ver con pizza",
              "bien": true,
              "r": "Bien: una pista clara ayuda; muchas la vuelven confusa."
            },
            {
              "t": "Todos los que encuentre",
              "bien": false,
              "r": "Con una zona chica, muchos intereses no ayudan."
            },
            {
              "t": "Ninguno, porque está prohibido",
              "bien": false,
              "r": "No está prohibido; son sugerencias que sí puede usar."
            }
          ]
        }
      ]
    },
    {
      "titulo": "El presupuesto de Toño",
      "historia": "Toño vende hamburguesas. Tiene $700 para su primera prueba de anuncios y quiere gastarlos bien.",
      "d": [
        {
          "p": "¿Cómo los reparte?",
          "o": [
            {
              "t": "$100 al día durante 7 días",
              "bien": true,
              "r": "Bien: el anuncio tiene días para aprender."
            },
            {
              "t": "$700 en un solo día",
              "bien": false,
              "r": "El anuncio no alcanza a aprender y se gasta rápido."
            },
            {
              "t": "$10 al día durante 70 días",
              "bien": false,
              "r": "Con tan poco, Meta casi no junta datos."
            }
          ]
        },
        {
          "p": "Al segundo día le llegaron pocos mensajes. ¿Qué hace?",
          "o": [
            {
              "t": "Espera: el anuncio está en aprendizaje",
              "bien": true,
              "r": "Bien: los primeros días los resultados suben y bajan."
            },
            {
              "t": "Cambia el público y la foto de inmediato",
              "bien": false,
              "r": "Cada cambio grande lo hace empezar otra vez."
            },
            {
              "t": "Lo borra y hace otro",
              "bien": false,
              "r": "Pierde lo que ya había aprendido."
            }
          ]
        },
        {
          "p": "Pasó la semana. Gastó $700 y le escribieron 28 personas. ¿Cuánto le costó cada mensaje?",
          "o": [
            {
              "t": "$25",
              "bien": true,
              "r": "Bien: $700 entre 28 mensajes."
            },
            {
              "t": "$28",
              "bien": false,
              "r": "Revisa la cuenta: es el gasto entre los mensajes."
            },
            {
              "t": "$7",
              "bien": false,
              "r": "Eso sería si hubiera gastado $196."
            }
          ]
        }
      ]
    },
    {
      "titulo": "Las ubicaciones de Carmen",
      "historia": "Carmen tiene una cafetería. En Ubicaciones ve muchísimas opciones prendidas y Meta le dice que mientras más deje, mejor.",
      "d": [
        {
          "p": "¿Qué ubicaciones deja para empezar?",
          "o": [
            {
              "t": "Feed de Facebook, Historias y Reels",
              "bien": true,
              "r": "Bien: es donde la gente ve comida y decide."
            },
            {
              "t": "Todas, como sugiere Meta",
              "bien": false,
              "r": "Su anuncio podría terminar en apps de juegos donde la gente toca por error."
            },
            {
              "t": "Solo Aplicaciones y sitios web",
              "bien": false,
              "r": "Ahí la gente no está buscando dónde comer."
            }
          ]
        },
        {
          "p": "Meta le baja la puntuación de la campaña. ¿Qué significa?",
          "o": [
            {
              "t": "Que Meta sugiere más ubicaciones; no es un error",
              "bien": true,
              "r": "Bien: es una sugerencia. Puede comprobarlo con una prueba A/B."
            },
            {
              "t": "Que el anuncio no se va a publicar",
              "bien": false,
              "r": "Sí se publica; la puntuación es solo una sugerencia."
            },
            {
              "t": "Que tiene que pagar más",
              "bien": false,
              "r": "La puntuación no cambia lo que paga."
            }
          ]
        },
        {
          "p": "¿Qué video usa para Historias y Reels?",
          "o": [
            {
              "t": "Uno vertical de pantalla completa, con la comida desde el primer segundo",
              "bien": true,
              "r": "Bien: así llena la pantalla y detiene el dedo."
            },
            {
              "t": "Uno horizontal con su logo al principio",
              "bien": false,
              "r": "Se ve chiquito y la gente se va antes de ver la comida."
            },
            {
              "t": "Una foto con mucho texto encima",
              "bien": false,
              "r": "Se lee mal y puede tener problemas en la revisión."
            }
          ]
        }
      ]
    },
    {
      "titulo": "El reporte de Memo",
      "historia": "Memo lleva un mes anunciando su taquería. En la tabla de resultados ve muchas columnas y no sabe cuáles mirar.",
      "d": [
        {
          "p": "¿Cuál columna le dice cuánto le costó cada mensaje?",
          "o": [
            {
              "t": "Costo por resultado",
              "bien": true,
              "r": "Bien: es el número más importante."
            },
            {
              "t": "Alcance",
              "bien": false,
              "r": "El alcance dice cuántas personas lo vieron, no cuánto costó cada mensaje."
            },
            {
              "t": "Impresiones",
              "bien": false,
              "r": "Las impresiones son cuántas veces se vio."
            }
          ]
        },
        {
          "p": "Gastó $3,000 en el mes y su libreta dice que compraron 40 clientes. ¿Cuánto le costó cada cliente?",
          "o": [
            {
              "t": "$75",
              "bien": true,
              "r": "Bien: $3,000 entre 40 clientes."
            },
            {
              "t": "$40",
              "bien": false,
              "r": "Revisa la cuenta: el gasto entre los clientes."
            },
            {
              "t": "No se puede saber",
              "bien": false,
              "r": "Sí se puede, porque Memo anotó cuántos compraron."
            }
          ]
        },
        {
          "p": "Su anuncio ganador ya le deja ganancia. ¿Cómo crece?",
          "o": [
            {
              "t": "Sube el presupuesto poco a poco y revisa el costo por cliente",
              "bien": true,
              "r": "Bien: así no rompe lo que ya funciona."
            },
            {
              "t": "Triplica el presupuesto de golpe",
              "bien": false,
              "r": "Meta puede volver a aprender y el costo sube."
            },
            {
              "t": "Lo deja igual para siempre",
              "bien": false,
              "r": "Si deja ganancia, vale la pena crecer con cuidado."
            }
          ]
        }
      ]
    }
  ],
  // ── ¿Cómo diseñar tu cocina? ─────────────────────────────────────────────
  diseno: [
    {
      titulo: 'La cocina nueva de Rosa',
      historia: 'Rosa va a abrir una fonda en un local de 4 × 3 m. Ya le ofrecieron equipos usados y quiere comprarlos esta semana.',
      d: [
        {
          p: '¿Qué hace antes de comprar?',
          o: [
            { t: 'Los compra y luego ve dónde caben', bien: false, r: 'Siempre falta un pasillo o sobra un equipo, y ya están pagados.' },
            { t: 'Dibuja su plano a escala con las medidas reales de cada equipo', bien: true, r: 'Bien: en papel un error se borra; en la cocina se paga.' },
            { t: 'Compra los más grandes por si acaso', bien: false, r: 'Le comen el pasillo y nadie usa el fondo de atrás.' },
          ],
        },
        {
          p: '¿Cómo acomoda las estaciones?',
          o: [
            { t: 'Donde vaya cabiendo cada equipo', bien: false, r: 'El cocinero termina cruzando la cocina varias veces en cada orden.' },
            { t: 'En orden: recibo, almacén, preparación, cocción, armado y pase', bien: true, r: 'Bien: la comida avanza siempre hacia adelante, sin regresarse.' },
            { t: 'La tarja de loza junto al pase, que ahí hay toma de agua', bien: false, r: 'Lo sucio cruza con lo que sale al cliente.' },
          ],
        },
        {
          p: 'Ya tiene el plano. ¿Qué hace antes de pagar?',
          o: [
            { t: 'Marca los equipos con cinta en el piso y camina su platillo más vendido', bien: true, r: 'Bien: ahí se ve lo que el papel no enseña.' },
            { t: 'Nada, el plano ya está', bien: false, r: 'El plano no le dice si la puerta del refrigerador estorba al pasar.' },
            { t: 'Le pregunta al vendedor si cabe', bien: false, r: 'El vendedor quiere vender: la medida la revisa ella.' },
          ],
        },
      ],
    },
    {
      titulo: 'El pasillo de Toño',
      historia: 'Toño tiene una taquería. Entre la línea y la mesa de enfrente le quedan 100 cm, y en la hora pico trabajan dos personas ahí.',
      d: [
        {
          p: '¿Le alcanza el pasillo?',
          o: [
            { t: 'Sí, cabe una persona', bien: false, r: 'Pero son dos que se cruzan con platos: necesitan unos 120 cm.' },
            { t: 'No: donde se cruzan dos personas se necesitan unos 120 cm', bien: true, r: 'Bien: con 100 cm chocan, se queman y tiran platos.' },
            { t: 'Sobra: 60 cm bastan', bien: false, r: '60 cm no alcanzan ni para una persona trabajando cómoda.' },
          ],
        },
        {
          p: 'Su refrigerador vertical abre hacia ese pasillo. ¿Qué revisa?',
          o: [
            { t: 'Nada, casi no lo abre', bien: false, r: 'En servicio se abre a cada rato y una puerta abierta se come unos 60 cm.' },
            { t: 'Mide el pasillo con la puerta abierta', bien: true, r: 'Bien: así ve que con la puerta abierta el paso queda tapado.' },
            { t: 'Lo deja y que se esperen', bien: false, r: 'Cada espera en hora pico es un cliente más tardado.' },
          ],
        },
        {
          p: '¿Cómo lo resuelve sin ampliar el local?',
          o: [
            { t: 'Cambia el refrigerador y la mesa por una mesa fría con cajones', bien: true, r: 'Bien: mesa y frío en el mismo lugar, y un cajón estorba menos que una puerta.' },
            { t: 'Pone otra mesa más para tener más superficie', bien: false, r: 'Le quita todavía más pasillo.' },
            { t: 'Le pide a los cocineros que tengan cuidado', bien: false, r: 'El cuidado no agranda el pasillo: el problema es el acomodo.' },
          ],
        },
      ],
    },
    {
      titulo: 'La freidora de Lupita',
      historia: 'Lupita va a vender papas y alitas. El único lugar con toma de gas libre está junto a la tarja.',
      d: [
        {
          p: '¿Pone ahí la freidora?',
          o: [
            { t: 'Sí, es donde está la toma', bien: false, r: 'El agua que salpica al aceite caliente lo hace saltar: es el accidente más grave de una cocina.' },
            { t: 'No: mueve la toma y pone la freidora lejos del agua', bien: true, r: 'Bien: mover una toma cuesta mucho menos que una quemadura.' },
            { t: 'Sí, pero con cuidado', bien: false, r: 'Una gota basta. El acomodo tiene que evitarlo, no el cuidado.' },
          ],
        },
        {
          p: 'Junto a la freidora queda la estufa de flama abierta. ¿Qué hace?',
          o: [
            { t: 'Las junta para ahorrar espacio', bien: false, r: 'Una flama junto al aceite lo puede encender.' },
            { t: 'Deja 40 cm entre las dos o pone una mampara de acero de al menos 20 cm de alto', bien: true, r: 'Bien: así la flama no alcanza el aceite.' },
            { t: 'Pone la freidora debajo de la estufa', bien: false, r: 'Eso no existe en ninguna cocina segura.' },
          ],
        },
        {
          p: '¿Cuánto debe medir la campana para plancha de 90, freidora de 40 y estufa de 60 cm?',
          o: [
            { t: '190 cm, lo mismo que los equipos', bien: false, r: 'El humo de las orillas se escapa: debe sobresalir 15 cm por lado.' },
            { t: 'Al menos 220 cm: 190 de equipos más 15 cm de cada lado', bien: true, r: 'Bien: y se redondea hacia arriba a la medida comercial.' },
            { t: '90 cm, solo sobre la plancha', bien: false, r: 'La freidora y la estufa también sacan grasa y humo.' },
          ],
        },
      ],
    },
    {
      titulo: 'La visita de salud de Martín',
      historia: 'A Martín le avisan que viene la verificación sanitaria. Su cocina tiene muros pintados, cajas en el piso y un refrigerador sin termómetro.',
      d: [
        {
          p: '¿Qué le pone a los muros de la cocina?',
          o: [
            { t: 'Otra mano de pintura', bien: false, r: 'La grasa se pega y la pintura se descarapela sobre la comida.' },
            { t: 'Azulejo blanco brillante, por lo menos donde salpica y completo detrás de la línea y la tarja', bien: true, r: 'Bien: se lava fácil y la mancha se ve el mismo día.' },
            { t: 'Madera para que se vea rústico', bien: false, r: 'La madera absorbe grasa y humedad: es lo contrario a lavable.' },
          ],
        },
        {
          p: '¿Qué hace con las cajas en el piso?',
          o: [
            { t: 'Las deja, así llegaron', bien: false, r: 'Traen tierra y plagas, y el piso no se puede lavar.' },
            { t: 'Pone estantes de metal con el primer nivel separado del piso y todo etiquetado con fecha', bien: true, r: 'Bien: se barre debajo y se usa primero lo más viejo.' },
            { t: 'Las sube encima del refrigerador', bien: false, r: 'Tapa la ventilación del equipo y no resuelve el orden.' },
          ],
        },
        {
          p: '¿A qué temperatura debe estar su refrigerador?',
          o: [
            { t: 'A 4 °C o menos, con termómetro (la norma marca máximo 7 °C)', bien: true, r: 'Bien: y el congelador a -18 °C.' },
            { t: 'A 10 °C, para que no se congele nada', bien: false, r: 'A 10 °C las bacterias crecen: está fuera de la norma.' },
            { t: 'Da igual mientras enfríe', bien: false, r: 'Sin termómetro no sabe si enfría: hay que medirlo.' },
          ],
        },
      ],
    },
  ],
};

/** Total de decisiones de una certificación. */
export function decisionesDe(cursoId: string): number {
  return (CASOS[cursoId] ?? []).reduce((a, c) => a + c.d.length, 0);
}
