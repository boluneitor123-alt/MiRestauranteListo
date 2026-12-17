// Los módulos de Mi Ruta y los cursos extendidos con sus tareas (const CATS).
// Desde la estructura aprobada el 17 dic 2026 este archivo ya es la fuente: se edita a mano.
// Si cambias el orden o quitas tareas, agrega la migración de llaves en MIGRACION_DE_LLAVES.

export type RouteTask = {
  /** Título exacto de la tarea. Es la llave de LESSONS y de las ilustraciones. */
  t: string;
  /** Pista corta que se ve bajo el título. */
  h: string;
  /** 1 si el proyecto de ejemplo la trae completada. */
  d?: number;
  /** Por qué importa. */
  why: string;
  /** Tu tarea de hoy. */
  n: string;
  /** Calculadora de Números que acompaña a la lección (acceso directo). */
  tool?: 'presupuesto' | 'fijos' | 'equilibrio';
  /** Formatos de negocio a los que no aplica: se marca "No aplica a tu formato" y no cuenta para el avance. */
  noAplica?: string[];
};

export type RouteModule = {
  id: string;
  /** Token de color del módulo, sin el prefijo --color-. */
  col: string;
  name: string;
  desc: string;
  /** true en los cuatro mini cursos con estrella. */
  course?: boolean;
  tasks: RouteTask[];
};

export const CATS: RouteModule[] = [
  {
    "id": "concepto",
    "col": "accent-500",
    "name": "Concepto",
    "desc": "Construye la idea central de tu negocio y conéctala con tu cliente ideal.",
    "tasks": [
      {
        "t": "Define el tipo de negocio",
        "h": "Puesto, para llevar, mesas o a domicilio.",
        "d": 1,
        "why": "El tipo de negocio define tu inversión, tu personal y tu ticket promedio. Cambiarlo más adelante resulta costoso.",
        "n": "Escribe en una frase qué vendes, a quién y en cuánto tiempo lo entregas."
      },
      {
        "t": "Identifica a tu cliente ideal",
        "h": "Edad, hábitos y motivaciones.",
        "d": 1,
        "why": "Con un cliente claro, el menú y los precios se deciden mucho más rápido.",
        "n": "Describe a tu cliente en 3 líneas: quién es, cuándo te visita y cuánto puede pagar."
      },
      {
        "t": "Crea tu propuesta de valor",
        "h": "¿Qué te hace único y diferente?",
        "d": 0,
        "why": "Es la razón por la que te eligen a ti y no al puesto de enfrente.",
        "n": "Completa la frase: \"Somos el único lugar de la zona donde…\"."
      },
      {
        "t": "Investiga a tu competencia",
        "h": "Conoce sus fortalezas y debilidades.",
        "d": 0,
        "why": "Sus precios marcan el techo de los tuyos y sus fallas son tu oportunidad.",
        "n": "Visita 5 negocios parecidos y anota precios, tiempos y qué te molestó."
      },
      {
        "t": "Valida tu concepto",
        "h": "Habla con al menos 10 clientes potenciales.",
        "d": 0,
        "why": "Validar antes de invertir es la forma más barata de afinar la idea.",
        "n": "Haz una degustación con 10 personas y pregunta cuánto pagarían."
      },
      {
        "t": "Ponle nombre a tu negocio",
        "h": "Fácil de decir y que no esté registrado.",
        "why": "El nombre va en tu letrero, tu menú, tus redes y tu ficha de Google. Cambiarlo después cuesta dinero y clientes que ya te ubicaban.",
        "n": "Escribe 3 nombres posibles y revisa que ninguno esté registrado ni en uso en tu ciudad."
      }
    ]
  },
  {
    "id": "numeros",
    "col": "accent-2-600",
    "name": "Números de arranque",
    "desc": "Cuánto necesitas, de dónde sale y cuánto tienes que vender para no perder.",
    "tasks": [
      {
        "t": "Cuánto necesitas para abrir",
        "h": "Tu presupuesto, concepto por concepto.",
        "why": "Sin un presupuesto escrito, el dinero se acaba a medio camino y el negocio abre incompleto o no abre.",
        "n": "Llena tu presupuesto de apertura en Números con una cotización real por concepto.",
        "tool": "presupuesto"
      },
      {
        "t": "De dónde sale el dinero",
        "h": "Ahorro, socio, préstamo o crédito.",
        "why": "Cada fuente de dinero trae un compromiso distinto: un socio quiere opinar y repartir ganancias, un préstamo se paga aunque no vendas.",
        "n": "Escribe cuánto pones tú, cuánto viene de cada fuente y qué te comprometes a dar a cambio."
      },
      {
        "t": "Separa tu dinero del negocio",
        "h": "Una cuenta solo para el negocio.",
        "why": "Si el dinero de la caja y el de tu casa se mezclan, nunca vas a saber si el negocio gana o pierde.",
        "n": "Abre o designa una cuenta solo para el negocio y decide cuánto te vas a pagar tú."
      },
      {
        "t": "Tus gastos fijos del mes",
        "h": "Lo que pagas vendas o no.",
        "why": "Los gastos fijos son la base de tu punto de equilibrio: si no los conoces, no sabes cuánto tienes que vender.",
        "n": "Captura tus gastos fijos en Números con cifras reales o cotizadas.",
        "tool": "fijos"
      },
      {
        "t": "Cuánto tienes que vender al día",
        "h": "Tu punto de equilibrio.",
        "why": "Te dice cuántos clientes necesitas cada día para no perder dinero y para ganar lo que quieres.",
        "n": "Revisa tu punto de equilibrio en Números y compáralo con los clientes que de verdad puedes atender.",
        "tool": "equilibrio"
      }
    ]
  },
  {
    "id": "local",
    "col": "accent-2-500",
    "name": "Local",
    "desc": "Elige dónde vas a abrir y con qué condiciones firmas.",
    "tasks": [
      {
        "t": "Define tu zona objetivo",
        "h": "Dónde vive o transita tu cliente.",
        "d": 1,
        "why": "La ubicación es la mitad del éxito en comida.",
        "n": "Elige 2 colonias y cuenta el flujo de gente en dos horarios distintos."
      },
      {
        "t": "Calcula los metros que necesitas",
        "h": "Cocina, servicio y almacén.",
        "d": 1,
        "why": "Rentar de más quema tu presupuesto cada mes.",
        "n": "Dibuja tu cocina mínima y suma el área de mesas que quieres.",
        "noAplica": [
          "puesto"
        ]
      },
      {
        "t": "Revisa uso de suelo",
        "h": "Que permita venta de alimentos.",
        "d": 0,
        "why": "El uso de suelo compatible es la base de todos los permisos.",
        "n": "Verifica el uso de suelo del predio con tu municipio."
      },
      {
        "t": "Visita al menos 5 locales",
        "h": "Compara renta, flujo y estado.",
        "d": 0,
        "why": "El primer local casi nunca es el mejor.",
        "n": "Llena una tabla con renta, metros, flujo y qué obra necesita cada uno.",
        "noAplica": [
          "puesto"
        ]
      },
      {
        "t": "Negocia renta y depósito",
        "h": "Meses de gracia y garantía.",
        "d": 0,
        "why": "Un mes de gracia para obra puede salvarte el arranque.",
        "n": "Pide 1 o 2 meses de gracia para adecuaciones antes de firmar.",
        "noAplica": [
          "puesto"
        ]
      },
      {
        "t": "Revisa el contrato antes de firmar",
        "h": "Plazo, aumentos y depósito.",
        "why": "Un contrato mal revisado te puede obligar a pagar renta aunque cierres, o dejarte sin las mejoras que pagaste.",
        "n": "Lee el contrato con esta lista: plazo, aumentos, depósito, reparaciones y salida anticipada.",
        "noAplica": [
          "puesto"
        ]
      }
    ]
  },
  {
    "id": "permisos",
    "col": "accent-900",
    "name": "Permisos",
    "desc": "Abre en regla. Va primero en esta etapa porque los trámites tardan.",
    "tasks": [
      {
        "t": "Aviso de funcionamiento",
        "h": "Trámite sanitario básico.",
        "d": 1,
        "why": "Es el permiso base para vender alimentos.",
        "n": "Reúne comprobante de domicilio, identificación y RFC."
      },
      {
        "t": "Licencia municipal",
        "h": "Según tu municipio.",
        "d": 0,
        "why": "La licencia protege la inversión que ya hiciste.",
        "n": "Pregunta requisitos en la ventanilla de tu municipio."
      },
      {
        "t": "Protección civil",
        "h": "Extintores y salidas.",
        "d": 0,
        "why": "Es requisito y también protege a tu gente y a tus clientes.",
        "n": "Cotiza extintores, señalización y capacitación básica."
      },
      {
        "t": "Alta en el SAT",
        "h": "Régimen y facturación.",
        "d": 0,
        "why": "Sin alta fiscal no puedes facturar ni deducir compras.",
        "n": "Elige régimen con tu contador y da de alta actividades."
      }
    ]
  },
  {
    "id": "menu",
    "col": "accent-700",
    "name": "Menú",
    "desc": "Arma una carta corta, rentable y fácil de operar.",
    "tasks": [
      {
        "t": "Elige tus 10 platillos estrella",
        "h": "Los que te van a distinguir.",
        "d": 1,
        "why": "El 80% de tu venta vendrá de pocos platillos.",
        "n": "Selecciona 10 y márcalos para costear primero."
      },
      {
        "t": "Define porciones estándar",
        "h": "Gramos y piezas exactas.",
        "d": 1,
        "why": "Con porción fija tu costeo se sostiene mes con mes.",
        "n": "Pesa cada ingrediente de tus platillos estrella."
      },
      {
        "t": "Diseña la carta",
        "h": "Orden, nombres y precios.",
        "d": 0,
        "why": "El orden de la carta empuja los platillos que más te dejan.",
        "n": "Coloca tus platillos de mayor margen arriba y a la derecha."
      }
    ]
  },
  {
    "id": "costeo",
    "col": "accent-2-700",
    "name": "Costeo",
    "desc": "Sabe exactamente cuánto cuesta y cuánto deja cada platillo.",
    "tasks": [
      {
        "t": "Costea 10 platillos",
        "h": "Empieza por los estrella.",
        "d": 0,
        "why": "Con costeo tus precios dejan de ser estimados y el margen queda a la vista.",
        "n": "Abre el Costeador y registra tus 10 platillos estrella."
      },
      {
        "t": "Define tu food cost objetivo",
        "h": "Idealmente 28% a 32%.",
        "d": 0,
        "why": "El food cost objetivo es tu regla para aceptar o rechazar un precio.",
        "n": "Fija tu meta y revisa qué platillos se salen."
      },
      {
        "t": "Fija precios y tu ticket promedio",
        "h": "Precio con base en costo y mercado.",
        "d": 0,
        "why": "El precio debe cubrir costo, gasto fijo y utilidad, no solo el insumo.",
        "n": "Ajusta precios de los platillos en amarillo y rojo.",
        "tool": "equilibrio"
      },
      {
        "t": "Revisa márgenes cada mes",
        "h": "Los insumos se mueven.",
        "d": 0,
        "why": "Revisar cada mes mantiene la utilidad en su lugar cuando suben los insumos.",
        "n": "Agenda una revisión mensual de costos."
      }
    ]
  },
  {
    "id": "equipamiento",
    "col": "accent-600",
    "name": "Equipamiento",
    "desc": "Compra solo el equipo que tu menú realmente necesita.",
    "tasks": [
      {
        "t": "Lista tu equipo mínimo",
        "h": "Sin extras que no vas a usar.",
        "d": 1,
        "why": "Conviene reservar capital de trabajo antes de sumar equipo opcional.",
        "n": "Marca cada equipo como indispensable o deseable."
      },
      {
        "t": "Cotiza la cocina básica",
        "h": "3 proveedores distintos.",
        "d": 1,
        "why": "La diferencia entre cotizaciones suele ser de 20% o más.",
        "n": "Consigue 3 cotizaciones formales de tu línea caliente."
      },
      {
        "t": "Cotiza refrigeración",
        "h": "Cámara, congelador o refris.",
        "d": 0,
        "why": "Refrigeración bien calculada te ahorra merma diaria.",
        "n": "Calcula litros necesarios según tus compras semanales."
      },
      {
        "t": "Define tu espacio de servicio",
        "h": "Mesas, mostrador o zona de entrega.",
        "d": 0,
        "why": "El espacio de servicio depende de tu formato: mesas y barra si el cliente se queda, mostrador si se lleva, una zona de entrega a repartidores si es dark kitchen.",
        "n": "Dibuja tu espacio de servicio según tu formato y lista lo que necesitas comprar."
      }
    ]
  },
  {
    "id": "proveedores",
    "col": "accent-800",
    "name": "Proveedores",
    "desc": "Asegura insumos estables al precio con el que costeaste.",
    "tasks": [
      {
        "t": "Lista tus insumos clave",
        "h": "Los 10 que mueven tu costo.",
        "d": 0,
        "why": "Pocos insumos concentran casi todo tu costo de alimentos.",
        "n": "Ordena tus insumos por gasto mensual estimado."
      },
      {
        "t": "Cotiza 3 proveedores por insumo",
        "h": "Compara precio y entrega.",
        "d": 0,
        "why": "Tener alternativas te da poder de negociación.",
        "n": "Arma una tabla comparativa por insumo."
      },
      {
        "t": "Negocia crédito o descuento",
        "h": "Pago a 8 o 15 días.",
        "d": 0,
        "why": "El crédito de proveedor es el financiamiento más barato que existe.",
        "n": "Pide precios por volumen y crédito a 15 días."
      },
      {
        "t": "Define días de entrega",
        "h": "Y quién recibe la mercancía.",
        "d": 0,
        "why": "Entregas ordenadas evitan faltantes en plena venta.",
        "n": "Fija dos días de recepción fijos por semana."
      }
    ]
  },
  {
    "id": "cocina",
    "col": "accent-2-800",
    "name": "Cocina segura",
    "desc": "Lo que evita enfermar a un cliente y una clausura.",
    "tasks": [
      {
        "t": "Manejo higiénico de alimentos",
        "h": "Lo básico de la norma de higiene.",
        "why": "Un cliente enfermo te puede costar el negocio, y la autoridad sanitaria revisa esto en sus visitas.",
        "n": "Escribe 5 reglas de higiene para tu cocina y pégalas donde todos las vean."
      },
      {
        "t": "Temperaturas que no se negocian",
        "h": "Frío, calor y recalentado.",
        "why": "Las bacterias crecen rápido en la comida que se queda tibia. Controlar temperaturas es la forma más barata de no enfermar a nadie.",
        "n": "Consigue un termómetro de cocina y anota la temperatura de tu refri y tu congelador dos veces al día."
      },
      {
        "t": "Limpieza diaria y control de plagas",
        "h": "Tu rutina y cada cuándo fumigar.",
        "why": "Una plaga a la vista de un cliente o de un inspector puede cerrarte más rápido que cualquier mala reseña.",
        "n": "Arma tu lista de limpieza de apertura, durante el servicio y cierre."
      },
      {
        "t": "Etiqueta y rota tu inventario",
        "h": "Lo primero que entra es lo primero que sale.",
        "why": "Rotar el inventario reduce la merma y evita servir algo que ya no está bien.",
        "n": "Etiqueta hoy todo lo que tienes guardado con nombre y fecha."
      }
    ]
  },
  {
    "id": "personal",
    "col": "accent-2-800",
    "name": "Personal",
    "desc": "Define con cuánta gente abres sin ahogar tu nómina.",
    "tasks": [
      {
        "t": "Define puestos iniciales",
        "h": "Quién hace qué en el turno.",
        "d": 1,
        "why": "Ajustar la plantilla al inicio es la decisión de nómina más rentable.",
        "n": "Escribe el organigrama de tu primer mes."
      },
      {
        "t": "Calcula tu nómina mensual",
        "h": "Sueldos más prestaciones.",
        "d": 0,
        "why": "La nómina suele ser tu segundo gasto fijo más grande.",
        "n": "Suma sueldos + IMSS + prestaciones y llévalo a Gastos fijos."
      },
      {
        "t": "Define turnos",
        "h": "Cubre tus horas pico.",
        "d": 0,
        "why": "Los turnos alineados a tus picos te dan manos cuando más se necesitan.",
        "n": "Grafica tu venta por hora esperada y asigna personal ahí."
      }
    ]
  },
  {
    "id": "operacion",
    "col": "accent-700",
    "name": "Operación diaria",
    "desc": "Lo que haces todos los días para que no se fugue el dinero.",
    "tasks": [
      {
        "t": "Cómo vas a cobrar",
        "h": "Efectivo, tarjeta y transferencia.",
        "why": "Si no aceptas tarjeta o transferencia pierdes ventas; si las aceptas sin conocer las comisiones, pierdes margen.",
        "n": "Elige cómo vas a cobrar y anota cuánto te cuesta cada forma de pago."
      },
      {
        "t": "Haz tu corte de caja",
        "h": "Cuadra lo vendido con lo que hay.",
        "why": "El corte diario es la forma más sencilla de saber si el dinero se está fugando.",
        "n": "Haz tu primer corte: cuenta lo que hay en caja y compáralo con lo vendido."
      },
      {
        "t": "Inventario semanal y merma",
        "h": "Cuenta, anota y encuentra la fuga.",
        "why": "La merma es dinero que se va a la basura, y casi nadie la mide.",
        "n": "Cuenta tus 10 insumos más caros y anota lo que se tiró esta semana."
      },
      {
        "t": "Atiende una queja sin perder al cliente",
        "h": "Qué decir y qué hacer en el momento.",
        "why": "Un cliente que se queja y sale bien atendido muchas veces regresa; uno que se va molesto se lo cuenta a otros.",
        "n": "Escribe cómo va a responder tu equipo ante una queja y practícalo una vez."
      }
    ]
  },
  {
    "id": "marketing",
    "col": "accent-2-600",
    "name": "Marketing de apertura",
    "desc": "Que el día uno haya gente, no solo cortina abierta.",
    "tasks": [
      {
        "t": "Define tu promoción de apertura",
        "h": "Rentable, no regalada.",
        "d": 0,
        "why": "Costear la promo antes de anunciarla te asegura que siga dejando utilidad.",
        "n": "Calcula el food cost de la promo antes de anunciarla."
      },
      {
        "t": "Consigue 3 aliados locales",
        "h": "Negocios vecinos.",
        "d": 0,
        "why": "Los vecinos son tus primeros clientes frecuentes.",
        "n": "Ofrece una degustación a 3 negocios de la cuadra."
      },
      {
        "t": "Haz que tu cliente regrese",
        "h": "El cliente que ya vino es el más barato.",
        "why": "Conseguir un cliente nuevo cuesta anuncios y promociones; el que ya te conoce solo necesita un motivo para volver.",
        "n": "Decide qué premio le das a un cliente por regresar y cómo le vas a recordar que existes."
      }
    ]
  },
  {
    "id": "apertura",
    "col": "accent-2-900",
    "name": "Apertura",
    "desc": "Ensaya antes del día uno para que nada te tome por sorpresa.",
    "tasks": [
      {
        "t": "Prueba de cocina",
        "h": "Tiempos y estándar.",
        "d": 1,
        "why": "Los tiempos de cocina definen cuántos clientes puedes atender.",
        "n": "Cronometra cada platillo en condiciones reales."
      },
      {
        "t": "Simulacro de servicio",
        "h": "Con amigos y familia.",
        "d": 0,
        "why": "Detectas cuellos de botella sin arriesgar reputación.",
        "n": "Invita a 20 personas y opera como si fuera día normal."
      },
      {
        "t": "Define tu fecha de apertura",
        "h": "Con permisos en mano.",
        "d": 0,
        "why": "Abrir con permisos y equipo listos sale mejor que adelantar la fecha.",
        "n": "Fija la fecha y cuenta hacia atrás las tareas críticas."
      },
      {
        "t": "Checklist del día 1",
        "h": "Insumos, gente y caja.",
        "d": 0,
        "why": "El día uno se olvidan cosas básicas, como el cambio en caja.",
        "n": "Imprime tu checklist y asígnale un responsable a cada punto."
      }
    ]
  },
  {
    "id": "primeros30",
    "col": "accent-600",
    "name": "Tus primeros 30 días",
    "desc": "Qué medir y cómo ajustar cuando ya abriste.",
    "tasks": [
      {
        "t": "Anota tus ventas cada día",
        "h": "Qué se vendió, a qué hora y cuánto.",
        "why": "Sin el registro diario, en un mes vas a decidir por corazonada.",
        "n": "Hoy, al cerrar, anota la venta total, cuántos tickets hubo y los 3 platillos más vendidos."
      },
      {
        "t": "Revisa tu semana",
        "h": "Qué jala y qué sobra.",
        "why": "La revisión semanal convierte tus notas en decisiones.",
        "n": "Revisa tus ventas de la semana y escribe una cosa que vas a cambiar."
      },
      {
        "t": "Ajusta menú y horario con datos",
        "h": "Cambia lo que dicen los números.",
        "why": "Los primeros ajustes deciden si el negocio despega; hechos con datos, no se pierde lo que sí funciona.",
        "n": "Elige un cambio de menú u horario, hazlo y mide una semana completa."
      },
      {
        "t": "Qué hacer si no vende",
        "h": "Las primeras palancas antes de bajar precios.",
        "why": "Bajar precios es lo primero que se intenta y casi siempre lo que más daña. Hay que revisar en orden.",
        "n": "Revisa en orden: que te encuentren, que te prueben y que regresen. Escribe dónde está tu falla."
      }
    ]
  },
  {
    "id": "ventas",
    "col": "text",
    "name": "¿Cómo lo venderás?",
    "desc": "Tu curso extendido de Meta Ads, todo desde el celular. Es el módulo al que vas a volver cada semana.",
    "course": true,
    "tasks": [
      {
        "t": "Prepara tu página de Facebook e Instagram",
        "h": "La base de todo anuncio.",
        "d": 1,
        "why": "Meta no deja anunciar sin una página, y es lo primero que revisa quien ve tu anuncio.",
        "n": "Crea la página, conéctala con Instagram y sube tu foto de portada."
      },
      {
        "t": "Toma las 9 fotos que sí venden",
        "h": "Con tu celular, sin fotógrafo.",
        "d": 1,
        "why": "La foto decide si alguien se detiene. Pesa más que el texto y que el presupuesto.",
        "n": "Junta 9 fotos: 3 de platillo, 3 de local y 3 de proceso."
      },
      {
        "t": "Instala el Administrador de anuncios",
        "h": "La app gratuita de Meta.",
        "d": 1,
        "why": "Desde ahí controlas presupuesto y resultados; el botón Promocionar te deja a ciegas.",
        "n": "Descarga la app, entra con tu cuenta y ubica el botón Crear."
      },
      {
        "t": "Tu primer anuncio: 3 km a la redonda",
        "h": "El anuncio que todos deben correr.",
        "d": 1,
        "why": "Tus clientes viven o trabajan cerca. Anunciar lejos gasta dinero en gente que nunca irá.",
        "n": "Crea un anuncio de alcance con radio de 3 km alrededor de tu negocio."
      },
      {
        "t": "Define cuánto invertir al día",
        "h": "Empieza chico, sube con datos.",
        "d": 1,
        "why": "Con presupuesto claro pruebas sin arriesgar y sabes cuánto te cuesta cada cliente.",
        "n": "Fija tu presupuesto diario y el número de días de la primera prueba."
      },
      {
        "t": "Escribe el texto que hace que vengan",
        "h": "Tres líneas y una dirección.",
        "d": 1,
        "why": "El texto no vende el platillo: quita las dudas que impiden venir.",
        "n": "Escribe tus tres líneas con la fórmula antojo, razón y cómo llegar."
      },
      {
        "t": "Lee tus resultados sin volverte loco",
        "h": "Solo tres números importan.",
        "d": 1,
        "why": "El panel muestra veinte métricas y solo tres deciden si el anuncio sirve.",
        "n": "Revisa alcance, costo por resultado y mensajes recibidos."
      },
      {
        "t": "Contesta y convierte en WhatsApp",
        "h": "El anuncio no cierra la venta.",
        "d": 1,
        "why": "La mayoría de los clientes se pierde entre el comentario y la respuesta.",
        "n": "Deja listas tus tres respuestas guardadas de WhatsApp."
      },
      {
        "t": "Repite lo que funcionó",
        "h": "Tu rutina semanal de 20 minutos.",
        "d": 0,
        "why": "Anunciar una vez no sirve. La constancia barata gana a la campaña grande.",
        "n": "Agenda 20 minutos cada lunes para revisar y repetir el mejor anuncio."
      }
    ]
  },
  {
    "id": "maps",
    "col": "accent-700",
    "name": "¿Cómo serás el #1 en Google Maps?",
    "desc": "Tu curso extendido para llegar a 4.8–5.0 estrellas y aparecer primero cuando alguien busque comida en tu zona.",
    "course": true,
    "tasks": [
      {
        "t": "Reclama tu Perfil de Empresa",
        "h": "El paso que casi nadie completa bien.",
        "d": 1,
        "why": "Sin perfil verificado no apareces en el mapa, y el mapa trae más clientes nuevos que cualquier anuncio pagado.",
        "n": "Crea o reclama tu ficha y elige la categoría exacta de tu giro."
      },
      {
        "t": "Llena tu perfil al 100%",
        "h": "Google premia las fichas completas.",
        "d": 1,
        "why": "Google muestra primero las fichas completas. Cada campo vacío te baja posiciones frente a un vecino que sí lo llenó.",
        "n": "Completa los 12 campos de tu ficha, incluidos atributos y servicios."
      },
      {
        "t": "Sube las fotos que te posicionan",
        "h": "Cuántas, de qué y cada cuándo.",
        "d": 1,
        "why": "Las fichas con más de 20 fotos reciben muchas más solicitudes de indicaciones y llamadas que las que tienen tres.",
        "n": "Sube 20 fotos en el orden que te indicamos y agenda 3 nuevas por semana."
      },
      {
        "t": "Escribe tu descripción y tus servicios",
        "h": "Con las palabras que la gente busca.",
        "d": 1,
        "why": "Google lee tu texto para decidir en qué búsquedas apareces. Las palabras que usa tu cliente son las que te traen.",
        "n": "Escribe tus 750 caracteres con las búsquedas reales de tu zona."
      },
      {
        "t": "Carga tu menú y tus productos",
        "h": "Con precios y fotos por platillo.",
        "d": 1,
        "why": "Un menú cargado en la ficha resuelve la duda del precio antes de que el cliente se vaya a buscar otra opción.",
        "n": "Da de alta tus 10 platillos estrella con foto, descripción y precio."
      },
      {
        "t": "Aprende a detectar al cliente satisfecho",
        "h": "El momento exacto para pedir la reseña.",
        "d": 1,
        "why": "La reseña se pide en el momento del gusto, no en la puerta. Detectar ese momento es toda la técnica.",
        "n": "Aprende las 5 señales y practica identificarlas en un turno."
      },
      {
        "t": "Crea tu QR de reseñas",
        "h": "Gratis y en 10 minutos.",
        "d": 1,
        "why": "Un enlace directo al formulario de reseña convierte muchísimo más que pedirle a alguien que te busque en Google.",
        "n": "Genera tu enlace corto, conviértelo en QR e imprímelo."
      },
      {
        "t": "Coloca el QR donde sí funciona",
        "h": "Cinco lugares, uno gana.",
        "d": 1,
        "why": "El mismo QR en la mesa o en el ticket da resultados muy distintos. La colocación es la mitad del resultado.",
        "n": "Coloca tu QR en los 5 puntos y mide cuál trae más reseñas."
      },
      {
        "t": "Enseña a tu equipo la frase exacta",
        "h": "Ocho palabras, sin presionar.",
        "d": 1,
        "why": "Si cada quien lo pide como puede, casi nadie lo pide. Con un guion corto todos lo hacen igual.",
        "n": "Entrena a tu equipo con el guion y ensáyalo en dos turnos."
      },
      {
        "t": "Responde todas las reseñas",
        "h": "Las buenas y las malas.",
        "d": 0,
        "why": "Responder es señal de actividad para Google y de respeto para quien lee. Una mala reseña bien contestada vende más que diez buenas sin responder.",
        "n": "Contesta las reseñas pendientes usando las plantillas."
      },
      {
        "t": "Publica novedades cada semana",
        "h": "20 minutos, mismo día.",
        "d": 0,
        "why": "Las publicaciones mantienen tu ficha activa, y Google favorece los perfiles que se actualizan.",
        "n": "Programa una publicación semanal con foto y oferta."
      },
      {
        "t": "Mide y sube de nivel",
        "h": "Tres números de tu ficha.",
        "d": 0,
        "why": "Tu ficha te dice cuánta gente te buscó, pidió indicaciones y llamó. Con eso sabes si vas subiendo.",
        "n": "Revisa tus estadísticas y fija tu meta de reseñas del mes."
      }
    ]
  },
  {
    "id": "delivery",
    "col": "accent-2-800",
    "name": "¿Cuánto ganas de verdad en Rappi y UberEats?",
    "desc": "Tu curso extendido: te doy de alta paso a paso en cada app y te enseño a calcular lo que te queda después de la comisión. Es donde más gente pierde dinero sin darse cuenta.",
    "course": true,
    "tasks": [
      {
        "t": "Decide si el delivery te conviene",
        "h": "Antes de firmar nada.",
        "d": 1,
        "why": "Las apps cobran entre 25% y 30% de cada venta. Si tu platillo ya trae food cost alto, en la app pierdes dinero en cada pedido.",
        "n": "Corre la calculadora con tu platillo más vendido y mira qué te queda."
      },
      {
        "t": "Reúne tus papeles para el alta",
        "h": "Todo en una carpeta del celular.",
        "d": 1,
        "why": "El alta se atora casi siempre por un documento faltante. Tenerlos juntos convierte tres semanas en tres días.",
        "n": "Junta RFC, constancia fiscal, INE, CLABE y comprobante de domicilio."
      },
      {
        "t": "Date de alta en Rappi paso a paso",
        "h": "Desde el celular, sin intermediarios.",
        "d": 1,
        "why": "Hay gente que cobra por darte de alta. Es gratis y lo haces tú en media hora.",
        "n": "Entra al portal de aliados, llena el formulario y sube tus documentos."
      },
      {
        "t": "Date de alta en UberEats y DiDi Food",
        "h": "Las otras dos que valen.",
        "d": 1,
        "why": "Estar en dos apps duplica tu alcance sin duplicar tu trabajo: es la misma cocina y la misma carta.",
        "n": "Repite el alta en las otras dos plataformas con los mismos papeles."
      },
      {
        "t": "Negocia tu comisión antes de firmar",
        "h": "Sí se puede, casi nadie lo intenta.",
        "d": 1,
        "why": "La comisión no es fija. Según tu categoría y volumen puedes bajarla varios puntos, y cada punto es dinero cada mes.",
        "n": "Pide por escrito tu porcentaje y pregunta por planes de menor comisión."
      },
      {
        "t": "Calcula tu precio de delivery",
        "h": "No es el mismo del local.",
        "d": 1,
        "why": "Vender al mismo precio dentro y en la app es regalar la comisión. El precio de app se calcula al revés.",
        "n": "Usa la calculadora y fija el precio de app de tus 5 platillos más vendidos."
      },
      {
        "t": "Decide qué platillos NO van en la app",
        "h": "La mitad de tu carta no debe ir.",
        "d": 1,
        "why": "Los platillos de food cost alto o que llegan mal a domicilio te queman dinero y reputación al mismo tiempo.",
        "n": "Saca de la app los de food cost arriba de 35% y los que no viajan bien."
      },
      {
        "t": "Costea tu empaque de verdad",
        "h": "El costo que nadie suma.",
        "d": 1,
        "why": "Envase, tapa, bolsa, servilletas y cubiertos suman entre $8 y $22 por pedido. Casi nadie lo mete al costo.",
        "n": "Pesa y cotiza tu empaque completo y súbelo al Costeador."
      },
      {
        "t": "Arma tu carta digital con fotos",
        "h": "En la app, la foto ES el mesero.",
        "d": 1,
        "why": "En una app nadie te pregunta qué recomiendas. La foto y el nombre deciden solos.",
        "n": "Sube foto a cada platillo con fondo limpio y descripción de una línea."
      },
      {
        "t": "Configura horario, zona y tiempos",
        "h": "Lo que más califican los clientes.",
        "d": 1,
        "why": "Prometer 20 minutos y tardar 45 te baja la calificación, y la app castiga con menos visibilidad.",
        "n": "Pon tiempos reales de cocina y cierra la tienda cuando no puedas surtir."
      },
      {
        "t": "Entiende las promociones y quién las paga",
        "h": "El 2x1 sale de tu bolsa.",
        "d": 1,
        "why": "Las apps ofrecen promociones que suenan a favor, pero el descuento lo absorbes tú además de la comisión.",
        "n": "Antes de aceptar una promoción, corre el número con la calculadora."
      },
      {
        "t": "Lee tu estado de cuenta y reclama",
        "h": "Los cobros mal aplicados existen.",
        "d": 0,
        "why": "Entre comisiones, cancelaciones y ajustes se cuelan cargos que no te tocan. Nadie te los devuelve si no reclamas.",
        "n": "Revisa tu depósito semanal contra tus pedidos y reclama diferencias."
      },
      {
        "t": "Empuja el pedido directo por WhatsApp",
        "h": "Tu margen sin comisión.",
        "d": 0,
        "why": "El mismo cliente que te pide por app te puede pedir directo. Ahí te queda todo.",
        "n": "Mete un volante con tu WhatsApp en cada pedido de la app."
      },
      {
        "t": "Revisa cada mes si sigue conviniendo",
        "h": "Una hoja, cinco minutos.",
        "d": 0,
        "why": "El delivery conviene o no según tus números de ese mes, no según lo que decidiste al principio.",
        "n": "Cada mes compara tu utilidad de app contra la de mostrador."
      }
    ]
  },
  {
    "id": "contratar",
    "col": "accent-800",
    "name": "¿Cómo contratar a mi primer trabajador?",
    "desc": "Tu curso extendido para contratar sin equivocarte: dónde publicar, qué pedir, cómo filtrar y cómo enseñarle en su primera semana. La primera contratación marca a todas las que siguen.",
    "course": true,
    "tasks": [
      {
        "t": "Define el puesto antes de buscar",
        "h": "Una hoja, cinco renglones.",
        "d": 1,
        "why": "Si no sabes exactamente qué va a hacer, vas a contratar a la primera persona que te caiga bien y a los quince días vas a estar buscando de nuevo.",
        "n": "Escribe el puesto: qué hace, horario, sueldo y a quién le reporta."
      },
      {
        "t": "Pon tus tres filtros obligatorios",
        "h": "Los que no se negocian.",
        "d": 1,
        "why": "Sin filtros vas a entrevistar a veinte personas y a contratar mal. Con estos tres, de veinte te quedan cinco y las cinco sirven.",
        "n": "Fija los tres: 6 meses de cocina, vivir a 5 km y traer solicitud llena."
      },
      {
        "t": "Publica en los grupos de bolsa de trabajo",
        "h": "Facebook, gratis, mismo día.",
        "d": 1,
        "why": "Los grupos de empleo de tu zona te traen candidatos que ya viven cerca. Es el canal más rápido y no cuesta nada.",
        "n": "Publica tu vacante en 5 grupos de bolsa de trabajo de tu ciudad."
      },
      {
        "t": "Pide la solicitud de empleo de papelería",
        "h": "La de $5, llenada a mano.",
        "d": 1,
        "why": "La solicitud llena a mano te dice más que una entrevista: si la trae completa y legible, ya te habló de cómo va a trabajar.",
        "n": "Pide solicitud llena con foto y comprobante de domicilio."
      },
      {
        "t": "Verifica que viva a 5 km",
        "h": "El filtro que casi nadie aplica.",
        "d": 1,
        "why": "El que vive lejos llega tarde, gasta más de lo que gana en pasajes y renuncia al mes. No es su culpa: es distancia.",
        "n": "Revisa su domicilio en el mapa y mide la distancia real a tu local."
      },
      {
        "t": "Confirma sus 6 meses de cocina",
        "h": "Con una llamada de tres minutos.",
        "d": 1,
        "why": "Todo el mundo pone experiencia en la solicitud. La llamada al trabajo anterior es lo que la vuelve cierta.",
        "n": "Llama a su último trabajo y pregunta las tres cosas del guion."
      },
      {
        "t": "Haz la entrevista corta",
        "h": "Quince minutos, cinco preguntas.",
        "d": 1,
        "why": "Las entrevistas largas no predicen nada. Cinco preguntas bien elegidas te dicen si aguanta un turno pesado.",
        "n": "Entrevista con las cinco preguntas y toma nota de cada respuesta."
      },
      {
        "t": "Ponle prueba en cocina de una hora",
        "h": "Pagada, en tu turno flojo.",
        "d": 1,
        "why": "Una hora frente a la plancha te dice lo que ninguna entrevista: si es limpio, si aguanta el ritmo y si pregunta o inventa.",
        "n": "Págale la hora de prueba y califica limpieza, ritmo y actitud."
      },
      {
        "t": "Deja claro el sueldo y el horario",
        "h": "Por escrito, antes de empezar.",
        "d": 1,
        "why": "Casi todos los pleitos con el primer trabajador salen de un acuerdo de palabra que cada uno recuerda distinto.",
        "n": "Escribe sueldo, horario, día de descanso y día de pago, y fírmenlo."
      },
      {
        "t": "Dale de alta como se debe",
        "h": "IMSS y contrato, sin abogado.",
        "d": 1,
        "why": "Un trabajador sin alta te puede costar mucho más que las cuotas, y el alta también te protege a ti si se accidenta.",
        "n": "Da de alta en el IMSS y firma contrato por escrito."
      },
      {
        "t": "Enséñale su primera semana",
        "h": "Tres días, tres cosas.",
        "d": 0,
        "why": "La gente no renuncia del trabajo: renuncia de no saber qué hacer. Una semana bien enseñada te ahorra rotación todo el año.",
        "n": "Arma el plan de sus primeros 3 días y acompáñalo."
      },
      {
        "t": "Evalúa a los 30 días",
        "h": "Sigue o no sigue.",
        "d": 0,
        "why": "Dejar correr a alguien que no funciona por no tener la conversación es el error más caro de un negocio chico.",
        "n": "Ten la conversación de los 30 días con cuatro puntos concretos."
      }
    ]
  },
  {
    "id": "regla",
    "col": "accent-900",
    "name": "¿Cómo abrir en regla?",
    "desc": "Tu curso extendido de permisos y SAT: qué trámite va primero, dónde se hace y qué te van a pedir, para abrir sin miedo a una clausura.",
    "course": true,
    "tasks": [
      {
        "t": "Qué trámites necesitas según tu formato",
        "h": "Federales, de salud y de tu municipio.",
        "why": "Los permisos se piden en tres ventanillas distintas y cada municipio tiene sus propias reglas. Si no los ordenas, pierdes semanas yendo y viniendo.",
        "n": "Haz tu lista de trámites en tres columnas: SAT e IMSS, salud, y municipio."
      },
      {
        "t": "Saca tu RFC con tu CURP",
        "h": "Gratis y desde el portal del SAT.",
        "why": "Sin RFC no puedes facturar, abrir cuenta de negocio ni sacar varios permisos. Es el primer trámite de la lista.",
        "n": "Inscríbete al RFC en el portal del SAT con tu CURP, o haz tu preinscripción y agenda cita."
      },
      {
        "t": "Tramita tu e.firma",
        "h": "Una cita, una USB y tu identificación.",
        "why": "La e.firma es tu firma ante el SAT y otras dependencias: la vas a necesitar para el régimen simplificado, para trámites en línea del IMSS y para varios avisos.",
        "n": "Agenda tu cita de e.firma en citas.sat.gob.mx y prepara lo que te piden."
      },
      {
        "t": "Elige tu régimen en el SAT",
        "h": "RESICO o actividad empresarial.",
        "why": "El régimen decide cuánto impuesto pagas y qué tienes que presentar cada mes. Elegir mal te cuesta dinero todo el año.",
        "n": "Revisa con tu contador si te conviene el RESICO o actividad empresarial y anota por qué."
      },
      {
        "t": "Activa tu buzón tributario",
        "h": "Por ahí te avisa el SAT.",
        "why": "El SAT te notifica por el buzón tributario. Si no lo tienes activo, te puedes enterar tarde de un requerimiento.",
        "n": "Entra a tu buzón tributario y registra tu correo y tu celular."
      },
      {
        "t": "Factura sin complicarte",
        "h": "Lo que te pide tu cliente y la factura global.",
        "why": "Si no puedes facturar, pierdes a los clientes que lo necesitan para su trabajo, y lo que vendes sin factura también se declara.",
        "n": "Emite una factura de prueba desde el portal del SAT o desde tu sistema de punto de venta."
      },
      {
        "t": "Tu declaración de cada mes",
        "h": "Un día fijo, sin multas.",
        "why": "Las declaraciones atrasadas generan recargos y multas, y te pueden sacar del régimen simplificado.",
        "n": "Pon en tu calendario la fecha límite de tu declaración mensual y quién la va a presentar."
      },
      {
        "t": "Uso de suelo, paso a paso",
        "h": "Antes de firmar el local.",
        "why": "Si el uso de suelo no permite vender alimentos en ese domicilio, no te van a dar la licencia, aunque ya hayas pagado renta y obra.",
        "n": "Pide en tu municipio el dictamen o constancia de uso de suelo del domicilio que te interesa."
      },
      {
        "t": "Licencia de funcionamiento municipal",
        "h": "Y si tu municipio tiene SARE.",
        "why": "Es el permiso para abrir las puertas. Sin ella, te pueden clausurar.",
        "n": "Revisa los requisitos de licencia en tu municipio y si tu giro entra en el catálogo SARE."
      },
      {
        "t": "Aviso de funcionamiento sanitario",
        "h": "Gratis y sin vencimiento.",
        "why": "Le avisa a la autoridad sanitaria que existes. Es requisito para restaurantes, fondas, taquerías y cafeterías.",
        "n": "Presenta tu aviso de funcionamiento ante COFEPRIS o la autoridad sanitaria de tu estado."
      },
      {
        "t": "Protección civil: qué revisan",
        "h": "Extintores, salidas, gas y señalización.",
        "why": "Una cocina tiene fuego y gas: protección civil revisa que no pongas en riesgo a nadie, y su visto bueno suele pedirse para la licencia.",
        "n": "Recorre tu local con la lista de protección civil de tu municipio y corrige lo que falte."
      },
      {
        "t": "Registro patronal en el IMSS",
        "h": "Cuando contrates a tu primera persona.",
        "why": "Si alguien trabaja para ti, tienes que darlo de alta en el IMSS. Si se accidenta sin seguro, el costo es tuyo.",
        "n": "Antes de que empiece tu primer trabajador, saca tu registro patronal."
      },
      {
        "t": "Letrero, alcohol y tu carpeta",
        "h": "Los permisos aparte y cómo no perder ninguno.",
        "why": "El letrero y la venta de alcohol llevan permisos aparte, y un permiso vencido o perdido te puede costar una clausura.",
        "n": "Arma tu carpeta de permisos y anota la fecha en que vence cada uno."
      }
    ]
  },
  {
    "id": "finanzas",
    "col": "accent-2-700",
    "name": "¿Cómo no quedarte sin dinero?",
    "desc": "Tu curso extendido de números: flujo de los primeros meses, tu colchón, préstamos y la revisión mensual que evita sustos.",
    "course": true,
    "tasks": [
      {
        "t": "Tu flujo de los primeros 3 meses",
        "h": "Lo que entra y lo que sale, semana a semana.",
        "why": "Se puede vender bien y aun así quedarse sin efectivo: las cuentas llegan antes que las ventas.",
        "n": "Haz una hoja con 12 semanas: lo que esperas que entre y lo que tienes que pagar cada semana."
      },
      {
        "t": "Tu colchón: cuántos meses aguantas",
        "h": "Gastos fijos por meses de reserva.",
        "why": "Los primeros meses casi nunca se vende lo que se espera. El colchón decide si aguantas o cierras.",
        "n": "Calcula cuántos meses de gastos fijos tienes guardados.",
        "tool": "fijos"
      },
      {
        "t": "Lee tu punto de equilibrio como dueño",
        "h": "De pesos a clientes por hora.",
        "why": "El punto de equilibrio sirve cuando lo conviertes en algo que puedes ver: clientes por día y por hora.",
        "n": "Convierte tu punto de equilibrio en clientes por hora de tu turno.",
        "tool": "equilibrio"
      },
      {
        "t": "Cuándo sí y cuándo no pedir prestado",
        "h": "Con tus ventas, no con tus ganas.",
        "why": "Un préstamo se paga vendas o no. Bien usado acelera; mal usado cierra el negocio.",
        "n": "Antes de pedir, calcula si la mensualidad cabe en lo que te sobra al mes."
      },
      {
        "t": "Compara créditos sin perderte",
        "h": "Mira el CAT, no solo la tasa.",
        "why": "Dos créditos con la misma tasa pueden costar muy distinto por comisiones y seguros.",
        "n": "Pide al menos dos opciones de crédito y compáralas por su CAT y su pago total."
      },
      {
        "t": "Págate a ti sin quebrar el negocio",
        "h": "Un sueldo fijo que el negocio aguante.",
        "why": "Si no te pagas, el negocio parece ganar más de lo que gana; si te pagas de más, lo descapitalizas.",
        "n": "Define tu sueldo mensual y captúralo en tus gastos fijos.",
        "tool": "fijos"
      },
      {
        "t": "Revisa tus números cada mes",
        "h": "Una hora al mes, siempre el mismo día.",
        "why": "Los problemas de dinero avisan con tiempo; solo hay que mirar los números a tiempo.",
        "n": "Elige un día al mes y revisa ventas, food cost, gastos fijos y caja."
      }
    ]
  }
];

/** Los módulos de la ruta normal. */
export const RUTA_CATS = CATS.filter((c) => !c.course);
/** Los cursos extendidos (con estrella). */
export const CURSO_CATS = CATS.filter((c) => c.course);

export const TOTAL_TASKS = CATS.reduce((a, c) => a + c.tasks.length, 0);
export const TOTAL_MODULES = CATS.length;

/** Llave estable de una tarea dentro de su módulo: id del módulo + índice. */
export const taskKey = (catId: string, index: number) => catId + index;

export const SKIP_REASONS: string[] = [
  "Informalidad temporal de mi negocio",
  "No tengo presupuesto por ahora",
  "No aplica a mi tipo de negocio",
  "Ya lo resolví fuera de la app",
  "Lo haré después de abrir",
  "Otro motivo"
];

export interface RouteStage {
  id: string;
  /** El número que se pinta en el círculo de la etapa. */
  n: string;
  name: string;
  desc: string;
  /** Ids de los módulos que caen en esta etapa, en orden. */
  mods: string[];
  /** Los dos trazos del icono de la etapa. */
  d1: string;
  d2: string;
  /** Relleno y tinta del icono. */
  tint: string;
  ink: string;
}

/**
 * Las 3 etapas de Mi Ruta. Es la única fuente de verdad de la agrupación de
 * los 10 módulos de ruta: no la dupliques en ninguna pantalla.
 */
export const ETAPAS: RouteStage[] = [
  {
    "id": "define",
    "n": "1",
    "name": "DEFINE",
    "desc": "Define tu concepto, tus números y dónde vas a abrir.",
    "mods": [
      "concepto",
      "numeros",
      "local"
    ],
    "d1": "M9 18h6M10 21.5h4",
    "d2": "M12 2.5a7 7 0 0 0-4 12.7V18h8v-2.8A7 7 0 0 0 12 2.5Z",
    "tint": "var(--color-accent-2-100)",
    "ink": "var(--color-accent-2-700)"
  },
  {
    "id": "construye",
    "n": "2",
    "name": "CONSTRUYE",
    "desc": "Permisos, menú, costos, equipo, proveedores y cocina segura.",
    "mods": [
      "permisos",
      "menu",
      "costeo",
      "equipamiento",
      "proveedores",
      "cocina"
    ],
    "d1": "M7 4h10v5a5 5 0 0 1-10 0Z",
    "d2": "M7 5.5H4.5v1A3.5 3.5 0 0 0 8 10M17 5.5h2.5v1A3.5 3.5 0 0 1 16 10M9.5 14h5l-.6 4h-3.8ZM8 21h8",
    "tint": "var(--color-accent-100)",
    "ink": "var(--color-accent-700)"
  },
  {
    "id": "abre",
    "n": "3",
    "name": "ABRE",
    "desc": "Equipo, operación diaria, apertura y tus primeros 30 días.",
    "mods": [
      "personal",
      "operacion",
      "marketing",
      "apertura",
      "primeros30"
    ],
    "d1": "M4 9.5 5.5 4h13L20 9.5",
    "d2": "M4 9.5a2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0M5.5 11.5V20h13v-8.5M10 20v-5h4v5",
    "tint": "var(--color-neutral-200)",
    "ink": "var(--color-text-2)"
  }
];

/** Los módulos de una etapa, en el orden en que los lista la etapa. */
export const stageModules = (stage: RouteStage): RouteModule[] =>
  stage.mods.map((id) => CATS.find((c) => c.id === id)).filter((c): c is RouteModule => !!c);

// ── Adaptador para el dominio ──────────────────────────────────────────────
// El dominio (progreso, diagnóstico, landing) habla en español largo; el
// prototipo abrevia. Traducimos aquí, una sola vez.

export interface SeedTask {
  title: string;
  hint: string;
  why: string;
  next: string;
  demoDone: boolean;
  tool?: 'presupuesto' | 'fijos' | 'equilibrio';
  noAplica?: string[];
}

export interface SeedModule {
  id: string;
  name: string;
  desc: string;
  col: string;
  course: boolean;
  tasks: SeedTask[];
}

export const ROUTE_MODULES: readonly SeedModule[] = CATS.map((c) => ({
  id: c.id,
  name: c.name,
  desc: c.desc,
  col: c.col,
  course: !!c.course,
  tasks: c.tasks.map((t) => ({
    title: t.t,
    hint: t.h,
    why: t.why,
    next: t.n,
    demoDone: !!t.d,
    ...(t.tool ? { tool: t.tool } : {}),
    ...(t.noAplica?.length ? { noAplica: t.noAplica } : {}),
  })),
}));

/** Los pasos de la ruta completa, cursos incluidos. */
export const TOTAL_ROUTE_TASKS = TOTAL_TASKS;

/**
 * Estructura 2 (17 dic 2026): las llaves de tarea son módulo + posición, así que al
 * reordenar se mueven. Llave vieja -> llave nueva; null = la lección salió de la ruta.
 */
export const VERSION_DE_ESTRUCTURA = 2;
export const MIGRACION_DE_LLAVES: Record<string, string | null> = {"concepto4": "menu0", "concepto5": "concepto4", "local2": "local3", "local3": "local4", "local4": "local2", "personal3": null, "menu3": "costeo2", "marketing0": null, "marketing1": null, "marketing2": "marketing0", "marketing3": "marketing1"};
