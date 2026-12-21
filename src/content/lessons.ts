// El contenido de las lecciones (const LESSONS), indexado por título de tarea.
// Desde el 17 dic 2026 se edita a mano (ya no sale del prototipo).

export type LessonExample = {
  /** Título de la tabla de ejemplo. */
  t: string;
  /** Renglones [concepto, valor]. */
  r: [string, string][];
  /** Nota que explica qué significan los números. */
  n: string;
};

export type Lesson = {
  /** Minutos que toma. */
  m: number;
  /** Descripción de la ilustración (texto alternativo). */
  img?: string;
  /** Pasos, en orden. */
  s: string[];
  /** El error típico. */
  e: string;
  /** Checklist de "ya quedó cuando…". */
  d: string[];
  /** Tabla de ejemplo. Solo 44 de las 90 lecciones la traen: si falta, no se pinta. */
  x?: LessonExample;
  /** Capturas reales de la herramienta (por ahora solo el Administrador de anuncios de Meta). */
  capturas?: LessonCaptura[];
  /** Título de la sección de fotos; si falta, es la de capturas de pantalla. */
  capturasTitulo?: string;
  /** Cuándo se tomaron las capturas: las pantallas de Meta cambian seguido. */
  capturadasEl?: string;
};

export type LessonCaptura = {
  /** Ruta pública de la imagen. */
  src: string;
  /** Qué se ve y qué hay que hacer ahí. */
  pie: string;
};

export const LESSONS: Record<string, Lesson> = {
  "Define el tipo de negocio": {
    "m": 15,
    "img": "Foto de un negocio del formato que quieres: puesto, local para llevar, local con mesas o cocina a domicilio",
    "s": [
      "Elige el formato: puesto o food truck, local para llevar, local con mesas o dark kitchen (cocina solo a domicilio, por apps o WhatsApp). Entre uno y otro, tu inversión puede cambiar de 3 a 10 veces.",
      "Escribe tu frase de negocio: qué vendes, a quién y en cuánto tiempo lo entregas. Si no cabe en una línea, todavía no está claro.",
      "Decide tu horario de operación y tus días de descanso. Eso define tu nómina y tus gastos fijos."
    ],
    "e": "Abrir con desayunos, comidas, cenas y eventos a la vez. Empezar por un solo momento del día hace la cocina mucho más manejable.",
    "d": [
      "Puedes explicar tu negocio en una sola frase sin dudar",
      "Sabes si abres con mesas, para llevar o solo a domicilio"
    ]
  },
  "Identifica a tu cliente ideal": {
    "m": 20,
    "img": "Foto del lugar donde está tu cliente: la oficina, la escuela o la obra de junto",
    "s": [
      "Describe a una sola persona real: edad, en qué trabaja, cuánto gana y a qué hora tiene hambre.",
      "Define cuánto puede pagar sin pensarlo. Ese es tu techo de precio, no lo que tú quieras cobrar.",
      "Anota de dónde viene: oficina de al lado, escuela, obra, gente de paso o vecinos del rumbo."
    ],
    "e": "Contestar \"todos\". Cuando el cliente es todos, cuesta mucho más decidir el menú y el precio.",
    "d": [
      "Puedes nombrar a una persona concreta que sería tu cliente típico",
      "Sabes cuánto está dispuesta a pagar por comer contigo"
    ]
  },
  "Crea tu propuesta de valor": {
    "m": 15,
    "img": "Tu frase escrita a mano en una hoja, para verla todos los días",
    "s": [
      "Completa la frase: \"Somos el único lugar de la zona donde…\".",
      "Verifica que sea verdad y que el cliente lo note en el primer bocado o en el primer minuto.",
      "Descarta lo que todos dicen: \"calidad\", \"buen servicio\", \"sazón casero\". Eso no diferencia nada."
    ],
    "e": "Confundir propuesta con eslogan. La propuesta es una razón concreta para preferirte.",
    "d": [
      "Tu frase menciona algo que los vecinos no ofrecen",
      "Alguien ajeno al negocio la entendió sin que le expliques"
    ]
  },
  "Investiga a tu competencia": {
    "m": 90,
    "img": "Fotos de los 5 negocios que visitaste, con sus precios anotados",
    "s": [
      "Visita 5 negocios parecidos como cliente normal. Paga, come y cronometra.",
      "Anota de cada uno: precio del platillo más vendido, tiempo de entrega, cuánta gente había y qué te molestó.",
      "Marca la falla que más se repite. Esa es tu oportunidad más barata."
    ],
    "e": "Ir solo a ver precios. Los tiempos y los detalles del servicio son donde suele estar tu oportunidad.",
    "d": [
      "Tienes precios reales de 5 competidores, no estimados",
      "Identificaste al menos una falla que se repite en varios"
    ]
  },
  "Valida tu concepto": {
    "m": 120,
    "img": "Foto de tu degustación con las 10 personas probando",
    "s": [
      "Prepara tus 3 platillos estrella en tu cocina, tal como los venderías.",
      "Invita a 10 personas que NO sean tu familia. La familia siempre dice que está bueno.",
      "Pregunta una sola cosa clave: \"¿cuánto pagarías por esto?\" y anota la cifra sin discutir."
    ],
    "e": "Preguntar \"¿te gustó?\". Casi todos dicen sí. Preguntar cuánto pagarían da información mucho más útil.",
    "d": [
      "Tienes 10 cifras anotadas de cuánto pagaría cada persona",
      "El promedio se parece al precio que pensabas cobrar"
    ]
  },
  "Define tu zona objetivo": {
    "m": 60,
    "img": "Foto de la banqueta en hora pico, donde contaste el flujo de gente",
    "s": [
      "Elige 2 colonias donde vive o pasa tu cliente ideal.",
      "Párate en la banqueta y cuenta cuánta gente pasa en 15 minutos, en dos horarios distintos.",
      "Compara: la zona con más flujo en TU horario de venta gana, no la que tenga más flujo en general."
    ],
    "e": "Elegir la zona por cercanía a tu casa. Vale la pena revisar primero dónde está tu cliente.",
    "d": [
      "Tienes conteos de flujo de dos horarios en dos zonas",
      "Sabes cuál zona gana y por qué"
    ]
  },
  "Calcula los metros que necesitas": {
    "m": 45,
    "img": "Tu croquis a mano de la cocina y el acomodo de mesas",
    "s": [
      "Dibuja tu cocina mínima: qué equipos entran y cuánto espacio necesita cada uno para trabajar.",
      "Suma el área de mesas que quieres. Cuenta 1.2 m² por comensal, incluyendo pasillos.",
      "Agrega almacén y baño. Ese total es tu mínimo real; rentar más de eso es quemar dinero cada mes."
    ],
    "e": "Rentar grande pensando en crecer. La renta se paga desde el día uno y el crecimiento llega más adelante.",
    "d": [
      "Tienes un número de m² en papel, con desglose",
      "Descartaste locales que se salen de ese número"
    ],
    "x": {
      "t": "Cafetería para 20 comensales",
      "r": [
        [
          "Cocina y barra",
          "14 m²"
        ],
        [
          "Mesas: 20 × 1.2 m²",
          "24 m²"
        ],
        [
          "Almacén y baño",
          "7 m²"
        ],
        [
          "Mínimo real",
          "45 m²"
        ]
      ],
      "n": "Un local de 70 m² a $350/m² te cuesta $8,750 más al mes que uno de 45 m². Son $105,000 al año en espacio que no usas."
    }
  },
  "Visita al menos 5 locales": {
    "m": 180,
    "img": "Fotos de los locales que visitaste, para compararlos después",
    "s": [
      "Agenda 5 visitas el mismo día o el mismo fin de semana, para comparar en caliente.",
      "De cada uno anota: renta, metros, si tiene gas y drenaje de grasa, y qué obra necesita.",
      "Calcula renta por metro cuadrado de cada uno. Ahí se ve quién te está cobrando de más."
    ],
    "e": "Quedarte con el primero. Comparando cinco casi siempre aparece mejor precio o mejor instalación.",
    "d": [
      "Tienes una tabla con los 5 comparados",
      "Sabes cuál tiene el costo de adecuación más bajo"
    ]
  },
  "Negocia renta y depósito": {
    "m": 60,
    "img": "Foto o captura de tu contrato, con las cláusulas de aumento marcadas",
    "s": [
      "Pide 1 o 2 meses de gracia para hacer la obra. Es lo más fácil de conseguir y lo que más te salva.",
      "Negocia el depósito: intenta bajarlo de 2 meses a 1, o pagarlo en dos partes.",
      "Fija por escrito quién paga qué obra y cuánto puede subir la renta cada año."
    ],
    "e": "Firmar sin tope de aumento anual. Dejarlo por escrito te protege el punto de equilibrio del segundo año.",
    "d": [
      "El contrato dice el tope de aumento anual",
      "Tienes al menos un mes de gracia por escrito"
    ],
    "x": {
      "t": "Local de $18,000 al mes",
      "r": [
        [
          "Sin negociar: depósito 2 meses + 1er mes",
          "$54,000"
        ],
        [
          "Negociado: depósito 1 mes + 2 de gracia",
          "$18,000"
        ],
        [
          "Diferencia disponible para equipo",
          "$36,000"
        ]
      ],
      "n": "Esos $36,000 son tu refrigeración completa. La misma renta, distinto arranque."
    }
  },
  "Revisa uso de suelo": {
    "m": 30,
    "img": "Captura de la constancia de uso de suelo que te dio el municipio",
    "s": [
      "Pide al dueño el número de predio o la boleta predial del local.",
      "Consulta en la ventanilla de desarrollo urbano de tu municipio si permite venta de alimentos.",
      "Pide el resultado por escrito antes de firmar cualquier contrato."
    ],
    "e": "Confiar en el \"sí se puede\" verbal. Conviene tenerlo por escrito antes de invertir en obra, porque de ahí dependen todos los permisos.",
    "d": [
      "Tienes constancia o respuesta escrita del municipio",
      "Confirmaste que permite giro de alimentos con preparación"
    ]
  },
  "Lista tu equipo mínimo": {
    "m": 45,
    "img": "Tu lista de equipos dividida en indispensable y deseable",
    "s": [
      "Revisa tu menú platillo por platillo y anota con qué se cocina cada uno.",
      "Marca cada equipo como indispensable o deseable. Si un platillo se puede hacer sin ese equipo, es deseable.",
      "Compra solo indispensables en el arranque. Lo deseable se compra con la utilidad del tercer mes."
    ],
    "e": "Comprar equipo que se usa una vez a la semana. Ese dinero rinde más como capital de trabajo los primeros meses.",
    "d": [
      "Tu lista está dividida en indispensable y deseable",
      "Cada equipo indispensable se justifica con un platillo del menú"
    ]
  },
  "Cotiza la cocina básica": {
    "m": 120,
    "img": "Fotos de las 3 cotizaciones que pediste, para compararlas",
    "s": [
      "Arma una lista idéntica de equipos con medidas y capacidades.",
      "Pide 3 cotizaciones formales por escrito con la MISMA lista. Si cambias la lista, no puedes comparar.",
      "Pregunta por equipo semi-nuevo con garantía. En línea caliente de acero es una compra sensata."
    ],
    "e": "Comparar cotizaciones con equipos distintos. Con la misma lista en las tres, la comparación es real.",
    "d": [
      "Tienes 3 cotizaciones por escrito de la misma lista",
      "Sabes qué incluye instalación y qué no"
    ],
    "x": {
      "t": "Línea caliente de cafetería",
      "r": [
        [
          "Cotización A (nuevo)",
          "$58,000"
        ],
        [
          "Cotización B (nuevo)",
          "$47,500"
        ],
        [
          "Cotización C (semi-nuevo, garantía 6 meses)",
          "$31,000"
        ],
        [
          "Ahorro contra la más alta",
          "$27,000"
        ]
      ],
      "n": "Cotizar tres veces suele mover el precio 20% o más. Es la hora mejor pagada de tu proyecto."
    }
  },
  "Cotiza refrigeración": {
    "m": 60,
    "img": "Foto del refrigerador o cámara que estás considerando, con su ficha técnica",
    "s": [
      "Calcula cuánto compras por semana de producto que necesita frío, en kilos y litros.",
      "Convierte a litros de capacidad: como regla, necesitas el doble del volumen de tu compra semanal.",
      "Cotiza contra ese número y verifica el consumo eléctrico, porque se paga cada mes."
    ],
    "e": "Comprar refrigeración justa. Un poco de holgura te ahorra compras diarias y merma.",
    "d": [
      "Tienes un número de litros calculado, no estimado a ojo",
      "Revisaste el consumo eléctrico de cada opción"
    ]
  },
  "Lista tus insumos clave": {
    "m": 30,
    "img": "Tu lista de insumos ordenada por gasto mensual",
    "s": [
      "Lista todos tus insumos y estima cuánto gastas al mes en cada uno.",
      "Ordénalos de mayor a menor gasto.",
      "Marca los primeros 10. Ahí está la mayor parte de tu costo, y ahí es donde negociar sirve."
    ],
    "e": "Negociar los insumos chicos y dejar los grandes sin revisar. El orden por gasto te dice dónde empezar.",
    "d": [
      "Tu lista está ordenada por gasto mensual",
      "Identificaste tus 10 insumos que mueven el costo"
    ]
  },
  "Cotiza 3 proveedores por insumo": {
    "m": 120,
    "img": "Foto de la central de abasto o de tu tabla comparativa de precios",
    "s": [
      "Para cada uno de tus 10 insumos clave, consigue 3 precios: central de abasto, distribuidor y mayorista local.",
      "Anota precio, unidad de venta, mínimo de compra y días de entrega.",
      "Compara siempre por unidad limpia (peso o litro), no por bulto, o te confundes."
    ],
    "e": "Quedarte con un solo proveedor. Tener alternativas te da con qué negociar cuando llegue un alza.",
    "d": [
      "Tienes 3 precios por cada insumo clave",
      "Los comparaste en la misma unidad de medida"
    ]
  },
  "Negocia crédito o descuento": {
    "m": 45,
    "img": "Captura del mensaje donde tu proveedor acepta el crédito o el descuento",
    "s": [
      "Pide precio por volumen comprometiendo una compra semanal fija.",
      "Pide crédito a 8 o 15 días. Es el financiamiento más barato que existe: no cobra intereses.",
      "Cierra el acuerdo por escrito, aunque sea por mensaje, con precio y plazo."
    ],
    "e": "Pagar todo de contado desde el arranque. El crédito de proveedor te deja efectivo disponible para los meses de subida.",
    "d": [
      "Al menos un proveedor te dio crédito o descuento por volumen",
      "Tienes el acuerdo por escrito"
    ]
  },
  "Define días de entrega": {
    "m": 20,
    "img": "Foto de tu calendario de recepción pegado en la cocina",
    "s": [
      "Fija dos días de recepción por semana y respétalos.",
      "Asigna quién recibe, revisa peso y firma. Sin responsable, entra mercancía que no pediste.",
      "Establece qué pasa si llega incompleto o en mal estado, antes de que pase."
    ],
    "e": "Recibir a cualquier hora. Con días fijos alguien puede pesar y revisar con calma.",
    "d": [
      "Tienes dos días fijos de recepción",
      "Hay un responsable con nombre para recibir y pesar"
    ]
  },
  "Define puestos iniciales": {
    "m": 40,
    "img": "Tu organigrama del primer mes dibujado a mano",
    "s": [
      "Escribe qué tareas hay en un turno completo, de la apertura al cierre.",
      "Agrupa esas tareas en el menor número de personas posible.",
      "Define qué haces tú personalmente el primer mes. Ese es tu ahorro más grande."
    ],
    "e": "Abrir con la plantilla que quieres tener en dos años. Conviene que la nómina crezca al ritmo de la venta.",
    "d": [
      "Tienes organigrama del primer mes con nombres de puesto",
      "Sabes qué tareas cubres tú"
    ]
  },
  "Calcula tu nómina mensual": {
    "m": 40,
    "img": "Tu cálculo de nómina con prestaciones incluidas",
    "s": [
      "Suma los sueldos netos que vas a pagar.",
      "Agrega entre 25% y 35% por IMSS, vacaciones y aguinaldo. Ese cargo existe aunque no lo veas cada mes.",
      "Lleva ese total a Gastos fijos en la sección Números, para que entre a tu punto de equilibrio."
    ],
    "e": "Presupuestar solo el sueldo neto. Contemplar prestaciones desde ahora evita que el aguinaldo salga del capital de trabajo.",
    "d": [
      "Tu nómina incluye prestaciones, no solo sueldos",
      "Ya está capturada en Gastos fijos"
    ],
    "x": {
      "t": "3 personas",
      "r": [
        [
          "Sueldos netos",
          "$24,000"
        ],
        [
          "+ prestaciones (30%)",
          "$7,200"
        ],
        [
          "Costo real mensual",
          "$31,200"
        ],
        [
          "Diferencia anual contra lo presupuestado",
          "$86,400"
        ]
      ],
      "n": "Si presupuestas $24,000 y el costo real es $31,200, tu punto de equilibrio está mal calculado todo el año."
    }
  },
  "Escribe la receta estándar de cada platillo": {
    "m": 60,
    "img": "Foto de una ficha técnica llena junto al platillo montado",
    "s": [
      "Usa una hoja por platillo con el nombre, la porción y el utensilio con que se sirve.",
      "Anota cada ingrediente con su gramaje y el orden exacto de preparación.",
      "Toma una foto del platillo montado y pégala en la ficha: así se ve cuando está bien."
    ],
    "e": "Escribir la receta \"a ojo\": \"un poco de sal\" o \"un puño de cebolla\". Si no tiene medida, cada quien la sirve distinto.",
    "d": [
      "Tu platillo más vendido tiene ficha con gramos y pasos",
      "La ficha tiene la foto del montaje"
    ]
  },
  "Toma fotos de tu menú": {
    "m": 45,
    "img": "Foto de un platillo junto a una ventana, tomada con el celular",
    "s": [
      "Sirve el platillo como lo recibe el cliente, recién hecho.",
      "Ponlo junto a una ventana, sin flash, sobre una mesa o tabla sin cosas alrededor.",
      "Toma varias desde arriba y desde un costado, y quédate con la que se vea más antojable."
    ],
    "e": "Tomar las fotos de noche con el foco de la cocina o con flash: la comida se ve amarilla y grasosa.",
    "d": [
      "Tienes una foto clara de cada platillo estrella",
      "Las fotos se tomaron con luz natural y sin flash"
    ]
  },
  "Suma bebidas y postres": {
    "m": 30,
    "img": "Foto de tus bebidas y tu postre junto a un platillo",
    "s": [
      "Elige bebidas que combinen con tu comida y se preparen rápido: aguas frescas, café, refresco.",
      "Agrega un solo postre sencillo que puedas dejar listo desde temprano.",
      "Cuéstalos en Pon precio a tus platillos como cualquier platillo."
    ],
    "e": "Poner muchas bebidas y postres: cada uno es un insumo más que comprar y que se puede echar a perder.",
    "d": [
      "Tienes 3 bebidas y 1 postre elegidos",
      "Están costeados y con precio"
    ]
  },
  "Escribe tu reglamento interno": {
    "m": 45,
    "img": "Foto del reglamento firmado pegado en la cocina",
    "s": [
      "Anota horario de entrada, tolerancia y qué pasa si alguien llega tarde.",
      "Define uniforme, higiene personal y uso del celular en turno.",
      "Léelo con cada persona antes de su primer día y pídele que lo firme."
    ],
    "e": "Decir las reglas solo de palabra. Cuando hay un problema, nadie recuerda lo mismo.",
    "d": [
      "Tienes un reglamento de una hoja",
      "Cada persona lo firmó"
    ]
  },
  "Capacita el primer día": {
    "m": 40,
    "img": "Foto de un empleado nuevo aprendiendo en su estación",
    "s": [
      "Empieza con un recorrido: dónde está todo, el baño, la salida y el botiquín.",
      "Asígnale una sola estación y una sola tarea para dominar ese día.",
      "Al cerrar, pregúntale qué le costó trabajo y qué no entendió."
    ],
    "e": "Ponerlo a trabajar en hora pico sin explicarle nada. Se equivoca, se frustra y no regresa.",
    "d": [
      "Tienes el plan del primer día por escrito",
      "Sabes qué estación aprende primero"
    ]
  },
  "Decide cómo se reparten las propinas": {
    "m": 20,
    "img": "Foto del bote de propinas y la regla escrita",
    "s": [
      "Decide si cada quien se queda con las suyas o si se juntan y se reparten.",
      "Si se juntan, define quién entra en el reparto y cada cuándo: diario o semanal.",
      "Escríbelo en tu reglamento y repártelas siempre a la vista de todos."
    ],
    "e": "Cambiar la regla según el día o quedarte con una parte sin avisar. Se pierde la confianza del equipo.",
    "d": [
      "Tu regla de propinas está por escrito",
      "Todo el equipo la conoce antes de empezar"
    ]
  },
  "Abre y cierra con checklist": {
    "m": 30,
    "img": "Foto del checklist de apertura y cierre pegado en la pared",
    "s": [
      "Anota todo lo que se revisa al abrir: temperaturas, insumos del día, cambio en caja.",
      "Anota todo lo que se hace al cerrar: gas, luces, refrigeradores, basura y corte de caja.",
      "Pégalo a la vista y que quien abre y quien cierra lo firme cada día."
    ],
    "e": "Confiar en la memoria. El día que más prisa hay es el día que algo se queda abierto.",
    "d": [
      "Tienes checklist de apertura y de cierre",
      "Está pegado en la cocina"
    ]
  },
  "Dale mantenimiento a tu equipo": {
    "m": 30,
    "img": "Foto del calendario de mantenimiento junto al equipo",
    "s": [
      "Lista tus 5 equipos que no pueden fallar: refrigeración, estufa, freidora, campana y el que más uses.",
      "Anota qué limpieza lleva cada uno y cada cuándo: diaria, semanal o mensual.",
      "Ten a la mano el teléfono de un técnico para cada equipo antes de necesitarlo."
    ],
    "e": "Llamar al técnico hasta que el equipo ya no prende. La reparación de urgencia sale más cara y te deja sin vender.",
    "d": [
      "Tus 5 equipos clave tienen calendario de mantenimiento",
      "Tienes el contacto de un técnico para cada uno"
    ]
  },
  "Arma tus redes antes de abrir": {
    "m": 45,
    "img": "Captura de tu publicación con la fecha de apertura",
    "s": [
      "Abre tu página de Facebook y tu Instagram con el nombre y el logo del negocio.",
      "Publica el avance del local y tus platillos mientras preparas la apertura.",
      "Anuncia la fecha de apertura con dirección y horario."
    ],
    "e": "Abrir las redes el mismo día que abres. Llegas sin seguidores y nadie se entera.",
    "d": [
      "Tu página y tu Instagram están abiertos",
      "Publicaste la fecha de apertura"
    ]
  },
  "Date de alta en Google Maps": {
    "m": 30,
    "img": "Captura de tu Perfil de Empresa en Google Maps",
    "s": [
      "Crea tu Perfil de Empresa de Google con el nombre exacto de tu negocio.",
      "Llena dirección, teléfono, horario y categoría.",
      "Sube fotos de la fachada, el interior y tus platillos estrella."
    ],
    "e": "Dejar el perfil sin horario ni fotos. Google muestra primero las fichas completas.",
    "d": [
      "Tu negocio aparece en Google Maps",
      "Tiene horario y al menos 5 fotos"
    ]
  },
  "Organiza tu inauguración": {
    "m": 60,
    "img": "Foto del local listo el día de la inauguración",
    "s": [
      "Elige la fecha cuando ya hiciste la prueba de cocina y el simulacro de servicio.",
      "Invita a vecinos, aliados locales y a quien te sigue en redes.",
      "Prepara una promoción del día y una forma de guardar su WhatsApp para invitarlos de nuevo."
    ],
    "e": "Hacer una inauguración más grande de lo que tu cocina aguanta. La gente espera, se desespera y no regresa.",
    "d": [
      "Tienes fecha, invitados y promoción del día",
      "Sabes cómo vas a guardar el contacto de quien venga"
    ]
  },
  "Pide opiniones a tus primeros clientes": {
    "m": 20,
    "img": "Foto de tu libreta con las opiniones de los clientes",
    "s": [
      "Pregunta al entregar la cuenta: ¿qué te gustó y qué le cambiarías?",
      "Anota las respuestas el mismo día, sin defenderte ni discutir.",
      "Al final de la semana, busca lo que se repite y cámbialo primero."
    ],
    "e": "Preguntar solo a familia y amigos. Te dicen lo que quieres oír.",
    "d": [
      "Tienes anotadas las opiniones de 10 clientes",
      "Elegiste una cosa para cambiar esta semana"
    ]
  },
  "Haz tu primer cierre de mes": {
    "m": 45,
    "img": "Foto de tu hoja de cierre del primer mes",
    "s": [
      "Suma todas tus ventas del mes con tus cortes de caja.",
      "Resta compras de insumos, nómina, renta, servicios y comisiones.",
      "Compara el resultado con tu punto de equilibrio y decide qué ajustar el siguiente mes."
    ],
    "e": "Ver solo cuánto entró a la caja. Vender mucho no es lo mismo que ganar.",
    "d": [
      "Tienes el resultado de tu primer mes",
      "Sabes si estás arriba o abajo de tu punto de equilibrio"
    ]
  },
  "Elige tu punto de venta": {
    "m": 60,
    "img": "Foto del punto donde piensas poner tu puesto, a la hora de venta",
    "s": [
      "Elige 3 puntos donde ya pasa tu cliente: salida de oficinas, escuelas, paradas, tianguis o plazas.",
      "Párate en cada uno a la hora en que piensas vender y cuenta cuánta gente pasa en 15 minutos.",
      "Revisa la competencia cercana, dónde te puedes estacionar o instalar, y si hay sombra y piso parejo."
    ],
    "e": "Escoger el punto porque está libre o cerca de tu casa. Si ahí no pasa tu cliente, el mejor taco no se vende.",
    "d": [
      "Contaste el paso de gente en 3 puntos",
      "Elegiste un punto principal y uno de respaldo"
    ]
  },
  "Tramita tu permiso de vía pública": {
    "m": 45,
    "img": "Foto de la ventanilla de tu municipio o del permiso en la mano",
    "s": [
      "Pregunta en el área de comercio o mercados de tu municipio qué permiso aplica: vía pública, tianguis o predio privado.",
      "Junta lo que te pidan: identificación, comprobante de domicilio y la ubicación exacta del punto.",
      "Si vas a un predio privado o una plaza, pide por escrito el acuerdo con el dueño y la cuota."
    ],
    "e": "Pagarle a alguien que \"te consigue el lugar\" sin papel de por medio. Si el municipio te retira, no tienes nada que mostrar.",
    "d": [
      "Sabes qué permiso aplica a tu punto",
      "Tienes la lista de papeles o el acuerdo por escrito"
    ]
  },
  "Arma tu puesto o food truck": {
    "m": 60,
    "img": "Foto o dibujo de tu puesto con sus medidas",
    "s": [
      "Mide el espacio que te permiten y dibuja tu puesto: zona de cocina, mostrador y almacenaje.",
      "Elige materiales que se laven fácil, como acero inoxidable, y un techo o lona que te cubra del sol y la lluvia.",
      "Cotiza con al menos 2 talleres y pide por escrito medidas, materiales y tiempo de entrega."
    ],
    "e": "Comprar el puesto antes de saber el permiso y las medidas del punto. Luego no cabe o no te lo dejan poner.",
    "d": [
      "Tienes el dibujo del puesto con medidas",
      "Tienes 2 cotizaciones por escrito"
    ]
  },
  "Asegura luz, agua y gas en tu punto": {
    "m": 40,
    "img": "Foto de tu tanque de gas, garrafón de agua y conexión de luz en el puesto",
    "s": [
      "Luz: acuerda una conexión con un local vecino o usa planta o batería; nunca te cuelgues de un poste.",
      "Agua: lleva garrafones de agua limpia para cocinar y lavar, y una cubeta aparte para el agua sucia.",
      "Gas: usa un tanque con regulador y manguera en buen estado, lejos del paso de la gente, y ten un extintor a la mano."
    ],
    "e": "Revisar el gas hasta que huele. Una fuga en la calle pone en riesgo a tus clientes y a ti.",
    "d": [
      "Sabes de dónde sale tu luz, agua y gas",
      "Tienes extintor y regulador de gas en buen estado"
    ]
  },
  "Elige tus 10 platillos estrella": {
    "m": 30,
    "img": "Foto de tus 10 platillos estrella juntos",
    "s": [
      "De tu menú, elige los que quieres que se vuelvan tu firma.",
      "Verifica que compartan ingredientes entre sí, para comprar menos claves y bajar merma.",
      "Márcalos para costearlos primero en Pon precio a tus platillos."
    ],
    "e": "Elegir solo por gusto propio. Cruzarlo con lo que pide el cliente y lo que deja margen da mejor resultado.",
    "d": [
      "Tienes 10 platillos marcados como estrella",
      "Comparten al menos la mitad de sus insumos"
    ]
  },
  "Define porciones estándar": {
    "m": 120,
    "img": "Foto del utensilio con el que sirves cada porción, junto al plato montado",
    "s": [
      "Consigue una báscula de cocina. Es la herramienta más rentable de tu negocio.",
      "Pesa cada ingrediente de cada platillo estrella y anótalo en gramos o mililitros.",
      "Elige el utensilio con el que se sirve esa porción: cucharón, cuchara medidora, vaso."
    ],
    "e": "Servir sin medir. Una porción 15% más grande en tu platillo más vendido se nota en la utilidad del mes.",
    "d": [
      "Tienes gramaje escrito de cada ingrediente",
      "Cada porción tiene un utensilio asignado"
    ]
  },
  "Diseña la carta": {
    "m": 60,
    "img": "Foto o captura de tu carta, o de una carta que te guste como referencia",
    "s": [
      "Ordena por momento de consumo, no por precio.",
      "Coloca tus platillos de mayor margen arriba de cada sección y del lado derecho: es donde va la vista primero.",
      "Quita el signo de pesos y alinea los precios pegados al nombre, no en columna. Reduce la comparación por precio."
    ],
    "e": "Alinear los precios en columna. Invita a comparar por precio en lugar de elegir por antojo.",
    "d": [
      "Tus platillos de mayor margen están en las posiciones de arriba",
      "Los precios no forman columna"
    ]
  },
  "Costea 10 platillos": {
    "m": 120,
    "img": "Foto de tu platillo estrella junto a la báscula con los gramos a la vista",
    "s": [
      "Abre Pon precio a tus platillos y captura tus 10 estrella, uno por uno.",
      "Por cada ingrediente pon el precio de compra y la presentación en que lo compras. La app saca el costo por gramo.",
      "No olvides la merma: el limón que se seca y la carne que se recorta ya se pagaron."
    ],
    "e": "Costear solo el ingrediente principal. El aceite, la tortilla, la servilleta y el empaque suman más de lo que parece.",
    "d": [
      "Tus 10 estrella tienen food cost calculado",
      "Cada receta incluye empaque y merma"
    ],
    "x": {
      "t": "Taco de pastor",
      "r": [
        [
          "Carne 70 g",
          "$6.30"
        ],
        [
          "Tortilla 2 pz",
          "$1.50"
        ],
        [
          "Guarnición y salsa",
          "$0.87"
        ],
        [
          "Empaque",
          "$0.45"
        ],
        [
          "Costo total",
          "$9.12"
        ],
        [
          "Precio $28 → food cost",
          "38%"
        ]
      ],
      "n": "38% está arriba del rango sano. O subes el precio a $30 o bajas la porción de carne a 60 g."
    }
  },
  "Define tu food cost objetivo": {
    "m": 20,
    "img": "Captura de Pon precio a tus platillos con tus platillos y su semáforo",
    "s": [
      "Fija tu meta entre 28% y 32% del precio sin IVA. Ese es el rango sano en comida en México.",
      "Revisa qué platillos se salen de tu meta y márcalos.",
      "Decide para cada uno: subir precio, bajar porción, cambiar proveedor o sacarlo del menú."
    ],
    "e": "Aceptar cualquier food cost. Tener una meta clara te da con qué decidir cuando suba un insumo.",
    "d": [
      "Tienes tu meta escrita",
      "Sabes cuáles platillos se salen y qué vas a hacer con cada uno"
    ],
    "x": {
      "t": "Qué te queda de cada $100 vendidos",
      "r": [
        [
          "Food cost 30%",
          "$30"
        ],
        [
          "Nómina 25%",
          "$25"
        ],
        [
          "Renta y servicios 20%",
          "$20"
        ],
        [
          "Te queda",
          "$25"
        ],
        [
          "Con food cost 45% te queda",
          "$10"
        ]
      ],
      "n": "Cada punto de food cost que bajas se va directo a tu bolsa."
    }
  },
  "Revisa márgenes cada mes": {
    "m": 30,
    "img": "Captura de tu calendario con la cita mensual de revisión",
    "s": [
      "Agenda un día fijo al mes para revisar precios de compra.",
      "Actualiza en Pon precio a tus platillos los insumos que se movieron más de 10%.",
      "Revisa el semáforo: los que pasaron a amarillo o rojo necesitan ajuste este mes, no el próximo."
    ],
    "e": "Costear una vez y no volver. Los insumos se mueven solos, así que conviene revisarlos cada mes.",
    "d": [
      "Tienes fecha fija de revisión en tu calendario",
      "Tus precios de compra son de este mes"
    ]
  },
  "Aviso de funcionamiento": {
    "m": 60,
    "img": "Captura del acuse de tu aviso de funcionamiento",
    "s": [
      "Reúne identificación oficial, comprobante de domicilio del local y tu RFC.",
      "Presenta el aviso ante la autoridad sanitaria de tu estado. En la mayoría es gratuito y en línea.",
      "Imprime el acuse y tenlo visible en el negocio."
    ],
    "e": "Dejarlo para después de abrir. Es el permiso base para vender alimentos y el primero que se revisa en una visita.",
    "d": [
      "Tienes el acuse impreso",
      "Está a la vista en el local"
    ]
  },
  "Licencia municipal": {
    "m": 120,
    "img": "Foto de tu expediente completo antes de ingresarlo",
    "s": [
      "Pregunta en la ventanilla única de tu municipio la lista exacta de requisitos para tu giro.",
      "Junta el expediente completo antes de ir. Ir dos veces cuesta más que preparar bien.",
      "Guarda copia digital de todo en tu teléfono."
    ],
    "e": "Abrir mientras sale el trámite. Vale más esperar el permiso que arriesgar la inversión ya hecha.",
    "d": [
      "Tienes la lista oficial de requisitos",
      "Tu expediente está completo o ya ingresado"
    ]
  },
  "Protección civil": {
    "m": 90,
    "img": "Foto de tus extintores instalados y la señalización de salida",
    "s": [
      "Cotiza extintores según los metros y el tipo de riesgo de tu cocina.",
      "Instala señalización de salida y ruta de evacuación.",
      "Capacita a tu personal en uso de extintor. No es trámite, es que nadie salga lastimado."
    ],
    "e": "Los extintores se vencen. Conviene agendar la recarga desde que los instalas.",
    "d": [
      "Extintores instalados y vigentes",
      "Tu personal sabe usarlos"
    ]
  },
  "Alta en el SAT": {
    "m": 90,
    "img": "Captura de tu constancia de situación fiscal",
    "s": [
      "Define con un contador tu régimen. En negocios de comida chicos suele convenir RESICO.",
      "Da de alta tu actividad económica correcta: preparación de alimentos.",
      "Solicita tu certificado para facturar."
    ],
    "e": "Elegir régimen sin asesoría. La consulta con un contador cuesta bastante menos que cambiarlo después.",
    "d": [
      "Tienes régimen definido y actividad dada de alta",
      "Puedes emitir una factura de prueba"
    ]
  },
  "Define tu promoción de apertura": {
    "m": 45,
    "img": "Tu promoción diseñada, como la vas a publicar",
    "s": [
      "Elige la promo y cuenta cuánto te cuesta en insumo con Pon precio a tus platillos.",
      "Verifica que aun con descuento el food cost no pase de 45%.",
      "Ponle fecha de término. Una promo sin fecha se vuelve tu precio normal."
    ],
    "e": "El 2x1 sobre el platillo estrella. Duplica el costo del que más te deja; un descuento menor suele funcionar igual.",
    "d": [
      "Calculaste el food cost de la promo",
      "La promo tiene fecha de inicio y de fin"
    ],
    "x": {
      "t": "Platillo de $32 con costo de $9.12",
      "r": [
        [
          "Precio normal · food cost",
          "$32 · 28.5%"
        ],
        [
          "Con 2x1: cobras",
          "$32"
        ],
        [
          "Costo de dos piezas",
          "$18.24"
        ],
        [
          "Food cost del 2x1",
          "57%"
        ],
        [
          "Alternativa: 20% de descuento",
          "$25.60 · 35.6%"
        ]
      ],
      "n": "El 2x1 te deja fuera de rango. El 20% de descuento atrae casi igual y sigue dejando utilidad."
    }
  },
  "Consigue 3 aliados locales": {
    "m": 90,
    "img": "Foto de la degustación que llevaste a los negocios vecinos",
    "s": [
      "Identifica 3 negocios de la cuadra que no compitan contigo pero compartan cliente.",
      "Llévales una degustación gratis a sus empleados, en persona.",
      "Propón algo concreto: descuento a su personal a cambio de que te recomienden."
    ],
    "e": "Confiar solo en volantes. La recomendación de un vecino llega mucho más lejos.",
    "d": [
      "Tres negocios probaron tu comida",
      "Al menos uno aceptó recomendarte"
    ]
  },
  "Prueba de cocina": {
    "m": 180,
    "img": "Foto de tu prueba de cocina en marcha, con el cronómetro visible",
    "s": [
      "Prepara cada platillo en condiciones reales, con tu equipo y tu personal.",
      "Cronometra desde que entra la orden hasta que sale el plato.",
      "Calcula cuántas órdenes por hora aguanta tu cocina. Ese es tu tope real de venta."
    ],
    "e": "Probar los platillos de uno en uno. En hora pico entran varias órdenes juntas, y ahí es donde se miden los tiempos reales.",
    "d": [
      "Tienes tiempo cronometrado por platillo",
      "Sabes cuántas órdenes por hora aguantas"
    ],
    "x": {
      "t": "Capacidad real",
      "r": [
        [
          "Tiempo por orden",
          "6 min"
        ],
        [
          "Estaciones simultáneas",
          "2"
        ],
        [
          "Órdenes por hora",
          "20"
        ],
        [
          "Horas pico al día",
          "3"
        ],
        [
          "Tope de venta en pico",
          "60 órdenes"
        ]
      ],
      "n": "Si tu punto de equilibrio pide 90 órdenes al día y tu cocina aguanta 60 en pico, el problema es de capacidad, no de marketing."
    }
  },
  "Simulacro de servicio": {
    "m": 240,
    "img": "Foto del simulacro con tus 20 invitados",
    "s": [
      "Invita a 20 personas a una hora fija y opera como día normal, cobrando de mentiras.",
      "Que alguien anote los cuellos de botella: dónde se acumula, qué falta, quién se queda parado.",
      "Corrige lo que salió mal y repite el simulacro una segunda vez."
    ],
    "e": "Hacer el simulacro con pocas personas y escalonadas. Con 20 al mismo tiempo aparecen los cuellos de botella.",
    "d": [
      "Hiciste al menos un simulacro con 20 personas a la vez",
      "Tienes lista escrita de qué falló"
    ]
  },
  "Define tu fecha de apertura": {
    "m": 30,
    "img": "Tu calendario con la fecha marcada y la cuenta hacia atrás",
    "s": [
      "Confirma que tienes permisos en mano y equipo instalado y probado.",
      "Cuenta hacia atrás las tareas críticas desde la fecha que quieres.",
      "Deja una semana de colchón. Siempre se atrasa algo."
    ],
    "e": "Anunciar la fecha antes de tener permisos. Conviene avisar cuando ya sea segura, para no gastar la expectativa.",
    "d": [
      "Tienes fecha con permisos ya obtenidos",
      "Tu cuenta hacia atrás incluye una semana de colchón"
    ]
  },
  "Checklist del día 1": {
    "m": 45,
    "img": "Foto de tu checklist impresa y pegada en la cocina",
    "s": [
      "Escribe todo: insumos, cambio en caja, terminal de pago, gas, hielo, uniformes, limpieza.",
      "Asigna un responsable con nombre a cada punto.",
      "Imprímela y pégala en la cocina. La memoria falla el día uno."
    ],
    "e": "El cambio en caja. Es lo más sencillo de la lista y lo que más se olvida el día uno.",
    "d": [
      "Tu checklist está impresa y pegada",
      "Cada punto tiene responsable con nombre"
    ]
  },
  "Prepara tu página de Facebook e Instagram": {
    "m": 30,
    "img": "Captura: tu página ya creada, con foto de perfil, portada y el botón de WhatsApp visible",
    "s": [
      "En la app de Facebook toca tu foto de perfil, luego Páginas y Crear. Ponle exactamente el nombre de tu negocio, sin agregar palabras como \"oficial\" o la colonia.",
      "Elige la categoría Restaurante y captura dirección, teléfono de WhatsApp y horario real. Ese horario es el que Meta le enseña a la gente.",
      "Cambia tu Instagram a cuenta profesional: Configuración, Tipo de cuenta, Cambiar a cuenta profesional. Luego enlázala con tu página desde Configuración de la página, Cuentas vinculadas.",
      "Sube foto de perfil (tu logo, cuadrado) y portada (tu mejor platillo, horizontal). Publica 6 fotos antes de anunciar: nadie confía en una página vacía."
    ],
    "e": "Anunciar con la página recién creada y sin publicaciones. La gente sí entra a ver quién eres antes de decidir, y una página vacía frena la visita.",
    "d": [
      "Tu página aparece al buscar tu negocio en Facebook",
      "Instagram y Facebook están enlazados",
      "Tienes al menos 6 publicaciones y tu WhatsApp visible"
    ]
  },
  "Toma las 9 fotos que sí venden": {
    "m": 60,
    "img": "Tus 9 fotos en cuadrícula: 3 de platillo, 3 de local, 3 de proceso",
    "s": [
      "Ponte junto a una ventana en la mañana o a las 6 de la tarde. Nunca uses flash ni la luz del techo: la comida se ve gris.",
      "Toma 3 fotos de platillo: una desde arriba, una de frente a la altura de la mesa, y una a medio comer o con la mano sirviendo. La tercera es la que más funciona.",
      "Toma 3 del lugar: la fachada con la cortina abierta, el interior con gente si se puede, y un detalle bonito de tu barra o tu plancha.",
      "Toma 3 del proceso: las manos preparando, el vapor saliendo, el trompo girando. El movimiento detiene el dedo.",
      "Guárdalas en un álbum del celular llamado \"Anuncios\". Vas a usarlas durante meses."
    ],
    "e": "Usar fotos de internet o de catálogo. La gente nota que no es tu comida, y cuando llega y no se parece, no vuelve.",
    "d": [
      "Tienes 9 fotos propias tomadas con luz natural",
      "Están juntas en un álbum del celular",
      "Al menos una tiene movimiento o manos"
    ],
    "x": {
      "t": "Qué tanto cambia la foto",
      "r": [
        [
          "Foto con flash de noche · gente que se detiene",
          "1 de cada 100"
        ],
        [
          "Foto con luz de ventana · gente que se detiene",
          "3 de cada 100"
        ],
        [
          "Mismo presupuesto de $150 al día",
          "el triple de alcance útil"
        ]
      ],
      "n": "La foto es lo más barato de arreglar y lo que más mueve tus resultados. Antes de subir presupuesto, cambia la foto."
    }
  },
  "Instala el Administrador de anuncios": {
    "m": 20,
    "img": "Captura: la pantalla de inicio del Administrador de anuncios con el botón Crear",
    "s": [
      "Descarga \"Meta Ads Manager\" (Administrador de anuncios) de la tienda de tu celular. Es gratis y es de Meta.",
      "Entra con la misma cuenta de Facebook donde creaste tu página.",
      "La primera vez te pide crear una cuenta publicitaria: elige México, peso mexicano y tu zona horaria. Esto no se puede cambiar después, revísalo bien.",
      "Agrega tu tarjeta en Configuración de pagos. Meta te cobra cuando acumulas cierto monto, no por adelantado."
    ],
    "e": "Usar el botón azul de \"Promocionar publicación\". Es más fácil, pero no te deja elegir radio exacto ni ver el costo por resultado, y suele salir más caro por el mismo dinero.",
    "d": [
      "Tienes la app instalada y tu cuenta en pesos mexicanos",
      "Tu método de pago está cargado",
      "Encuentras el botón Crear en la app"
    ]
  },
  "Tu primer anuncio: 3 km a la redonda": {
    "m": 40,
    "img": "Captura: el mapa del anuncio con el círculo de 3 km alrededor de tu negocio",
    "s": [
      "En la app toca Crear, y elige el objetivo Interacción si quieres que te escriban, o Tráfico si quieres que vean tu menú. Para empezar: Interacción, con destino Mensajes de WhatsApp.",
      "En Ubicación borra \"México\" y escribe tu dirección. Baja el radio a 3 km. Este es el paso que más dinero te ahorra.",
      "Edad de 18 a 55. No pongas intereses ni segmentaciones raras: en un radio de 3 km el algoritmo trabaja mejor solo.",
      "Sube tu mejor foto de platillo, pega tu texto, y en el botón elige Enviar mensaje de WhatsApp.",
      "Antes de publicar revisa la vista previa en Instagram y en Facebook. Si el texto se corta feo, acórtalo."
    ],
    "e": "Dejar el radio en 25 km o en toda la ciudad. Le pagas a Meta por enseñarle tu taquería a gente que vive a 40 minutos y nunca va a cruzar la ciudad por unos tacos.",
    "d": [
      "Tu anuncio está activo con radio de 3 km",
      "El botón lleva a tu WhatsApp",
      "La vista previa se ve bien en las dos redes"
    ],
    "x": {
      "t": "Mismo presupuesto, distinto radio",
      "r": [
        [
          "Radio 25 km · personas alcanzadas",
          "9,800"
        ],
        [
          "Radio 25 km · las que viven cerca",
          "~700"
        ],
        [
          "Radio 3 km · personas alcanzadas",
          "3,100"
        ],
        [
          "Radio 3 km · las que viven cerca",
          "3,100"
        ],
        [
          "Clientes potenciales reales",
          "4 veces más"
        ]
      ],
      "n": "Menos alcance y más resultados. En comida, cerca vale más que mucho."
    }
  },
  "Define cuánto invertir al día": {
    "m": 25,
    "img": "Captura: la pantalla de presupuesto con tus $150 diarios y los 5 días de duración",
    "s": [
      "Empieza con $100 a $150 pesos al día durante 5 días. Con menos de $80 Meta no junta datos suficientes para aprender.",
      "No lo pongas todo en un solo anuncio: corre 2 anuncios con la misma foto y distinto texto, o el mismo texto y distinta foto. A los 5 días uno va a ganar claramente.",
      "Apaga el que perdió y pásale su presupuesto al que ganó. Eso es todo el secreto.",
      "Sube el presupuesto de a poco: máximo 20% cada 3 días. Si lo duplicas de golpe, Meta reinicia su aprendizaje y el costo sube.",
      "Fija tu tope mensual y no lo pases hasta tener un anuncio que ya te trae clientes."
    ],
    "e": "Gastar $2,000 en un solo día de apertura. Un anuncio necesita días para aprender a quién enseñarse; el mismo dinero repartido en dos semanas rinde mucho más.",
    "d": [
      "Tienes 2 anuncios corriendo con presupuesto de prueba",
      "Sabes tu tope mensual",
      "Anotaste la fecha en que vas a comparar"
    ],
    "x": {
      "t": "Tu primer mes, presupuesto sugerido",
      "r": [
        [
          "Semana 1 · prueba, 2 anuncios a $75 c/u",
          "$1,050"
        ],
        [
          "Semana 2 · el ganador a $150 al día",
          "$1,050"
        ],
        [
          "Semanas 3 y 4 · el ganador a $180 al día",
          "$2,520"
        ],
        [
          "Inversión del mes",
          "$4,620"
        ],
        [
          "Si cada cliente deja $200 de utilidad",
          "con 24 clientes ya salió"
        ]
      ],
      "n": "La pregunta correcta no es cuánto gastas, es cuánto te cuesta traer un cliente. Si te cuesta $40 traer a alguien que deja $200, invierte todo lo que puedas."
    }
  },
  "Escribe el texto que hace que vengan": {
    "m": 30,
    "img": "Captura: la vista previa de tu anuncio como se ve en Instagram",
    "s": [
      "Línea 1, el antojo: nombra el platillo con detalle sensorial. \"Tacos de pastor con piña asada, del trompo directo a tu plato.\"",
      "Línea 2, la razón para hoy: precio, promoción con fecha, o algo que solo tú tienes. \"Martes de 3 tacos por $59, hasta el 30 de agosto.\"",
      "Línea 3, cómo llegar: calle y referencia real, no solo la colonia. \"Av. Juárez 214, frente a la farmacia. Abrimos 6 a 11 pm.\"",
      "Cierra con una instrucción directa: \"Mándanos mensaje y te apartamos mesa.\"",
      "Léelo en voz alta. Si suena a folleto, quítale adjetivos: \"delicioso\", \"único\", \"el mejor sabor\" no convencen a nadie."
    ],
    "e": "Escribir un párrafo largo de historia familiar. Se lee en dos segundos y medio: lo que no cabe en tres líneas no se lee.",
    "d": [
      "Tu texto tiene antojo, razón y dirección",
      "Cabe en tres líneas cortas",
      "Alguien ajeno al negocio supo a dónde llegar con solo leerlo"
    ]
  },
  "Lee tus resultados sin volverte loco": {
    "m": 20,
    "img": "Captura: tu tablero con alcance, costo por resultado y mensajes",
    "s": [
      "Abre la app y mira solo tres columnas: personas alcanzadas, costo por resultado, y resultados (mensajes o clics).",
      "El número que manda es el costo por resultado. En comida local, un mensaje de WhatsApp entre $8 y $25 pesos está bien; arriba de $40 algo hay que cambiar.",
      "Si el costo está alto pero el alcance es bueno, el problema es la foto o el texto. Si el alcance está bajo, el problema es el presupuesto o el radio.",
      "No revises cada hora. Deja correr 3 días completos antes de juzgar: los primeros dos días Meta está aprendiendo y el costo siempre sale más caro."
    ],
    "e": "Apagar el anuncio el primer día porque \"no funcionó\". Casi todos los anuncios se ven mal el día uno y se acomodan al tercero.",
    "d": [
      "Sabes tu costo por resultado",
      "Dejaste correr al menos 3 días antes de decidir",
      "Identificaste si el problema es creativo o de configuración"
    ],
    "x": {
      "t": "Cómo leer tu tablero",
      "r": [
        [
          "Invertiste en 5 días",
          "$750"
        ],
        [
          "Mensajes recibidos",
          "38"
        ],
        [
          "Costo por mensaje",
          "$19.70"
        ],
        [
          "De esos, llegaron al negocio",
          "11"
        ],
        [
          "Costo real por cliente",
          "$68"
        ],
        [
          "Si tu ticket promedio es $200",
          "vale la pena repetir"
        ]
      ],
      "n": "Compara siempre el costo por cliente contra tu ticket. Mientras traer a alguien cueste menos que la utilidad que deja, sigue invirtiendo."
    }
  },
  "Contesta y convierte en WhatsApp": {
    "m": 25,
    "img": "Captura: tus respuestas rápidas guardadas en WhatsApp Business",
    "s": [
      "Activa WhatsApp Business (es gratis) y pon tu mensaje de bienvenida automático con horario y dirección.",
      "Crea 3 respuestas rápidas en Herramientas, Respuestas rápidas: el menú con precios, la ubicación con liga de mapa, y el horario.",
      "Contesta en menos de 10 minutos durante tus horas de venta. Después de 30 minutos la mitad ya comió en otro lado.",
      "Responde también los comentarios del anuncio, aunque sean preguntas obvias. Cada comentario contestado le enseña el anuncio a más gente, gratis.",
      "Guarda el número de quien te escribió. Esa lista es tuya, no de Meta, y te sirve para avisar de promociones."
    ],
    "e": "Dejar los comentarios sin responder. Meta interpreta que el anuncio no genera conversación y deja de mostrarlo, aunque estés pagando.",
    "d": [
      "Tienes WhatsApp Business con mensaje de bienvenida",
      "Tus 3 respuestas rápidas están guardadas",
      "Contestas comentarios el mismo día"
    ]
  },
  "Repite lo que funcionó": {
    "m": 30,
    "img": "Captura: tus dos anuncios comparados, con el ganador marcado",
    "s": [
      "Agenda 20 minutos fijos cada lunes. Es la única rutina de marketing que necesitas.",
      "Revisa cuál anuncio tuvo el costo por resultado más bajo la semana pasada.",
      "Duplícalo (botón Duplicar), cámbiale solo la foto, y déjalo correr contra el original. Siempre debes tener dos compitiendo.",
      "Cambia la foto cada 3 semanas aunque funcione: la misma imagen deja de detener a la gente que ya la vio.",
      "Guarda en una nota de tu celular qué foto y qué texto ganó cada mes. En medio año vas a saber exactamente qué le gusta a tu zona."
    ],
    "e": "Dejar el mismo anuncio corriendo tres meses. Funciona bien las primeras semanas y luego el costo sube solo, porque tu zona ya lo vio muchas veces.",
    "d": [
      "Tienes cita fija semanal en tu calendario",
      "Siempre hay dos anuncios compitiendo",
      "Llevas tu nota de qué ganó cada mes"
    ]
  },
  "Reclama tu Perfil de Empresa": {
    "m": 30,
    "img": "Captura: tu ficha verificada, con el aviso de Google confirmando la propiedad",
    "s": [
      "Busca tu negocio en Google Maps. Si ya aparece, toca el nombre y luego \"¿Es tu empresa?\". Si no aparece, entra a google.com/business y toca Agregar tu empresa.",
      "Escribe el nombre EXACTO de tu rótulo. Nada de \"Tacos El Güero - Los mejores de Coyoacán\": Google penaliza las palabras clave metidas en el nombre y puede suspender tu ficha.",
      "Elige la categoría principal con precisión: \"Taquería\", no \"Restaurante\". La categoría es el factor que más pesa para aparecer en las búsquedas de tu giro.",
      "Agrega 2 o 3 categorías secundarias reales: \"Restaurante mexicano\", \"Comida para llevar\", \"Servicio de comida a domicilio\".",
      "Verifica con el método que te ofrezca: video, postal o teléfono. El video es el más rápido; ten a mano tu rótulo, tu cocina y tu comprobante de domicilio."
    ],
    "e": "Meter palabras clave o la colonia en el nombre del negocio. Da un empujón corto y termina en suspensión de la ficha, que es lo peor que te puede pasar.",
    "d": [
      "Tu ficha aparece con la insignia de verificado",
      "La categoría principal es la de tu giro exacto",
      "Tienes 2 o 3 categorías secundarias"
    ],
    "x": {
      "t": "Por qué importa la categoría",
      "r": [
        [
          "Categoría \"Restaurante\" · búsquedas donde apareces",
          "genéricas"
        ],
        [
          "Categoría \"Taquería\" · búsquedas donde apareces",
          "\"tacos cerca de mí\""
        ],
        [
          "Fichas verificadas contra no verificadas",
          "muchas más visitas"
        ],
        [
          "Costo de verificar",
          "$0"
        ]
      ],
      "n": "Esta lección es gratis y es la que más mueve la aguja de todo el curso. Hazla hoy."
    }
  },
  "Llena tu perfil al 100%": {
    "m": 45,
    "img": "Captura: tu ficha con todos los campos llenos y el indicador de perfil completo",
    "s": [
      "Dirección exacta con número. Si es local interior, escríbelo: \"Local 4, Plaza del Sol\". Luego arrastra el pin al punto real de tu puerta, no al centro de la manzana.",
      "Horario de cada día por separado, incluidos los días que cierras. Agrega horarios especiales de días festivos: Google los muestra y evita que alguien llegue a puerta cerrada.",
      "Teléfono con WhatsApp y tu sitio web. Si no tienes sitio, pon tu Instagram o tu menú en línea: cualquier enlace es mejor que el campo vacío.",
      "Marca todos los atributos que apliquen: acepta tarjeta, servicio a domicilio, para llevar, wifi, accesible en silla de ruedas, terraza, apto para niños, baño. Cada atributo te mete en un filtro de búsqueda distinto.",
      "Llena \"Desde el negocio\": propietario local, negocio familiar. Aparece como insignia y genera cercanía."
    ],
    "e": "Dejar el pin donde Google lo puso por defecto. Si el pin está a media cuadra, las indicaciones llevan a tu cliente al lugar equivocado y eso sí se refleja en las reseñas.",
    "d": [
      "Tu pin cae exactamente en tu puerta",
      "Tienes horarios de los 7 días y de festivos",
      "Marcaste todos los atributos que aplican"
    ]
  },
  "Sube las fotos que te posicionan": {
    "m": 60,
    "img": "Tu cuadrícula de 20 fotos en la ficha: fachada, platillos, interior y equipo",
    "s": [
      "Empieza por las tres obligatorias: logo (cuadrado), portada (horizontal, tu mejor platillo) y fachada con el rótulo visible y la cortina abierta.",
      "Sube 10 de platillos, una por platillo estrella, con luz de ventana. Nómbralas antes de subirlas: \"tacos-de-pastor.jpg\" en lugar de \"IMG_4821.jpg\".",
      "Sube 4 del interior: mesas puestas, la barra, la cocina limpia y una con gente comiendo (pide permiso).",
      "Sube 3 del equipo trabajando: manos preparando, el trompo girando, alguien sirviendo. Estas son las que más se ven.",
      "Agenda 3 fotos nuevas cada semana, siempre el mismo día. Google favorece las fichas con fotos recientes, y las viejas dejan de detener a la gente."
    ],
    "e": "Subir 30 fotos el primer día y ninguna después. Google lee la frecuencia, no solo la cantidad: tres por semana durante un mes rinde más que treinta de golpe.",
    "d": [
      "Tienes 20 fotos o más en tu ficha",
      "Todas son propias y con luz natural",
      "Tienes agendado tu día de subir fotos"
    ],
    "x": {
      "t": "Lo que cambia con las fotos",
      "r": [
        [
          "Ficha con 3 fotos · solicitudes de indicaciones",
          "base"
        ],
        [
          "Ficha con 20+ fotos",
          "muy por arriba"
        ],
        [
          "Fotos nuevas cada semana",
          "sube el posicionamiento"
        ],
        [
          "Costo",
          "$0 y tu celular"
        ]
      ],
      "n": "Es el trabajo mejor pagado por hora que existe en tu negocio: gratis, y decide quién aparece primero."
    }
  },
  "Escribe tu descripción y tus servicios": {
    "m": 40,
    "img": "Captura: tu descripción de 750 caracteres escrita en la ficha",
    "s": [
      "Abre Google Maps y escribe lo que buscaría tu cliente: \"tacos cerca de mí\", \"desayunos [tu colonia]\", \"comida para llevar [tu zona]\". Anota las frases que salen en las sugerencias: esas son las búsquedas reales de tu zona.",
      "Escribe 750 caracteres usando esas frases de forma natural. Primera oración: qué eres y dónde. Después: tus platillos con nombre propio, tu horario fuerte y tus formas de pago.",
      "Menciona tus referencias de ubicación: \"frente a la farmacia\", \"a una cuadra del metro\". La gente busca así y Google lo lee.",
      "No repitas la misma palabra clave cinco veces. Google lo detecta y castiga; una o dos menciones naturales bastan.",
      "Da de alta tus servicios uno por uno: comer en el lugar, para llevar, entrega a domicilio, eventos. Cada uno es una puerta de entrada distinta."
    ],
    "e": "Copiar la descripción de otro negocio o llenarla de adjetivos. Google compara textos, y \"el mejor sabor, calidad y servicio\" no aparece en ninguna búsqueda de nadie.",
    "d": [
      "Tu descripción usa frases que la gente sí busca",
      "Menciona referencias reales de ubicación",
      "Tus servicios están dados de alta uno por uno"
    ]
  },
  "Carga tu menú y tus productos": {
    "m": 50,
    "img": "Captura: tus platillos cargados en la ficha con foto, descripción y precio",
    "s": [
      "En tu ficha entra a Menú (o Productos si tu categoría no muestra menú) y da de alta tus 10 platillos estrella.",
      "Cada platillo con su nombre real, una descripción de una línea con los ingredientes, su precio exacto y su foto propia.",
      "Usa los precios que salieron de Pon precio a tus platillos, no números redondos inventados. Si el precio del anuncio no coincide con el de la caja, pierdes la venta y ganas una mala reseña.",
      "Agrupa por secciones: entradas, fuertes, bebidas, postres. Aparece ordenado y se ve profesional.",
      "Actualiza los precios el mismo día que los cambias en tu carta física."
    ],
    "e": "Cargar solo cuatro platillos \"de muestra\". El menú incompleto hace que el cliente se vaya a la ficha del vecino que sí puso todo.",
    "d": [
      "Tus 10 estrella están cargados con foto y precio",
      "Los precios coinciden con tu carta física",
      "Están agrupados por secciones"
    ]
  },
  "Aprende a detectar al cliente satisfecho": {
    "m": 25,
    "img": "Escena: alguien comiendo con gesto de gusto, el momento exacto de pedir la reseña",
    "s": [
      "Aprende las 5 señales: (1) se comió todo y limpió el plato, (2) dijo algo bueno en voz alta, (3) le tomó foto a la comida, (4) pidió algo más o repitió, (5) vino recomendado por alguien.",
      "El momento correcto es justo cuando pasa la señal, con el plato todavía en la mesa. No en la puerta cuando ya va de salida y con las manos ocupadas.",
      "Nunca lo pidas si algo salió mal, si esperó de más, o si notas prisa o mal gesto. Ahí lo que toca es resolver, no pedir.",
      "Que lo pida quien atendió, no el cajero. La relación ya está hecha y el sí llega más fácil.",
      "Una regla simple: pide máximo a 3 mesas por turno, a las que dieron señal clara. Vale más pocas reseñas de 5 estrellas que muchas tibias."
    ],
    "e": "Pedirle a todos por igual, incluido a quien salió a medias. Ahí es donde nacen las reseñas de 3 estrellas, que pesan más de lo que crees en tu promedio.",
    "d": [
      "Puedes nombrar las 5 señales de memoria",
      "Identificaste al menos 3 clientes satisfechos en un turno",
      "Sabes en qué casos NO pedirla"
    ],
    "x": {
      "t": "Por qué pedirle solo al satisfecho",
      "r": [
        [
          "20 reseñas · 18 de cinco y 2 de cuatro",
          "4.9 ★"
        ],
        [
          "20 reseñas pedidas a todos · mezcladas",
          "4.2 ★"
        ],
        [
          "Lo que muestra Google arriba de 4.7",
          "insignia y mejor posición"
        ],
        [
          "Umbral donde la gente duda",
          "abajo de 4.3 ★"
        ]
      ],
      "n": "La diferencia entre 4.9 y 4.2 no es la comida: es a quién le pediste la reseña."
    }
  },
  "Crea tu QR de reseñas": {
    "m": 25,
    "img": "Tu QR impreso en un pequeño soporte de mesa, junto a la frase de la reseña",
    "s": [
      "Entra a tu Perfil de Empresa desde el celular, toca Reseñas y busca \"Obtener más reseñas\" o \"Compartir formulario de reseña\". Google te da un enlace corto tipo g.page/r/…",
      "Copia ese enlace: abre directo el formulario con las estrellas listas, sin que la persona tenga que buscarte.",
      "Convierte el enlace en QR con cualquier generador gratuito. Descárgalo en PNG grande.",
      "Diseña la tarjeta: el QR grande al centro, arriba la frase \"¿Nos dejarías una reseña? Nos ayudarías muchísimo\", abajo tu nombre y tus estrellas actuales.",
      "Imprime 10 en papel grueso y mándalas plastificar. Con salsa y manos grasosas, el papel simple dura dos días."
    ],
    "e": "Usar un QR que lleva a tu ficha en lugar de al formulario. La persona tiene que buscar el botón de escribir reseña y ahí se pierden la mitad.",
    "d": [
      "Tu QR abre directo el formulario con estrellas",
      "Tienes 10 tarjetas impresas y plastificadas",
      "Probaste el QR con tu propio teléfono"
    ]
  },
  "Coloca el QR donde sí funciona": {
    "m": 30,
    "img": "Los cinco puntos de colocación: mesa, ticket, mostrador, empaque y entrada",
    "s": [
      "Punto 1, en la mesa junto al salero: es el que más funciona, porque está ahí en el momento del gusto.",
      "Punto 2, en el portacuentas o junto al ticket: llega justo cuando la persona ya decidió que estuvo bien.",
      "Punto 3, en el mostrador de la caja, a la altura de la vista.",
      "Punto 4, pegado en el empaque de la comida para llevar: alcanza a quien no se sentó contigo.",
      "Punto 5, en la puerta al salir, con la tarjeta a la mano de quien despide.",
      "Prueba dos semanas, cuenta cuántas reseñas entraron y quédate con los dos puntos que más trajeron."
    ],
    "e": "Un solo QR pegado en la pared del fondo. Nadie se levanta a escanear algo que está lejos: tiene que estar al alcance de la mano.",
    "d": [
      "Tienes QR en los 5 puntos",
      "Llevas la cuenta de reseñas nuevas por semana",
      "Identificaste tus 2 puntos ganadores"
    ]
  },
  "Enseña a tu equipo la frase exacta": {
    "m": 30,
    "img": "Alguien del equipo entregando la tarjeta con el QR a un cliente en la mesa",
    "s": [
      "La frase es corta y no presiona: \"¿Nos dejarías una reseña? Nos ayudarías muchísimo.\" Nada más. Sin explicar, sin insistir.",
      "Se entrega la tarjeta con el QR en la mano mientras se dice. El objeto físico hace la mitad del trabajo.",
      "Si dice que no o no contesta, se responde \"sin problema, gracias por venir\" y se retira la tarjeta. Nunca se repite la petición.",
      "Nunca se ofrece nada a cambio: ni descuento, ni bebida, ni postre. Google prohíbe incentivar reseñas y puede borrarte todas.",
      "Ensáyalo dos turnos completos con tu equipo y revisa juntos cuántas entraron. Cuando ven el número subir, lo hacen solos."
    ],
    "e": "Ofrecer un refresco gratis por la reseña. Además de prohibido, te trae reseñas huecas de una línea que Google detecta y filtra.",
    "d": [
      "Todo tu equipo dice la misma frase",
      "Nadie ofrece nada a cambio",
      "Ensayaron al menos dos turnos"
    ]
  },
  "Responde todas las reseñas": {
    "m": 30,
    "img": "Captura: tus reseñas con respuesta del propietario debajo de cada una",
    "s": [
      "Responde en menos de 48 horas. Google cuenta la actividad de la ficha, y quien lee ve que estás presente.",
      "A las de 5 estrellas: agradece por su nombre y menciona el platillo que pidió. \"Gracias Laura, nos alegra que el pastor te haya gustado. Te esperamos el jueves.\" Dos líneas.",
      "A las de 1 a 3 estrellas: agradece, reconoce lo que pasó sin excusas, di qué vas a corregir y ofrece resolverlo en privado. Nunca discutas ni des explicaciones largas.",
      "No copies y pegues la misma respuesta. Se nota, y la respuesta genérica resta credibilidad.",
      "La respuesta a una mala reseña no es para quien se quejó: es para los siguientes cien que la van a leer."
    ],
    "e": "Defenderse o dar explicaciones largas en una mala reseña. Quien lee no juzga lo que pasó, juzga cómo respondiste.",
    "d": [
      "No tienes reseñas sin responder",
      "Tus respuestas mencionan el nombre y el platillo",
      "Ninguna respuesta está copiada de otra"
    ]
  },
  "Publica novedades cada semana": {
    "m": 20,
    "img": "Captura: tu publicación semanal en la ficha con foto y oferta",
    "s": [
      "En tu ficha entra a Publicaciones y elige Novedad, Oferta o Evento.",
      "Cada semana, mismo día: una foto nueva, dos líneas de texto y un botón. Rota entre platillo del día, oferta con fecha, y algo que pasa en el negocio.",
      "Las publicaciones caducan a los 7 días, así que la constancia es el punto: una ficha con publicación de esta semana se ve viva.",
      "Usa el botón de Llamar o Pedir indicaciones, no el de Más información. Los dos primeros llevan a acción directa.",
      "Agéndalo junto a tu revisión de anuncios del lunes: son 20 minutos que cubren las dos cosas."
    ],
    "e": "Publicar tres veces la primera semana y abandonarlo. Google mide constancia; una publicación semanal sostenida vale más que cinco de golpe.",
    "d": [
      "Tienes publicación de esta semana",
      "Tu día de publicar está en el calendario",
      "Usas botones de acción directa"
    ]
  },
  "Define el puesto antes de buscar": {
    "m": 20,
    "img": "Hoja con el puesto definido en cinco renglones",
    "s": [
      "Escribe en una hoja cinco cosas: qué va a hacer exactamente (no \"ayudar\", sino \"preparar la plancha, cortar verdura, lavar loza\"), el horario con hora de entrada y salida, el sueldo semanal, el día de descanso y a quién le reporta.",
      "Decide si necesitas cocinero, ayudante de cocina o alguien de mostrador. No es lo mismo y el sueldo cambia mucho.",
      "Calcula el sueldo con prestaciones incluidas, no el sueldo pelón: al sueldo súmale entre 25% y 30% por IMSS, aguinaldo y vacaciones. Ese es tu costo real.",
      "Verifica en Números que ese costo real cabe en tus gastos fijos. Si no cabe, ajusta el puesto o las horas antes de publicar.",
      "Ponle nombre al puesto tal como lo vas a publicar: \"Ayudante de cocina, turno matutino, colonia Centro\"."
    ],
    "e": "Contratar \"alguien que me ayude\". Sin puesto definido nadie sabe qué hacer, y a los quince días vuelves a buscar.",
    "d": [
      "Tienes el puesto escrito en cinco renglones",
      "Sabes tu costo real con prestaciones",
      "Verificaste que cabe en tus gastos fijos"
    ],
    "x": {
      "t": "Tu costo real de un ayudante",
      "r": [
        [
          "Sueldo semanal",
          "$1,800"
        ],
        [
          "Al mes",
          "$7,800"
        ],
        [
          "Más prestaciones (28%)",
          "+$2,184"
        ],
        [
          "Costo real al mes",
          "$9,984"
        ],
        [
          "Lo que debes presupuestar",
          "$10,000"
        ]
      ],
      "n": "Casi todo mundo presupuesta $7,800 y se sorprende con la diferencia. Los $2,184 no son opcionales: son la ley."
    }
  },
  "Pon tus tres filtros obligatorios": {
    "m": 15,
    "img": "Tres filtros marcados: experiencia, distancia y solicitud",
    "s": [
      "Filtro 1 · Mínimo 6 meses de experiencia en cocina, en un solo lugar. No importa si fue una fonda o un restaurante grande: importa que aguantó seis meses.",
      "Filtro 2 · Que viva a máximo 5 km de tu local. Este filtro es el que más rotación te ahorra y el que casi nadie aplica.",
      "Filtro 3 · Que traiga la solicitud de empleo de papelería llena a mano, con foto. Si no la trae, no hay entrevista.",
      "Escribe los tres filtros en tu publicación, tal cual. Vas a recibir menos candidatos, pero los que lleguen van a servir.",
      "No negocies los filtros por simpatía. El día que le des la vuelta a uno, es el día en que empieza el problema."
    ],
    "e": "Bajar un filtro porque \"se ve buena persona\". Los tres filtros no miden si es buena persona: miden si va a durar.",
    "d": [
      "Tus tres filtros están escritos",
      "Están en tu publicación",
      "Decidiste no negociarlos"
    ],
    "x": {
      "t": "Por qué estos tres",
      "r": [
        [
          "6 meses de cocina",
          "ya sabe el ritmo y el calor"
        ],
        [
          "Vivir a 5 km",
          "llega temprano y no gasta en pasajes"
        ],
        [
          "Solicitud llena a mano",
          "muestra orden y compromiso"
        ],
        [
          "De 20 candidatos",
          "te quedan 5"
        ],
        [
          "De esos 5",
          "los 5 sirven"
        ]
      ],
      "n": "Filtrar antes de entrevistar te ahorra diez entrevistas inútiles. El filtro trabaja por ti mientras tú cocinas."
    }
  },
  "Publica en los grupos de bolsa de trabajo": {
    "m": 30,
    "img": "Publicación de vacante en un grupo de empleo de Facebook",
    "s": [
      "En Facebook busca \"bolsa de trabajo\" más el nombre de tu ciudad o tu colonia. Vas a encontrar varios grupos con miles de personas de tu zona. Pide entrar a cinco.",
      "Escribe la publicación así: puesto, colonia, horario, sueldo semanal, los tres requisitos y cómo contactarte. Corta y directa.",
      "Pon el sueldo. Las vacantes sin sueldo reciben la mitad de respuestas y atraen a quien está desesperado, no a quien te conviene.",
      "Agrega una foto de tu local o de tu cocina limpia. La vacante con foto se ve real; la que no, parece estafa.",
      "Pide que te escriban por WhatsApp con una frase clave, por ejemplo \"vengo por la vacante de cocina\". Así separas a quien leyó de quien solo reaccionó.",
      "Vuelve a publicar cada tres días, no todos los días. Publicar diario te saca del grupo por spam.",
      "Complementa con un cartel impreso en tu propia cortina: quien pasa por tu calle ya vive cerca."
    ],
    "e": "Publicar sin sueldo y sin horario. Te llenas de mensajes de gente que ni siquiera puede cubrir el turno.",
    "d": [
      "Estás en al menos 5 grupos de tu zona",
      "Tu publicación trae sueldo, horario y los tres requisitos",
      "Tienes un cartel en tu local"
    ],
    "x": {
      "t": "Tu publicación, línea por línea",
      "r": [
        [
          "Título",
          "Ayudante de cocina · col. Centro"
        ],
        [
          "Horario",
          "L a S, 9 a 6, descanso domingo"
        ],
        [
          "Sueldo",
          "$1,800 a la semana"
        ],
        [
          "Requisitos",
          "6 meses cocina · vivir cerca · solicitud"
        ],
        [
          "Contacto",
          "WhatsApp con la frase clave"
        ],
        [
          "Costo total",
          "$0"
        ]
      ],
      "n": "Este canal es gratis y te da candidatos de tu propia colonia. Antes de pagar un anuncio, agota los cinco grupos."
    }
  },
  "Pide la solicitud de empleo de papelería": {
    "m": 15,
    "img": "Solicitud de empleo llenada a mano con fotografía",
    "s": [
      "Pide la solicitud de empleo común, la que venden en cualquier papelería por unos pesos. Llenada a mano, con fotografía pegada.",
      "Que la traiga el día de la entrevista, ya llena. No se la llenes tú ni le des la hoja ahí mismo: la tarea es parte de la prueba.",
      "Cuando la recibas, revisa cuatro cosas antes de hablar: que esté completa sin campos vacíos, que la letra se entienda, que el domicilio esté escrito y que traiga teléfonos de sus trabajos anteriores.",
      "La solicitud llena a mano te dice cómo va a trabajar: quien la entrega completa y limpia suele ser ordenado en la cocina. Quien la trae a medias, también trabaja a medias.",
      "Guarda todas las solicitudes en una carpeta física, aunque no contrates. Cuando necesites cubrir un turno de urgencia, ahí tienes a quién llamar.",
      "Pídele también copia de INE y comprobante de domicilio: los vas a necesitar para el alta en el IMSS."
    ],
    "e": "Aceptar \"luego se la traigo\". Quien no cumple el primer compromiso antes de entrar, tampoco cumple los de adentro.",
    "d": [
      "Tienes solicitud llena a mano con foto",
      "Revisaste los cuatro puntos",
      "Tienes copia de INE y comprobante de domicilio"
    ],
    "x": {
      "t": "Qué revisar en la solicitud",
      "r": [
        [
          "Campos vacíos",
          "ninguno"
        ],
        [
          "Letra",
          "que se entienda"
        ],
        [
          "Domicilio completo",
          "con calle y colonia"
        ],
        [
          "Teléfonos anteriores",
          "al menos uno"
        ],
        [
          "Foto pegada",
          "sí"
        ],
        [
          "Costo para ti",
          "$0"
        ]
      ],
      "n": "Es el filtro más barato que existe y te dice más que media hora de entrevista. Una solicitud a medias te ahorró el problema."
    }
  },
  "Verifica que viva a 5 km": {
    "m": 10,
    "img": "Mapa con el radio de 5 km alrededor del local",
    "s": [
      "Toma el domicilio de la solicitud y búscalo en el mapa de tu celular. Mide la distancia real hasta tu local.",
      "Si pasa de 5 km, calcula cuánto va a gastar en pasajes al mes. Muchas veces son $1,200 o más: casi un cuarto de su sueldo.",
      "Pregúntale cómo se va a trasladar y cuánto tarda. Si son dos camiones y hora y media, va a llegar tarde tarde o temprano, y no por flojera.",
      "El que vive cerca puede cubrirte una urgencia, cerrar tarde sin miedo y llegar caminando cuando llueve. Eso no lo compras con sueldo.",
      "Si te llega alguien excelente que vive lejos, la única salida honesta es ajustar el sueldo o el horario para que le funcione. Si no puedes, no lo contrates: se va a ir solo."
    ],
    "e": "Contratar a alguien de la otra punta de la ciudad porque cayó bien. Es la causa número uno de renuncia al mes.",
    "d": [
      "Mediste la distancia real en el mapa",
      "Preguntaste cómo se traslada y cuánto tarda",
      "Descartaste a quien no puede sostener el traslado"
    ],
    "x": {
      "t": "Lo que cuesta vivir lejos",
      "r": [
        [
          "Vive a 3 km",
          "llega caminando, $0 de pasaje"
        ],
        [
          "Vive a 12 km",
          "$1,200 al mes en pasajes"
        ],
        [
          "Sobre un sueldo de $7,800",
          "el 15% de su sueldo"
        ],
        [
          "Riesgo de renuncia",
          "alto al primer mes"
        ],
        [
          "Riesgo de retardos",
          "alto todos los días"
        ]
      ],
      "n": "No es un capricho tuyo: es que el traslado se le come el sueldo. Contratar cerca es cuidarlo y cuidarte."
    }
  },
  "Confirma sus 6 meses de cocina": {
    "m": 15,
    "img": "Llamada al trabajo anterior con el guion de tres preguntas",
    "s": [
      "Toma el teléfono del trabajo anterior que puso en la solicitud y llama. Tres minutos, tres preguntas.",
      "Pregunta 1 · \"¿Cuánto tiempo trabajó con ustedes y qué hacía?\" — con esto verificas los seis meses y el puesto real.",
      "Pregunta 2 · \"¿Cómo era su asistencia?\" — la respuesta a esta pregunta predice más que todo lo demás.",
      "Pregunta 3 · \"¿Lo volvería a contratar?\" — la pausa antes de responder te dice tanto como la respuesta.",
      "Si el teléfono no existe o nadie contesta después de dos intentos, trátalo como experiencia no comprobada. No lo descartes, pero tampoco lo cuentes.",
      "Si no tiene los seis meses pero tiene ganas evidentes, considéralo solo para ayudante y dilo claro: entra a aprender, con sueldo de ayudante."
    ],
    "e": "No llamar \"por no molestar\". La llamada dura tres minutos y te ahorra tres meses de problema.",
    "d": [
      "Llamaste al menos a un trabajo anterior",
      "Confirmaste tiempo y puesto",
      "Preguntaste por asistencia"
    ],
    "x": {
      "t": "Tus tres preguntas",
      "r": [
        [
          "¿Cuánto tiempo y qué hacía?",
          "verifica la experiencia"
        ],
        [
          "¿Cómo era su asistencia?",
          "predice su comportamiento"
        ],
        [
          "¿Lo volvería a contratar?",
          "la pausa te dice todo"
        ],
        [
          "Duración de la llamada",
          "3 minutos"
        ],
        [
          "Lo que te ahorra",
          "meses de rotación"
        ]
      ],
      "n": "Es la llamada que casi nadie hace y la que más problemas previene. Hazla siempre, aunque te dé pena."
    }
  },
  "Haz la entrevista corta": {
    "m": 25,
    "img": "Entrevista breve en la mesa del local con la solicitud enfrente",
    "s": [
      "Quince minutos, en tu local, con la solicitud enfrente. No necesitas oficina ni formalidad.",
      "Pregunta 1 · \"Cuéntame un día completo de tu trabajo anterior, de que llegabas a que te ibas.\" — se detecta enseguida quién sí estuvo en una cocina.",
      "Pregunta 2 · \"¿Qué fue lo más pesado que te tocó y qué hiciste?\" — buscas cómo reacciona bajo presión, no una respuesta bonita.",
      "Pregunta 3 · \"¿Por qué te salíste del último trabajo?\" — escucha si habla mal de todos. Quien culpa a todos sus jefes anteriores, va a hablar así de ti.",
      "Pregunta 4 · \"¿Qué horario necesitas para estar bien?\" — aquí salen las cosas reales: escuela, hijos, otro trabajo. Mejor saberlo ahora.",
      "Pregunta 5 · \"¿Alguna duda de lo que te ofrezco?\" — quien no pregunta nada del sueldo ni del horario, no está poniendo atención.",
      "Toma nota de cada respuesta en la misma solicitud. Al tercer candidato ya no vas a recordar quién dijo qué."
    ],
    "e": "Hablar tú el 80% del tiempo. La entrevista es para escucharlo; si hablas tú, te contrataste a ti mismo.",
    "d": [
      "Usaste las cinco preguntas",
      "Tomaste nota en cada solicitud",
      "Escuchaste más de lo que hablaste"
    ],
    "x": {
      "t": "Qué buscas en cada respuesta",
      "r": [
        [
          "Un día completo",
          "si conoce el ritmo real"
        ],
        [
          "Lo más pesado",
          "cómo aguanta presión"
        ],
        [
          "Por qué se salió",
          "si culpa a todos"
        ],
        [
          "Horario que necesita",
          "si el tuyo le funciona"
        ],
        [
          "Sus dudas",
          "si está atento"
        ]
      ],
      "n": "Quince minutos bien usados. La entrevista larga no predice nada; estas cinco preguntas sí."
    }
  },
  "Ponle prueba en cocina de una hora": {
    "m": 60,
    "img": "Prueba práctica en la plancha durante el turno flojo",
    "s": [
      "Agenda una hora en tu turno más flojo, cuando puedas verlo sin que te tumbe el servicio.",
      "Págale esa hora. Es de justicia y además te pone en otra posición: le estás comprando su tiempo, no pidiéndole un favor.",
      "Ponle tres tareas reales: preparar el platillo más vendido, cortar y limpiar, y lavar su área al terminar.",
      "Califica cuatro cosas y anótalas: si se lava las manos sin que le digas, si deja limpio al terminar, si aguanta el ritmo y si pregunta cuando no sabe en lugar de inventar.",
      "La cuarta es la más importante. Quien inventa en la cocina te descompone platillos toda la vida; quien pregunta se puede enseñar.",
      "Si dos candidatos vienen parejos en la entrevista, la prueba decide. Nunca contrates sin prueba: es una hora contra meses de arrepentimiento."
    ],
    "e": "Saltarse la prueba por prisa. La prisa de hoy es la rotación del mes que entra.",
    "d": [
      "Le pagaste su hora de prueba",
      "Calificaste limpieza, ritmo y actitud",
      "Notaste si pregunta o inventa"
    ],
    "x": {
      "t": "Tu hoja de prueba",
      "r": [
        [
          "Se lava las manos solo",
          "sí / no"
        ],
        [
          "Deja limpia su área",
          "sí / no"
        ],
        [
          "Aguanta el ritmo",
          "sí / no"
        ],
        [
          "Pregunta cuando no sabe",
          "el punto clave"
        ],
        [
          "Costo de la prueba",
          "una hora de sueldo"
        ]
      ],
      "n": "Una hora pagada es la inversión más rentable de todo el curso. Ahí ves lo que ninguna entrevista muestra."
    }
  },
  "Deja claro el sueldo y el horario": {
    "m": 20,
    "img": "Acuerdo escrito y firmado por las dos partes",
    "s": [
      "Escribe en una hoja seis cosas: sueldo semanal exacto, día de pago, hora de entrada y salida, día de descanso, qué pasa si trabaja un festivo y qué incluye la comida del personal.",
      "Léelo con él en voz alta antes de que empiece. Que él lo lea también. Fírmenlo los dos y quédense con una copia cada uno.",
      "Define la comida del personal con precisión: qué puede comer, cuánto y en qué horario. Es la fuga silenciosa más común y el pleito más frecuente.",
      "Si vas a dar propina compartida, explica cómo se reparte exactamente, con números. Las propinas mal repartidas rompen equipos.",
      "No prometas aumentos con fecha si no estás seguro. Promete revisión a los tres meses, que sí puedes cumplir.",
      "Todo lo que quede de palabra se va a recordar distinto. No es desconfianza: es claridad para los dos."
    ],
    "e": "Acordar el sueldo de palabra y \"ya luego vemos lo demás\". Ahí nacen casi todos los pleitos del primer trabajador.",
    "d": [
      "Los seis puntos están escritos",
      "Los dos firmaron y tienen copia",
      "La comida del personal está definida"
    ],
    "x": {
      "t": "Los seis puntos del acuerdo",
      "r": [
        [
          "Sueldo semanal",
          "cantidad exacta"
        ],
        [
          "Día de pago",
          "siempre el mismo"
        ],
        [
          "Horario",
          "entrada y salida"
        ],
        [
          "Día de descanso",
          "cuál"
        ],
        [
          "Festivos",
          "cómo se pagan"
        ],
        [
          "Comida de personal",
          "qué y cuánto"
        ]
      ],
      "n": "Una hoja firmada al inicio evita la discusión del mes tres. Es el documento más barato y más útil que vas a firmar."
    }
  },
  "Dale de alta como se debe": {
    "m": 40,
    "img": "Alta en el IMSS y contrato firmado sobre la mesa",
    "s": [
      "Da de alta en el IMSS desde el portal del patrón. Si no estás registrado como patrón, ese es tu primer trámite y se hace en línea.",
      "Necesitas su CURP, su número de seguridad social (si no lo tiene, se saca en línea gratis) y su INE.",
      "Firma un contrato por escrito. Puedes usar un formato de contrato por tiempo indeterminado con periodo de prueba de 30 días: no necesitas abogado para el primer trabajador.",
      "Calcula tus cuotas patronales. Andan alrededor del 25% al 30% del sueldo, y ese es el número que ya presupuestaste en la primera lección.",
      "Lleva un control simple de asistencia, aunque sea una libreta firmada cada día. Si algún día hay un problema, esa libreta es tu respaldo.",
      "El alta no es solo obligación: si se corta un dedo en tu cocina y no está dado de alta, el costo lo pagas tú completo."
    ],
    "e": "Dejarlo \"unas semanas de prueba sin alta\". Un accidente en esas semanas te puede costar más que un año de cuotas.",
    "d": [
      "Está dado de alta en el IMSS",
      "Firmaron contrato por escrito",
      "Llevas control de asistencia"
    ],
    "x": {
      "t": "Lo que te protege el alta",
      "r": [
        [
          "Accidente en cocina",
          "lo cubre el IMSS"
        ],
        [
          "Sin alta",
          "lo pagas tú completo"
        ],
        [
          "Cuotas patronales",
          "25% a 30% del sueldo"
        ],
        [
          "Periodo de prueba",
          "30 días, legal"
        ],
        [
          "Control de asistencia",
          "tu respaldo"
        ]
      ],
      "n": "El alta cuesta menos de lo que crees y te protege más de lo que imaginas. No es un gasto: es un seguro."
    }
  },
  "Enséñale su primera semana": {
    "m": 45,
    "img": "Plan de los primeros tres días pegado en la cocina",
    "s": [
      "Día 1 · Recorrido completo: dónde está todo, cómo se prende y se apaga cada equipo, dónde va la basura, cómo se lava. Nada de producción todavía.",
      "Día 2 · Una sola tarea, la más repetitiva, hasta que le salga bien. Preparación o lavado. Una, no cinco.",
      "Día 3 · Su platillo, el que va a hacer siempre, con la ficha técnica enfrente. Ahí es donde tus fichas de Pon precio a tus platillos valen oro.",
      "Pega las fichas técnicas de los platillos en la pared de la cocina, a la altura de los ojos. Enseñar con el papel enfrente es diez veces más rápido que enseñar de memoria.",
      "Acompáñalo tú los tres primeros días, aunque te cueste tiempo. Delegar la enseñanza al que ya está cansado es cómo se propagan los errores.",
      "Al final de cada día pregúntale dos cosas: qué le costó y qué no entendió. La gente no pregunta sola el primer día.",
      "La rotación del primer mes casi siempre es falta de enseñanza, no falta de ganas."
    ],
    "e": "Ponerlo a producir el primer día \"porque hay chamba\". Es la manera más rápida de perderlo en dos semanas.",
    "d": [
      "Tienes el plan de los tres días escrito",
      "Las fichas técnicas están pegadas en cocina",
      "Lo acompañaste tú los primeros días"
    ],
    "x": {
      "t": "Sus primeros tres días",
      "r": [
        [
          "Día 1",
          "recorrido y equipo, sin producir"
        ],
        [
          "Día 2",
          "una sola tarea repetitiva"
        ],
        [
          "Día 3",
          "su platillo con ficha enfrente"
        ],
        [
          "Cada día al cerrar",
          "qué te costó, qué no entendiste"
        ],
        [
          "Resultado",
          "menos rotación al mes"
        ]
      ],
      "n": "Tres días de enseñanza ordenada te ahorran volver a contratar. Es la inversión con mejor retorno del módulo."
    }
  },
  "Evalúa a los 30 días": {
    "m": 25,
    "img": "Conversación de evaluación al mes con cuatro puntos anotados",
    "s": [
      "Agenda la conversación desde el primer día y dile que existe. Saber que hay una evaluación al mes cambia cómo trabaja las cuatro semanas.",
      "Evalúa cuatro puntos concretos, no impresiones: asistencia y puntualidad, limpieza de su área, si ya hace su tarea sin que le digas, y cómo se lleva con el resto.",
      "Si va bien, dilo con claridad y dale algo concreto: confirmación del puesto, o una tarea más importante. La gente que no recibe respuesta asume que va mal.",
      "Si va mal, sé específico con ejemplos y fechas, no con \"es que no le echas ganas\". Dale dos semanas con puntos claros a corregir.",
      "Si no funciona después de esas dos semanas, termina la relación bien: paga lo que corresponde, dale las gracias y cierra en buenos términos. Tu colonia es chica y todo se sabe.",
      "Dejar correr a alguien que no funciona por evitar la conversación es el error más caro que comete un negocio chico: te cuesta el sueldo, la calidad y al final también a los buenos."
    ],
    "e": "No tener la conversación y aguantar meses. El equipo lo nota y los que sí trabajan se desmoralizan.",
    "d": [
      "Tuviste la conversación de los 30 días",
      "Evaluaste los cuatro puntos concretos",
      "Dijiste claro si sigue o no"
    ],
    "x": {
      "t": "Tus cuatro puntos de evaluación",
      "r": [
        [
          "Asistencia y puntualidad",
          "sin excusas repetidas"
        ],
        [
          "Limpieza de su área",
          "sin recordatorio"
        ],
        [
          "Autonomía",
          "ya no le dices qué hacer"
        ],
        [
          "Trato con el equipo",
          "suma o resta"
        ],
        [
          "Decisión",
          "sigue o dos semanas más"
        ]
      ],
      "n": "Una conversación de veinte minutos al mes te ahorra el problema de seis meses. Tenla siempre, aunque incomode."
    }
  },
  "Decide si el delivery te conviene": {
    "m": 20,
    "img": "Comparación: el mismo platillo vendido en mostrador y en app",
    "s": [
      "Toma tu platillo más vendido y anota tres cosas: en cuánto lo vendes, cuánto te cuesta hacerlo y cuánto cuesta su empaque.",
      "Abre la calculadora de delivery de este módulo y captura esos tres números con la comisión que te ofrecieron.",
      "Mira el renglón \"te queda\". Si es menos del 15% del precio, el delivery a ese precio te está costando dinero, no ganándolo.",
      "Antes de descartarlo, prueba subir el precio en la app: es la salida correcta y es lo que hace todo el mundo, aunque nadie lo diga.",
      "Decide con el número, no con la ilusión del volumen. Vender el doble perdiendo $3 por pedido te deja el doble de pérdida."
    ],
    "e": "Entrar a la app porque \"todos están ahí\". El volumen sin margen solo acelera el cierre.",
    "d": [
      "Sabes cuánto te deja tu platillo estrella en app",
      "Sabes si necesitas subir el precio",
      "Decidiste con números, no por presión"
    ],
    "x": {
      "t": "Ejemplo real · taco de pastor a $32",
      "r": [
        [
          "Precio en la app",
          "$32.00"
        ],
        [
          "Comisión 27%",
          "-$8.64"
        ],
        [
          "Costo del platillo",
          "-$9.12"
        ],
        [
          "Empaque",
          "-$3.50"
        ],
        [
          "Te queda",
          "$10.74"
        ],
        [
          "Contra mostrador",
          "$19.36"
        ],
        [
          "Diferencia por taco",
          "-$8.62"
        ]
      ],
      "n": "El mismo taco te deja 44% menos en la app. No significa que no entres: significa que en la app debe costar más."
    }
  },
  "Reúne tus papeles para el alta": {
    "m": 25,
    "img": "Carpeta del celular con los cinco documentos del alta",
    "s": [
      "Toma foto o descarga en PDF: constancia de situación fiscal actualizada (la del SAT, no una vieja), INE por los dos lados, comprobante de domicilio del local de menos de 3 meses, y estado de cuenta bancario donde se lea tu CLABE.",
      "Si estás como persona moral, agrega acta constitutiva y poder del representante legal.",
      "Guarda todo en una carpeta del celular llamada \"Alta delivery\". Vas a subir los mismos archivos tres veces, una por app.",
      "Revisa que el nombre en tu constancia fiscal, tu banco y tu comprobante de domicilio sea idéntico. Una letra distinta detiene el alta una semana.",
      "Ten a mano el régimen fiscal en el que estás. Si estás en RESICO, tenlo claro porque cambia cómo te facturan la comisión."
    ],
    "e": "Subir la constancia fiscal vieja. Es el rechazo número uno y te hace repetir todo el proceso.",
    "d": [
      "Tienes los cinco documentos en una carpeta",
      "El nombre coincide en los tres documentos",
      "Sabes tu régimen fiscal"
    ],
    "x": {
      "t": "Tu carpeta de alta",
      "r": [
        [
          "Constancia fiscal",
          "del mes en curso"
        ],
        [
          "INE",
          "frente y vuelta"
        ],
        [
          "Comprobante de domicilio",
          "menos de 3 meses"
        ],
        [
          "Estado de cuenta",
          "con CLABE visible"
        ],
        [
          "Persona moral",
          "acta + poder legal"
        ]
      ],
      "n": "Con esta carpeta lista, cada alta te toma media hora en lugar de tres semanas de ida y vuelta."
    }
  },
  "Date de alta en Rappi paso a paso": {
    "m": 35,
    "img": "Pantalla del portal de aliados con el formulario de registro",
    "s": [
      "Busca en Google \"Rappi aliados registro\" y entra al portal oficial. Nunca por un tercero que te cobre: el alta es gratis.",
      "Llena el formulario con el nombre comercial exacto que quieres que vea el cliente, tu categoría (tacos, hamburguesas, café) y tu dirección con referencias.",
      "Sube los documentos de tu carpeta. Espera el correo de confirmación: tarda entre 3 y 10 días hábiles.",
      "Cuando te contacte un ejecutivo, pregunta tres cosas por escrito: tu porcentaje de comisión, cada cuándo depositan, y si hay cuota de alta o mensualidad.",
      "Antes de firmar, pide el contrato completo en PDF y busca la palabra \"comisión\" y \"promociones\". Lee esos dos párrafos con calma.",
      "Al recibir el acceso al portal de comercios, cambia la contraseña y activa la app de aliado en tu celular para ver pedidos en tiempo real."
    ],
    "e": "Firmar sin ver el porcentaje por escrito. De palabra te dicen un número y en el contrato aparece otro.",
    "d": [
      "Estás dado de alta sin pagar intermediarios",
      "Tienes tu comisión por escrito",
      "Tienes acceso al portal y a la app de aliado"
    ],
    "x": {
      "t": "Lo que debes pedir por escrito",
      "r": [
        [
          "Comisión por pedido",
          "tu % exacto"
        ],
        [
          "Frecuencia de depósito",
          "semanal o quincenal"
        ],
        [
          "Cuota de alta",
          "debe ser $0"
        ],
        [
          "Quién paga las promociones",
          "punto clave del contrato"
        ],
        [
          "Plazo forzoso",
          "evita los de 12 meses"
        ]
      ],
      "n": "Estas cinco respuestas por escrito valen más que cualquier promesa de un ejecutivo por teléfono."
    }
  },
  "Date de alta en UberEats y DiDi Food": {
    "m": 30,
    "img": "Las tres apps de delivery lado a lado con su comisión",
    "s": [
      "Repite el proceso en \"UberEats para restaurantes\" y en el portal de comercios de DiDi Food. Los documentos son los mismos.",
      "Compara las tres comisiones que te ofrecen. Casi nunca son iguales, y la diferencia entre la mejor y la peor suele ser de 5 a 8 puntos.",
      "Empieza con dos apps, no con tres. Manejar tres tablets el primer mes te va a saturar la cocina y te va a bajar la calificación en todas.",
      "Pide que tu carta se dé de alta con los precios de app, no con los del local. Si la suben con los del mostrador, arrancas perdiendo.",
      "Cuando ya domines la operación, activa la tercera. Estar en las tres multiplica el alcance con la misma cocina."
    ],
    "e": "Abrir las tres el mismo día. La calificación de la primera semana es la que más pesa y saturarte la arruina.",
    "d": [
      "Estás en al menos dos apps",
      "Comparaste las tres comisiones",
      "Tu carta subió con precios de app"
    ],
    "x": {
      "t": "Comisiones típicas en México",
      "r": [
        [
          "Rappi",
          "25% a 30%"
        ],
        [
          "UberEats",
          "25% a 30%"
        ],
        [
          "DiDi Food",
          "20% a 28%"
        ],
        [
          "Pedido directo por WhatsApp",
          "0%"
        ],
        [
          "Lo que decide",
          "tu categoría y volumen"
        ]
      ],
      "n": "Los rangos se mueven. Lo que no se mueve es que el pedido directo siempre te deja más: por eso la lección 13 de este curso es empujarlo."
    }
  },
  "Negocia tu comisión antes de firmar": {
    "m": 20,
    "img": "Conversación de negociación con el porcentaje sobre la mesa",
    "s": [
      "Pregunta directo: \"¿cuál es la comisión más baja a la que puedo llegar y qué necesito para alcanzarla?\". La pregunta sola ya te baja puntos.",
      "Usa tres palancas: que vas a estar en exclusiva con ellos los primeros meses, tu volumen esperado de pedidos, y que te están cotizando las otras dos apps.",
      "Pregunta por planes de comisión reducida a cambio de que tú entregues (algunos planes bajan mucho si usas tu propio repartidor).",
      "Si no te bajan el porcentaje, pide otra cosa que valga dinero: semanas de visibilidad destacada, o que la app absorba una promoción de arranque.",
      "Cada punto de comisión que bajes son pesos cada mes para siempre. En $80,000 de venta mensual, un punto son $800 al mes."
    ],
    "e": "Aceptar el primer número que te dan. Es un precio de lista, no una regla.",
    "d": [
      "Preguntaste por la comisión mínima",
      "Preguntaste por planes con entrega propia",
      "Obtuviste algo: puntos o visibilidad"
    ],
    "x": {
      "t": "Lo que vale cada punto",
      "r": [
        [
          "Venta mensual en app",
          "$80,000"
        ],
        [
          "Bajar 1 punto",
          "+$800 al mes"
        ],
        [
          "Bajar 3 puntos",
          "+$2,400 al mes"
        ],
        [
          "En un año",
          "+$28,800"
        ],
        [
          "Costo de preguntar",
          "$0"
        ]
      ],
      "n": "Una llamada de diez minutos puede valer casi $29,000 al año. Es la hora mejor pagada de tu negocio."
    }
  },
  "Calcula tu precio de delivery": {
    "m": 25,
    "img": "Calculadora mostrando el precio de app calculado al revés",
    "s": [
      "El precio de app no se calcula sumando: se calcula al revés, desde lo que quieres que te quede.",
      "La fórmula es: precio de app = (costo del platillo + empaque + utilidad que quieres) ÷ (1 - comisión).",
      "Con un taco que cuesta $9.12, empaque de $3.50, utilidad deseada de $19 y comisión de 27%: (9.12 + 3.50 + 19) ÷ 0.73 = $43.32.",
      "Redondea hacia arriba a un precio que se vea bien: $45. Nunca redondees hacia abajo, ahí se va tu utilidad.",
      "Usa la calculadora del módulo para tus 5 platillos más vendidos y anota el precio de app de cada uno.",
      "Sube esos precios en la app. Es legal, es normal y lo hace todo el mundo: estás cobrando el servicio de que te lo lleven."
    ],
    "e": "Poner el mismo precio del local \"para no espantar al cliente\". El cliente de app compara con otras apps, no con tu mostrador.",
    "d": [
      "Sabes la fórmula del precio de app",
      "Tienes el precio de app de tus 5 más vendidos",
      "Los subiste a la plataforma"
    ],
    "x": {
      "t": "El mismo taco, los dos precios",
      "r": [
        [
          "Precio en mostrador",
          "$32"
        ],
        [
          "Costo + empaque",
          "$12.62"
        ],
        [
          "Utilidad que quieres",
          "$19.00"
        ],
        [
          "Comisión de la app",
          "27%"
        ],
        [
          "Precio de app calculado",
          "$43.32"
        ],
        [
          "Precio que pones",
          "$45"
        ],
        [
          "Te queda",
          "$20.23"
        ]
      ],
      "n": "Con $45 en la app ganas lo mismo que en tu mostrador. Ese es el objetivo: que el delivery no te salga a deber."
    }
  },
  "Decide qué platillos NO van en la app": {
    "m": 20,
    "img": "Carta con platillos marcados: entra, no entra",
    "s": [
      "Saca de la app tres tipos de platillo: los de food cost arriba de 35%, los que llegan mal (frituras, cosas crujientes, helado) y los que tardan más de 15 minutos en cocina.",
      "Los que tardan mucho te bajan la calificación de tiempo, y la app castiga eso con menos visibilidad.",
      "Deja en la app entre 8 y 14 platillos, no toda tu carta. Una carta corta se cocina más rápido y se ve mejor en pantalla.",
      "Agrega en cambio combos que solo existan en la app: te suben el ticket y el cliente no puede compararlos con tu mostrador.",
      "Revisa la lista cada mes con tus números de Mi Menú: lo que no se vende en app, sácalo."
    ],
    "e": "Subir la carta completa \"para que haya de todo\". Más opciones en app significa más tiempo de cocina y peor calificación.",
    "d": [
      "Sacaste los de food cost alto",
      "Sacaste los que no viajan bien",
      "Tienes entre 8 y 14 platillos en app"
    ],
    "x": {
      "t": "Qué entra y qué no",
      "r": [
        [
          "Food cost bajo y viaja bien",
          "entra"
        ],
        [
          "Food cost arriba de 35%",
          "no entra"
        ],
        [
          "Frituras y crujientes",
          "no entra"
        ],
        [
          "Más de 15 min de cocina",
          "no entra"
        ],
        [
          "Combos exclusivos de app",
          "entra y sube el ticket"
        ]
      ],
      "n": "Una carta corta y bien elegida vende más en app que una carta completa: el cliente decide en 40 segundos."
    }
  },
  "Costea tu empaque de verdad": {
    "m": 25,
    "img": "Empaque completo desglosado pieza por pieza con su costo",
    "s": [
      "Arma un pedido completo como se lo mandas al cliente y ponlo en la mesa: envase, tapa, bolsa, servilletas, cubiertos, salsas en vasito, sello de seguridad, volante.",
      "Cotiza cada pieza por millar, no por unidad. La diferencia entre comprar de a poco y por millar suele ser del 40%.",
      "Suma el total por pedido. En la mayoría de los negocios de comida son entre $8 y $22, y casi nadie lo tenía contado.",
      "Sube ese costo a Pon precio a tus platillos como un ingrediente más de cada platillo de delivery. Ahí es donde debe vivir, no en tu cabeza.",
      "Busca dónde bajarlo sin que se vea barato: el sello de seguridad se puede sustituir por una engrapada bien puesta, las salsas pueden ir en menos vasitos."
    ],
    "e": "Dejar el empaque fuera del costo \"porque es poquito\". En 40 pedidos diarios, $12 de empaque son $14,400 al mes.",
    "d": [
      "Cotizaste tu empaque por millar",
      "Sabes el costo exacto por pedido",
      "Lo subiste a Pon precio a tus platillos"
    ],
    "x": {
      "t": "Empaque de un pedido típico",
      "r": [
        [
          "Envase con tapa",
          "$4.20"
        ],
        [
          "Bolsa",
          "$1.60"
        ],
        [
          "Servilletas y cubiertos",
          "$2.10"
        ],
        [
          "Salsas en vasito",
          "$1.80"
        ],
        [
          "Sello y volante",
          "$0.90"
        ],
        [
          "Total por pedido",
          "$10.60"
        ],
        [
          "En 40 pedidos al día",
          "$12,720 al mes"
        ]
      ],
      "n": "Este es el costo que convierte un delivery \"rentable\" en uno que pierde. Ahora ya lo tienes contado."
    }
  },
  "Arma tu carta digital con fotos": {
    "m": 40,
    "img": "Carta de app con fotos limpias y descripciones de una línea",
    "s": [
      "En una app no hay mesero: la foto y el nombre venden solos. Un platillo sin foto vende la mitad que el mismo con foto.",
      "Toma las fotos con luz de día, fondo liso (una tabla de madera o un mantel claro), desde arriba o a 45 grados. Con el celular basta.",
      "Una foto por platillo, todas con el mismo fondo y la misma luz. La carta desigual se ve improvisada.",
      "Escribe descripciones de una línea que digan qué trae, no adjetivos: \"Tortilla de maíz, pastor marinado, piña, cebolla y cilantro\" vende más que \"delicioso taco tradicional\".",
      "Pon primero tus platillos de mayor utilidad, igual que en la carta impresa. El orden en app también lo decides tú.",
      "Nombra tus combos con nombre propio (\"Combo del mediodía\") para que no se comparen con nada."
    ],
    "e": "Usar fotos de internet o de banco de imágenes. El cliente recibe algo distinto, califica mal y la app te penaliza.",
    "d": [
      "Cada platillo tiene su foto real",
      "Todas con el mismo fondo y luz",
      "Las descripciones dicen ingredientes"
    ],
    "x": {
      "t": "Lo que cambia una foto",
      "r": [
        [
          "Platillo sin foto",
          "venta base"
        ],
        [
          "Con foto propia y buena luz",
          "hasta el doble"
        ],
        [
          "Con descripción de ingredientes",
          "menos cancelaciones"
        ],
        [
          "Orden por utilidad",
          "sube tu ticket"
        ],
        [
          "Costo de todo esto",
          "$0 y una tarde"
        ]
      ],
      "n": "Es la tarde mejor invertida del módulo: no cuesta nada y es lo que más mueve tus ventas en app."
    }
  },
  "Configura horario, zona y tiempos": {
    "m": 25,
    "img": "Panel de configuración con horarios y tiempo de preparación",
    "s": [
      "Pon tu tiempo de preparación real, medido con cronómetro en hora pico. Si tardas 18 minutos, pon 20, no 12.",
      "Configura tu horario de app un poco más corto que el del local: los últimos 30 minutos son los de más errores y peores calificaciones.",
      "Define tu zona de entrega. Más lejos significa comida fría y calificación baja: mejor un radio corto y bien atendido.",
      "Aprende a cerrar la tienda desde la app cuando se te satura la cocina o se te acabó un insumo. Cerrar 40 minutos cuesta menos que 10 pedidos cancelados.",
      "Nunca dejes la tienda abierta si no vas a poder surtir. Una cancelación tuya pesa mucho más que un pedido perdido."
    ],
    "e": "Prometer tiempos cortos para verse mejor. La app mide tu tiempo real y te castiga con menos visibilidad.",
    "d": [
      "Tu tiempo de preparación es el real medido",
      "Tu zona es un radio que puedes atender bien",
      "Sabes cerrar la tienda cuando te saturas"
    ],
    "x": {
      "t": "Lo que califica el cliente",
      "r": [
        [
          "Que llegue en el tiempo dicho",
          "lo que más pesa"
        ],
        [
          "Que llegue caliente",
          "zona corta"
        ],
        [
          "Que llegue completo",
          "checklist antes de sellar"
        ],
        [
          "Que no te cancelen",
          "cerrar a tiempo"
        ],
        [
          "Meta de calificación",
          "arriba de 4.7"
        ]
      ],
      "n": "Debajo de 4.5 la app te esconde. Estos cuatro puntos son todo lo que necesitas para quedarte arriba."
    }
  },
  "Entiende las promociones y quién las paga": {
    "m": 20,
    "img": "Cuenta de una promoción 2x1 mostrando quién absorbe el descuento",
    "s": [
      "Cuando la app te ofrece una promoción, pregunta una sola cosa: ¿quién absorbe el descuento? Casi siempre eres tú, además de la comisión.",
      "Antes de aceptar, corre el número: precio con descuento, menos comisión sobre el precio con descuento, menos costo, menos empaque.",
      "Hay promociones que sí valen: el envío gratis pagado por la app te sube pedidos sin costarte nada. Pide de esas.",
      "El 2x1 en tu platillo estrella casi nunca conviene. Si vas a hacer promoción, hazla en el platillo de food cost más bajo.",
      "Acepta promociones de arranque para ganar visibilidad las dos primeras semanas, y luego revisa si siguen dejando."
    ],
    "e": "Aceptar todas las promociones que te ofrece el ejecutivo. Su meta es volumen de la plataforma, no tu utilidad.",
    "d": [
      "Sabes quién paga cada promoción",
      "Corriste el número antes de aceptar",
      "Tus promociones son en platillos de food cost bajo"
    ],
    "x": {
      "t": "El 2x1 en un taco de $45",
      "r": [
        [
          "Cliente paga",
          "$45"
        ],
        [
          "Entregas 2 tacos",
          "costo $18.24"
        ],
        [
          "Empaque doble",
          "$5.30"
        ],
        [
          "Comisión 27% de $45",
          "-$12.15"
        ],
        [
          "Te queda",
          "$9.31"
        ],
        [
          "Sin promoción te quedaba",
          "$20.23"
        ]
      ],
      "n": "La promoción te cortó la utilidad a la mitad. Puede valer para ganar clientes nuevos, pero tienes que saber lo que estás pagando."
    }
  },
  "Lee tu estado de cuenta y reclama": {
    "m": 20,
    "img": "Estado de cuenta semanal con una diferencia marcada",
    "s": [
      "Cada semana, cuando llegue el depósito, ábrelo junto con tu reporte de pedidos y compara tres cosas: número de pedidos, monto vendido y comisión cobrada.",
      "Verifica que el porcentaje de comisión cobrado sea el de tu contrato. Es donde más aparecen diferencias.",
      "Revisa los cargos por cancelación: si el pedido se canceló por el repartidor o por el cliente, no te toca a ti.",
      "Si hay diferencia, reclama por el portal con captura y número de pedido. Tienes ventana de días, no de meses.",
      "Lleva una hoja simple con tu depósito esperado y el real. Cuando no cuadre, ya vas a tener el historial."
    ],
    "e": "Dar por bueno el depósito sin revisarlo. Nadie te devuelve un cobro mal aplicado si no lo reclamas.",
    "d": [
      "Comparas tu depósito con tus pedidos cada semana",
      "Verificaste el porcentaje cobrado",
      "Sabes cómo y dónde reclamar"
    ],
    "x": {
      "t": "Tu revisión semanal",
      "r": [
        [
          "Pedidos del reporte",
          "contra los tuyos"
        ],
        [
          "Monto vendido",
          "debe coincidir"
        ],
        [
          "Comisión cobrada",
          "tu % de contrato"
        ],
        [
          "Cargos por cancelación",
          "solo los tuyos"
        ],
        [
          "Tiempo para reclamar",
          "días, no meses"
        ]
      ],
      "n": "Diez minutos cada lunes. Es la revisión que más pesos recupera por minuto invertido."
    }
  },
  "Empuja el pedido directo por WhatsApp": {
    "m": 30,
    "img": "Volante con WhatsApp dentro de la bolsa del pedido",
    "s": [
      "El cliente que te pidió por app ya te conoce. Si la siguiente vez te pide directo, te ahorras la comisión completa.",
      "Mete en cada pedido un volante chico: tu WhatsApp, un descuento por pedir directo (menos de lo que te cobra la app) y una frase amable.",
      "Ofrece algo que la app no da: \"por WhatsApp te sale $6 más barato y te lo mandamos igual de rápido\".",
      "Guarda cada número que te escriba, con el nombre y lo que pidió. Esa lista es tu activo, no de la app.",
      "No hables mal de la app en el volante ni pidas que dejen de usarla. Solo ofrece la alternativa.",
      "Deja tu link de WhatsApp en tu perfil de Google Maps y en tus anuncios de Meta: los tres módulos trabajan juntos."
    ],
    "e": "Poner un descuento tan grande que pierdas más que con la comisión. El descuento debe ser menor a lo que te cobra la app.",
    "d": [
      "Tienes volante con tu WhatsApp en cada pedido",
      "Tu descuento directo es menor que la comisión",
      "Guardas los números de quien te escribe"
    ],
    "x": {
      "t": "El mismo taco por los dos caminos",
      "r": [
        [
          "Por la app a $45",
          "te queda $20.23"
        ],
        [
          "Directo a $39",
          "te queda $26.38"
        ],
        [
          "Diferencia por pedido",
          "+$6.15"
        ],
        [
          "En 10 pedidos diarios",
          "+$1,845 al mes"
        ],
        [
          "Costo del volante",
          "$0.35 por pedido"
        ]
      ],
      "n": "El cliente paga menos y tú ganas más. Los dos salen ganando: el que pierde es la comisión."
    }
  },
  "Revisa cada mes si sigue conviniendo": {
    "m": 20,
    "img": "Hoja de revisión mensual comparando app contra mostrador",
    "s": [
      "Cada fin de mes anota cuatro números de la app: pedidos, venta total, comisión pagada y utilidad que te quedó.",
      "Divide tu utilidad de app entre tus pedidos de app. Ese es lo que te deja cada pedido, y es el número que importa.",
      "Compáralo con lo que te deja un pedido de mostrador. Si la diferencia crece mes con mes, sube precios de app o recorta la carta de app.",
      "Revisa también cuánto de tu venta total viene de app. Arriba del 40% te vuelve dependiente: si mañana suben la comisión, no tienes cómo responder.",
      "Si un mes no dejó nada, no cierres de golpe: primero sube precios y saca los platillos de food cost alto. Casi siempre con eso se arregla."
    ],
    "e": "Nunca revisar y descubrir a fin de año que el delivery financió a la plataforma y no a tu negocio.",
    "d": [
      "Llevas tu utilidad por pedido de app",
      "La comparas con mostrador",
      "Sabes qué porcentaje de tu venta depende de app"
    ],
    "x": {
      "t": "Tu revisión de fin de mes",
      "r": [
        [
          "Pedidos de app",
          "cuéntalos"
        ],
        [
          "Comisión pagada",
          "el total del mes"
        ],
        [
          "Utilidad por pedido de app",
          "tu número clave"
        ],
        [
          "Contra mostrador",
          "la comparación"
        ],
        [
          "% de venta que viene de app",
          "no más de 40%"
        ]
      ],
      "n": "Cinco números, cinco minutos, una vez al mes. Es lo que separa a quien usa las apps de quien las apps usan."
    }
  },
  "Mide y sube de nivel": {
    "m": 25,
    "img": "Captura: tus estadísticas de la ficha con búsquedas, indicaciones y llamadas",
    "s": [
      "En tu ficha abre Rendimiento. Mira solo tres números: cuánta gente te buscó, cuántos pidieron indicaciones y cuántos llamaron.",
      "Anota los tres cada mes, el mismo día. La tendencia importa más que el número de un mes.",
      "Fija tu meta de reseñas: entre 8 y 12 nuevas al mes, siempre de clientes satisfechos, con promedio arriba de 4.8.",
      "Compara tus búsquedas directas (te buscaron por nombre) contra las de descubrimiento (te encontraron buscando \"tacos cerca\"). Cuando las de descubrimiento suben, estás ganando posiciones.",
      "Si un mes bajaron las indicaciones, revisa primero fotos y publicaciones: casi siempre es que la ficha se quedó quieta."
    ],
    "e": "Revisar las estadísticas todos los días. Se mueven poco y desespera; una vez al mes es la frecuencia útil.",
    "d": [
      "Llevas tus tres números mes con mes",
      "Tienes meta de reseñas mensual",
      "Sabes si tus búsquedas de descubrimiento suben"
    ],
    "x": {
      "t": "Tu meta de los próximos 90 días",
      "r": [
        [
          "Mes 1 · reseñas nuevas",
          "10 · promedio 4.8+"
        ],
        [
          "Mes 2 · reseñas nuevas",
          "10 · fotos al día"
        ],
        [
          "Mes 3 · reseñas nuevas",
          "10 · publicando semanal"
        ],
        [
          "A los 90 días",
          "30 reseñas y ficha activa"
        ],
        [
          "Resultado esperado",
          "primeras posiciones de tu zona"
        ]
      ],
      "n": "Nadie llega al primer lugar en una semana. Tres meses de constancia barata te ponen arriba de negocios que llevan años ahí."
    }
  },
  "Fija precios y tu ticket promedio": {
    "m": 80,
    "img": "Tu lista de precios finales junto a los de la competencia",
    "s": [
      "Toma el precio sugerido que te da Pon precio a tus platillos como piso, no como precio final.",
      "Compáralo con lo que cobran tus 5 competidores por lo mismo.",
      "Redondea hacia arriba a cifra limpia y verifica que el food cost siga en tu rango.",
      "Después simula 10 tickets típicos: qué pediría una persona sola, una pareja, una familia.",
      "Suma esos tickets, divide entre cuántos son y captura el promedio en Números: de ahí sale tu punto de equilibrio."
    ],
    "e": "Poner el precio un peso abajo del vecino. Su precio te sirve de referencia, pero tu piso lo marca tu costo.",
    "d": [
      "Todos tus platillos están dentro de tu food cost objetivo",
      "Ningún precio quedó abajo del piso que te dio la app",
      "Tu ticket promedio está calculado y capturado en Números"
    ],
    "x": {
      "t": "Platillo con costo de $9.12",
      "r": [
        [
          "Piso al 32% de food cost",
          "$28.50"
        ],
        [
          "Competencia cobra",
          "$30 a $34"
        ],
        [
          "Tu precio",
          "$32"
        ],
        [
          "Food cost resultante",
          "28.5%"
        ],
        [
          "Utilidad por pieza",
          "$22.88"
        ]
      ],
      "n": "Vender 120 piezas al día a $32 en lugar de $28 son $14,400 más al mes, con el mismo trabajo."
    }
  },
  "Define tu espacio de servicio": {
    "m": 45,
    "img": "Tu croquis con el acomodo de mesas y los pasillos medidos",
    "s": [
      "Según tu formato, decide qué necesitas: mesas y barra, solo mostrador, o una zona de entrega para repartidores.",
      "Cuenta lugares reales. Ese número por tu rotación diaria es tu venta máxima posible.",
      "Verifica que ese máximo alcance para cubrir tu punto de equilibrio. Si no alcanza, cambia el local o el precio."
    ],
    "e": "Meter mesas de más. Con pasillos holgados el servicio fluye y la gente vuelve.",
    "d": [
      "Tienes número de lugares reales",
      "Ese número por tu ticket cubre tu punto de equilibrio"
    ]
  },
  "Define turnos": {
    "m": 30,
    "img": "Tu tabla de venta por hora con los turnos encima",
    "s": [
      "Dibuja tu venta esperada hora por hora. Casi todo negocio de comida tiene 2 picos claros.",
      "Asigna más personal en los picos y menos en los valles.",
      "Evita turnos partidos si puedes: cansan y provocan rotación."
    ],
    "e": "Plantilla igual todo el día. Ajustarla a tus picos rinde mucho más.",
    "d": [
      "Tienes una gráfica o tabla de venta por hora",
      "Los turnos coinciden con los picos"
    ]
  },
  "Ponle nombre a tu negocio": {
    "m": 30,
    "img": "Tus 3 nombres finalistas escritos en una hoja",
    "s": [
      "Escribe 10 nombres: cortos, fáciles de decir por teléfono y que se entiendan a la primera. Si además dicen qué vendes, mejor.",
      "Quédate con 3 y búscalos en el buscador de marcas del IMPI, en Google Maps de tu ciudad y en Facebook e Instagram.",
      "Elige el que esté libre y apártalo hoy mismo como página de Facebook, Instagram y WhatsApp Business."
    ],
    "e": "Mandar a hacer el letrero y las lonas antes de revisar que nadie más tenga ese nombre registrado.",
    "d": [
      "Tienes un nombre que la gente entiende a la primera",
      "Revisaste que no esté registrado ni en uso cerca de ti"
    ]
  },
  "Cuánto necesitas para abrir": {
    "m": 45,
    "img": "Tu presupuesto de apertura con las cotizaciones a un lado",
    "s": [
      "Abre Números › Presupuesto y recorre cada concepto: renta y depósito, obra, cocina, refrigeración, mobiliario, utensilios, inventario inicial, permisos, marketing, punto de venta, nómina del primer mes y fondo de emergencia.",
      "Pon cifras de cotizaciones reales, no de memoria. Si todavía no cotizas algo, márcalo como pendiente.",
      "Compara el total contra el dinero que tienes y anota cuánto te falta o te sobra."
    ],
    "e": "Olvidar la nómina del primer mes y el inventario inicial: se pagan antes de que vendas lo suficiente para cubrirlos.",
    "d": [
      "Cada concepto tiene una cifra que sale de una cotización",
      "Sabes cuánto te falta o te sobra para abrir"
    ]
  },
  "De dónde sale el dinero": {
    "m": 30,
    "img": "Una hoja con tus fuentes de dinero y el compromiso de cada una",
    "s": [
      "Suma lo que puedes poner tú sin tocar el dinero que necesita tu casa.",
      "Si falta, compara: un socio pide parte de las ganancias y de las decisiones; un préstamo pide pagos fijos cada mes, vendas o no; un proveedor puede darte crédito de unos días.",
      "Pon por escrito cualquier acuerdo con socios o familiares: cuánto pone cada quien, cómo se reparte y qué pasa si alguien se sale."
    ],
    "e": "Pedir prestado sin revisar si tus ventas alcanzan para pagar la mensualidad desde el primer mes.",
    "d": [
      "Sabes de dónde sale cada peso de tu presupuesto",
      "Los acuerdos con socios o familiares están por escrito"
    ]
  },
  "Separa tu dinero del negocio": {
    "m": 20,
    "img": "Dos cuentas separadas: la de tu casa y la del negocio",
    "s": [
      "Abre o designa una cuenta que sea solo del negocio: ahí entran las ventas y de ahí salen los pagos.",
      "Ponte un sueldo fijo y págatelo en una fecha, en lugar de sacar de la caja cuando se necesite.",
      "Guarda foto de cada ticket y factura de compra en una carpeta del celular."
    ],
    "e": "Tomar dinero de la caja para la casa \"y luego lo repongo\". Así se pierde la cuenta de si el negocio deja o no.",
    "d": [
      "Las ventas y los pagos del negocio pasan por una sola cuenta",
      "Tienes definido cuánto te pagas y cuándo"
    ]
  },
  "Tus gastos fijos del mes": {
    "m": 30,
    "img": "Tus recibos y cotizaciones de gastos del mes",
    "s": [
      "Abre Números › Gastos fijos y llena cada concepto: renta, nómina, luz, gas, internet, agua, software, contabilidad, marketing y otros.",
      "Para lo que todavía no pagas, usa una cotización o el recibo de un negocio parecido al tuyo.",
      "Revisa el total y cuánto es por cada día que abres."
    ],
    "e": "Dejar fuera tu propio sueldo. Si no te pagas, tu punto de equilibrio sale engañosamente bajo.",
    "d": [
      "Todos tus gastos fijos tienen una cifra",
      "Incluiste tu propio sueldo"
    ]
  },
  "Cuánto tienes que vender al día": {
    "m": 25,
    "img": "La cifra de clientes al día escrita junto a tu caja",
    "s": [
      "Con tus gastos fijos capturados, abre Números › Punto de equilibrio.",
      "Pon tu ticket promedio, tus horas de operación y cuánto quieres ganar al mes.",
      "Pregúntate si esos clientes al día caben en tu cocina, tu espacio y tu zona."
    ],
    "e": "Ver el número y no compararlo con la realidad de tu calle. Si necesitas más clientes de los que pasan, hay que ajustar antes de abrir.",
    "d": [
      "Sabes cuántos clientes al día necesitas para no perder",
      "Comparaste ese número con lo que tu zona y tu cocina aguantan"
    ]
  },
  "Revisa el contrato antes de firmar": {
    "m": 45,
    "img": "El contrato con tus dudas marcadas en el margen",
    "s": [
      "Revisa el plazo y si puedes salir antes, con qué aviso y con qué penalización.",
      "Revisa cómo y cuándo sube la renta, cuánto es el depósito y cuándo te lo regresan.",
      "Deja por escrito quién paga reparaciones y mejoras y qué pasa con lo que instales. Si tienes dudas, que lo lea un abogado o tu contador antes de firmar."
    ],
    "e": "Firmar con promesas de palabra (\"luego le arreglamos el baño\"). Lo que no está en el contrato no existe.",
    "d": [
      "Entiendes cada cláusula de plazo, aumento y depósito",
      "Las promesas del dueño quedaron por escrito"
    ]
  },
  "Manejo higiénico de alimentos": {
    "m": 30,
    "img": "Tus reglas de higiene pegadas en la pared de la cocina",
    "s": [
      "Conoce la norma oficial de higiene para alimentos (NOM-251-SSA1-2009): es la que revisa la autoridad sanitaria en tu negocio.",
      "Lavado de manos al entrar, después del baño y al pasar de crudo a cocido; cabello recogido y sin joyas al cocinar.",
      "Separa tablas, cuchillos y recipientes de crudos y de cocidos."
    ],
    "e": "Usar la misma tabla y el mismo cuchillo para la carne cruda y la verdura que va cruda al plato.",
    "d": [
      "Tus reglas de higiene están escritas y a la vista",
      "Crudos y cocidos tienen sus propios utensilios"
    ]
  },
  "Temperaturas que no se negocian": {
    "m": 25,
    "img": "Tu bitácora de temperaturas pegada en el refri",
    "s": [
      "Usa un termómetro y anota en una bitácora la temperatura de cada refri y congelador, al abrir y al cerrar. La norma de higiene pide refrigeración a 7 °C o menos.",
      "Lo caliente se mantiene caliente y lo frío, frío. Lo que vas a guardar, enfríalo rápido y tapado.",
      "Recalienta una sola vez y lo que sobró de recalentar, no lo regreses al refri."
    ],
    "e": "Dejar ollas enfriándose a temperatura ambiente toda la noche.",
    "d": [
      "Tienes termómetro y una bitácora diaria",
      "Tu equipo sabe qué hacer con lo que sobra"
    ]
  },
  "Limpieza diaria y control de plagas": {
    "m": 30,
    "img": "Tu lista de limpieza con casillas para palomear",
    "s": [
      "Lista qué se limpia al abrir, durante el servicio y al cerrar, y quién lo hace.",
      "Contrata la fumigación con una empresa con permiso sanitario y guarda cada constancia.",
      "Tapa la basura, sácala diario y sella hoyos y rendijas por donde puedan entrar plagas."
    ],
    "e": "Limpiar solo cuando \"se ve sucio\". La limpieza que funciona es la que se hace a la misma hora, se vea o no.",
    "d": [
      "Tienes una lista de limpieza con responsable",
      "Tienes la constancia de tu última fumigación"
    ]
  },
  "Etiqueta y rota tu inventario": {
    "m": 20,
    "img": "Recipientes etiquetados con nombre y fecha",
    "s": [
      "Etiqueta cada recipiente con el nombre y la fecha en que se preparó o se abrió.",
      "Acomoda lo nuevo atrás y lo más viejo adelante, en refri y en almacén.",
      "Al recibir mercancía, revisa caducidad y estado antes de firmar."
    ],
    "e": "Acomodar lo que llega adelante de lo que ya había. Lo viejo se queda atrás hasta que se echa a perder.",
    "d": [
      "Todo lo guardado tiene nombre y fecha",
      "Lo más viejo siempre está adelante"
    ]
  },
  "Cómo vas a cobrar": {
    "m": 30,
    "img": "Tu terminal y el aviso de formas de pago en el mostrador",
    "s": [
      "Decide qué formas de pago vas a aceptar y ponlas a la vista del cliente.",
      "Compara terminales: comisión por venta, si cobran renta mensual y en cuántos días te depositan.",
      "En transferencias, confirma en tu app del banco que el dinero llegó antes de entregar."
    ],
    "e": "Entregar el pedido con solo ver una captura de pantalla de la transferencia.",
    "d": [
      "Sabes cuánto te cuesta cobrar con cada forma de pago",
      "Tu equipo sabe confirmar una transferencia"
    ]
  },
  "Haz tu corte de caja": {
    "m": 20,
    "img": "Tu hoja de corte de caja del día",
    "s": [
      "Empieza cada día con el mismo fondo de caja para dar cambio.",
      "Al cerrar, cuenta el efectivo, suma tarjeta y transferencias, y compara contra lo vendido.",
      "Anota cualquier diferencia y quién estuvo en la caja ese turno."
    ],
    "e": "Hacer el corte \"cuando hay tiempo\". Una diferencia de hace una semana ya no se puede explicar.",
    "d": [
      "Haces el corte todos los días al cerrar",
      "Las diferencias quedan anotadas con responsable"
    ]
  },
  "Inventario semanal y merma": {
    "m": 30,
    "img": "Tu hoja de inventario con la columna de merma",
    "s": [
      "Elige un día fijo y cuenta tus insumos más caros.",
      "Compara lo que usaste contra lo que vendiste según tus porciones estándar.",
      "Anota lo que se tiró y por qué: se echó a perder, se quemó, se regresó."
    ],
    "e": "Contar todo el almacén cada semana y rendirte a la segunda. Empieza por los insumos que más pesan en tu costo.",
    "d": [
      "Cuentas tus insumos clave el mismo día cada semana",
      "Sabes qué se tira y por qué"
    ]
  },
  "Atiende una queja sin perder al cliente": {
    "m": 20,
    "img": "Tu guía corta para atender quejas",
    "s": [
      "Escucha completo, sin interrumpir ni justificarte.",
      "Discúlpate y resuelve en el momento: cambiar el platillo, reponerlo o lo que tenga sentido.",
      "Anota la queja y corrige la causa para que no se repita."
    ],
    "e": "Discutir con el cliente para demostrar que la cocina tenía razón.",
    "d": [
      "Tu equipo sabe qué decir ante una queja",
      "Las quejas se anotan y se corrigen"
    ]
  },
  "Haz que tu cliente regrese": {
    "m": 25,
    "img": "Tu tarjeta o QR de premios en el mostrador",
    "s": [
      "Pide el WhatsApp del cliente a cambio de algo que le sirva, como un premio en su siguiente visita.",
      "Prémialo por regresar, no a todos con descuento: el premio crece con las visitas.",
      "Recuérdale que existes cuando lleve tiempo sin venir. Lo puedes llevar en una libreta o con una herramienta como el Club de MiRestauranteListo."
    ],
    "e": "Hacer descuentos para todos en lugar de premiar a los que regresan.",
    "d": [
      "Tienes un premio por regresar",
      "Tienes cómo recordarle al cliente que existes"
    ]
  },
  "Anota tus ventas cada día": {
    "m": 15,
    "img": "Tu hoja de ventas del día",
    "s": [
      "Al cerrar, anota venta total, número de tickets y los platillos más vendidos.",
      "Anota también lo que pudo influir: lluvia, quincena, un evento cerca.",
      "Usa siempre la misma hoja o archivo para poder comparar."
    ],
    "e": "Confiar en la memoria: después de dos semanas todos los días se sienten iguales.",
    "d": [
      "Tienes registro de cada día desde que abriste",
      "Puedes decir cuál es tu mejor y tu peor día"
    ]
  },
  "Revisa tu semana": {
    "m": 20,
    "img": "Tu semana resumida en una hoja",
    "s": [
      "Compara día por día: cuánto vendiste y cuántos tickets.",
      "Identifica tus platillos estrella y los que casi no se piden.",
      "Mira tus horas muertas: ¿vale la pena tener abierto a esa hora?"
    ],
    "e": "Revisar solo la venta total y no qué la movió.",
    "d": [
      "Sabes qué platillos jalan y cuáles no",
      "Escribiste una decisión para la siguiente semana"
    ]
  },
  "Ajusta menú y horario con datos": {
    "m": 20,
    "img": "El cambio que hiciste y su resultado de la semana",
    "s": [
      "Quita o cambia lo que casi no se vende y complica tu cocina.",
      "Mueve tu horario hacia donde sí hay venta.",
      "Cambia una sola cosa a la vez y mide una semana antes de cambiar otra."
    ],
    "e": "Cambiar todo al mismo tiempo: así no sabes qué funcionó.",
    "d": [
      "Hiciste un cambio basado en tus números",
      "Mediste su efecto una semana completa"
    ]
  },
  "Qué hacer si no vende": {
    "m": 30,
    "img": "Tu diagnóstico en tres columnas: encuentran, prueban, regresan",
    "s": [
      "Que te encuentren: letrero visible, Google Maps completo y anuncio en tu zona.",
      "Que te prueben: una promoción de prueba que no regale tu margen.",
      "Que regresen: pregúntale a 10 clientes qué cambiarían y revisa sabor, porción, tiempo y precio."
    ],
    "e": "Bajar precios sin revisar costos: vendes más y ganas menos.",
    "d": [
      "Sabes en cuál de los tres pasos está tu problema",
      "Hablaste con clientes reales antes de cambiar precios"
    ]
  },
  "Qué trámites necesitas según tu formato": {
    "m": 25,
    "img": "Tu lista de trámites en tres columnas",
    "s": [
      "Federales: tu RFC, tu e.firma y tu régimen en el SAT; el IMSS cuando contrates.",
      "De salud: el aviso de funcionamiento, ante COFEPRIS o la secretaría de salud de tu estado.",
      "De tu municipio: uso de suelo, licencia de funcionamiento, protección civil y, si pones letrero, el permiso de anuncio. Pregunta si tu municipio tiene ventanilla SARE para negocios de bajo riesgo."
    ],
    "e": "Empezar por la licencia municipal sin saber si el uso de suelo de ese local permite vender comida.",
    "d": [
      "Tienes la lista de trámites de tu municipio",
      "Sabes en qué orden los vas a sacar"
    ]
  },
  "Saca tu RFC con tu CURP": {
    "m": 20,
    "img": "Tu constancia de situación fiscal impresa",
    "s": [
      "Entra al portal del SAT, ve a la inscripción al RFC con CURP y llena el formulario. No te piden documentos.",
      "Si prefieres hacerlo en oficina, haz la preinscripción en línea y agenda cita en citas.sat.gob.mx.",
      "Al terminar, guarda tu acuse y tu constancia de situación fiscal en la carpeta de permisos del celular."
    ],
    "e": "Darte de alta con una actividad que no es la tuya. La actividad decide qué obligaciones te tocan.",
    "d": [
      "Tienes tu RFC y tu constancia guardadas",
      "La actividad registrada es la de tu negocio"
    ]
  },
  "Tramita tu e.firma": {
    "m": 30,
    "img": "Tu USB con los archivos de la e.firma",
    "s": [
      "Agenda la cita para e.firma de personas físicas en citas.sat.gob.mx.",
      "Lleva una USB, preferentemente nueva, tu identificación oficial vigente en original y un correo al que tengas acceso.",
      "Guarda los archivos .cer y .key y tu contraseña en dos lugares seguros. Sin ellos tienes que volver a tramitarla."
    ],
    "e": "Perder la USB o la contraseña y descubrirlo el día que necesitas facturar o firmar un trámite.",
    "d": [
      "Tienes tu e.firma vigente",
      "Tus archivos y tu contraseña están respaldados"
    ]
  },
  "Elige tu régimen en el SAT": {
    "m": 30,
    "img": "Las dos opciones de régimen comparadas en una hoja",
    "s": [
      "El RESICO es para personas físicas con ingresos menores a 3.5 millones de pesos al año. Pagas ISR con tasas de 1% a 2.5% sobre tus ingresos y presentas pagos mensuales.",
      "Para el RESICO necesitas e.firma y buzón tributario activos y estar al corriente con tus obligaciones.",
      "En actividad empresarial se descuentan tus gastos del negocio. Si tus gastos son muy altos frente a tus ventas, pídele a un contador que compare los dos números con tus cifras."
    ],
    "e": "Elegir por lo que le funcionó a un conocido. Las reglas cambian y tu caso no es el suyo: revísalo cada año.",
    "d": [
      "Sabes en qué régimen estás y por qué",
      "Tu contador revisó la decisión con tus números"
    ]
  },
  "Activa tu buzón tributario": {
    "m": 15,
    "img": "Tu buzón tributario con tus medios de contacto",
    "s": [
      "Entra al buzón tributario en el portal del SAT con tu RFC y contraseña o e.firma.",
      "Registra tu correo y tu número de celular y confirma el código que te llega.",
      "Revisa el buzón una vez al mes, aunque no esperes nada."
    ],
    "e": "Registrar un correo que ya no revisas.",
    "d": [
      "Tu buzón está activo con tu correo y celular",
      "Tienes un día al mes para revisarlo"
    ]
  },
  "Factura sin complicarte": {
    "m": 30,
    "img": "Tu primera factura emitida",
    "s": [
      "Para facturarle a un cliente pídele su RFC, nombre o razón social, régimen fiscal, código postal y el uso que le dará a la factura.",
      "Factura desde el portal del SAT o desde tu sistema de cobro, si lo incluye.",
      "Lo que vendes al público sin factura también se declara: pregúntale a tu contador cómo hacer tu factura global."
    ],
    "e": "Pedirle al cliente solo su RFC y que la factura salga mal por los demás datos.",
    "d": [
      "Sabes qué datos pedir para facturar",
      "Ya emitiste tu primera factura"
    ]
  },
  "Tu declaración de cada mes": {
    "m": 20,
    "img": "Tu calendario con la fecha de la declaración",
    "s": [
      "La declaración de cada mes se presenta a más tardar el día 17 del mes siguiente.",
      "Junta antes tus facturas emitidas y recibidas y tus ventas al público.",
      "Si tu contador la presenta, pídele cada mes el acuse y guárdalo."
    ],
    "e": "Dejar de presentar porque \"no vendí casi nada\". Aunque sea poco, se presenta.",
    "d": [
      "Tienes la fecha en tu calendario",
      "Guardas el acuse de cada mes"
    ]
  },
  "Uso de suelo, paso a paso": {
    "m": 30,
    "img": "La constancia de uso de suelo del local",
    "s": [
      "Ubica la oficina de desarrollo urbano de tu municipio o su portal de trámites.",
      "Pide el dictamen o constancia de uso de suelo para el giro de venta de alimentos en ese domicilio.",
      "Si el local ya tuvo un negocio de comida, pide al dueño copia de sus permisos: te da una pista, pero el trámite se hace a tu nombre."
    ],
    "e": "Firmar el contrato de renta antes de saber si el uso de suelo te permite abrir.",
    "d": [
      "Sabes que el domicilio permite vender alimentos",
      "Tienes el documento antes de firmar"
    ]
  },
  "Licencia de funcionamiento municipal": {
    "m": 40,
    "img": "El formato de solicitud de licencia lleno",
    "s": [
      "Pregunta si tu municipio tiene ventanilla SARE: en negocios de bajo riesgo, el trámite se resuelve en un máximo de 3 días hábiles.",
      "Junta lo que te pidan: formato de solicitud, identificación, comprobante de domicilio o contrato, uso de suelo y lo de protección civil.",
      "Pregunta el costo: lo marca la ley de ingresos de tu municipio y cambia según el giro."
    ],
    "e": "Pensar que un permiso de otro municipio o de otro dueño te sirve a ti.",
    "d": [
      "Sabes si tu giro entra en SARE",
      "Tienes tu licencia a tu nombre y en ese domicilio"
    ]
  },
  "Aviso de funcionamiento sanitario": {
    "m": 30,
    "img": "Tu acuse del aviso de funcionamiento",
    "s": [
      "El trámite es el COFEPRIS-05-018, aviso de funcionamiento del establecimiento de productos y servicios. No tiene costo.",
      "Llena el formato con tus datos, el domicilio y el giro. En varios estados se hace en línea con tu e.firma.",
      "Guarda el acuse en tu carpeta: te lo pueden pedir en una visita."
    ],
    "e": "Creer que el aviso sanitario es lo mismo que la licencia municipal. Son dos trámites distintos.",
    "d": [
      "Presentaste tu aviso de funcionamiento",
      "Tienes el acuse a la mano"
    ]
  },
  "Protección civil: qué revisan": {
    "m": 40,
    "img": "Tu local con extintor, señalización y botiquín",
    "s": [
      "Pide en tu municipio los requisitos de protección civil para tu giro y tamaño.",
      "Revisa lo básico: extintores vigentes, señalización de salidas, botiquín, instalación de gas en buen estado.",
      "Pide el dictamen o visto bueno y guárdalo junto a tu licencia."
    ],
    "e": "Instalar el gas sin revisar y descubrir en la visita que hay que rehacerlo.",
    "d": [
      "Tu local cumple la lista de protección civil",
      "Tienes el documento de protección civil"
    ]
  },
  "Registro patronal en el IMSS": {
    "m": 30,
    "img": "Tu número de registro patronal",
    "s": [
      "El alta patronal para personas físicas se puede hacer en línea: ten a la mano tu CURP, tu RFC y tu correo.",
      "Con tu registro patronal, da de alta a cada trabajador antes de que empiece a trabajar.",
      "Pídele a tu contador que calcule las cuotas: dependen del sueldo de cada persona."
    ],
    "e": "Darlo de alta \"cuando pase la prueba\". La obligación empieza el primer día que trabaja.",
    "d": [
      "Tienes tu registro patronal",
      "Tu equipo está dado de alta antes de empezar"
    ]
  },
  "Letrero, alcohol y tu carpeta": {
    "m": 25,
    "img": "Tu carpeta de permisos con fechas de vencimiento",
    "s": [
      "Si pones letrero o lona, pregunta en tu municipio por el permiso de anuncio.",
      "Si vas a vender alcohol, aunque sea cerveza con alimentos, pregunta por la licencia o permiso de alcoholes: es un trámite aparte y no todos los domicilios lo permiten.",
      "Guarda todo en una carpeta física y otra en el celular, con una lista de qué vence y cuándo."
    ],
    "e": "Enterarte de que un permiso venció el día que llega la visita.",
    "d": [
      "Sabes qué permisos especiales necesitas",
      "Tienes tu carpeta con fechas de vencimiento"
    ]
  },
  "Tu flujo de los primeros 3 meses": {
    "m": 40,
    "img": "Tu hoja de flujo de 12 semanas",
    "s": [
      "Anota por semana lo que esperas vender, siendo conservador al principio.",
      "Anota por semana lo que pagas: renta, nómina, proveedores, servicios y pagos de créditos.",
      "Mira la semana donde el efectivo baja más: ese es el dinero que necesitas tener guardado."
    ],
    "e": "Hacer la cuenta por mes y no ver que en la segunda semana no te alcanza para la nómina.",
    "d": [
      "Tienes tu flujo de 12 semanas",
      "Sabes cuál es tu semana más apretada"
    ]
  },
  "Tu colchón: cuántos meses aguantas": {
    "m": 25,
    "img": "Tu colchón en meses de gastos fijos",
    "s": [
      "Abre tus gastos fijos en Números y toma el total del mes.",
      "Divide el dinero que tienes guardado entre ese total: son los meses que aguantas sin vender.",
      "Si sale menos de lo que tardarías en llegar a tu punto de equilibrio, ajusta antes de abrir."
    ],
    "e": "Gastarte el colchón en equipo \"porque se va a recuperar\".",
    "d": [
      "Sabes cuántos meses aguantas",
      "Tu colchón está separado y no se toca"
    ]
  },
  "Lee tu punto de equilibrio como dueño": {
    "m": 25,
    "img": "Tu meta de clientes por hora junto a la caja",
    "s": [
      "Abre tu punto de equilibrio en Números.",
      "Divide los clientes al día entre tus horas abiertas: esa es tu meta por hora.",
      "Compárala con tu hora más fuerte y la más floja: ahí ves si el horario tiene sentido."
    ],
    "e": "Mirar solo la venta del mes y enterarte muy tarde de que no llegas.",
    "d": [
      "Sabes cuántos clientes por hora necesitas",
      "Tu equipo conoce la meta del día"
    ]
  },
  "Cuándo sí y cuándo no pedir prestado": {
    "m": 30,
    "img": "Tu cálculo de capacidad de pago",
    "s": [
      "Pide prestado para algo que genere venta o ahorro, no para cubrir pérdidas de cada mes.",
      "Calcula lo que te sobra al mes después de gastos fijos y de pagarte: la mensualidad tiene que caber con holgura.",
      "Si tus ventas todavía no son estables, espera o pide menos."
    ],
    "e": "Pedir prestado para tapar el hueco del mes. Si el negocio pierde, el préstamo solo aplaza el problema.",
    "d": [
      "Sabes para qué sería el préstamo",
      "La mensualidad cabe en lo que te sobra"
    ]
  },
  "Compara créditos sin perderte": {
    "m": 30,
    "img": "Dos ofertas de crédito lado a lado",
    "s": [
      "Compara el CAT (Costo Anual Total): incluye intereses, comisiones y otros cargos.",
      "Pregunta el pago total que harás al final, no solo la mensualidad.",
      "Lee qué pasa si te atrasas o si quieres pagar antes."
    ],
    "e": "Elegir por la mensualidad más baja sin ver cuánto pagas al final.",
    "d": [
      "Comparaste al menos dos opciones",
      "Sabes cuánto pagarías en total"
    ]
  },
  "Págate a ti sin quebrar el negocio": {
    "m": 20,
    "img": "Tu sueldo anotado en tus gastos fijos",
    "s": [
      "Empieza con un sueldo que cubra lo básico de tu casa.",
      "Captúralo como gasto fijo para que tu punto de equilibrio sea real.",
      "Súbelo solo cuando tres meses seguidos te sobre dinero después de todo."
    ],
    "e": "Sacar dinero de la caja cuando se necesita en lugar de pagarte un sueldo.",
    "d": [
      "Tu sueldo está definido y capturado",
      "Sabes cuándo lo puedes subir"
    ]
  },
  "Revisa tus números cada mes": {
    "m": 30,
    "img": "Tu hoja de revisión mensual",
    "s": [
      "Compara ventas del mes contra tu punto de equilibrio.",
      "Revisa tu food cost con los precios actuales de tus insumos.",
      "Revisa tus gastos fijos y tu colchón. Anota una decisión para el mes siguiente."
    ],
    "e": "Revisar solo cuando ya no alcanza.",
    "d": [
      "Tienes un día fijo al mes para tus números",
      "Cada revisión termina con una decisión"
    ]
  },
  "Por qué un anuncio le gana a la lona": {
    "m": 20,
    "img": "Una lona afuera de un local frente a un celular con un anuncio de comida",
    "s": [
      "Piensa en tu lona: la ve quien pasa caminando o en coche, solo de día, y nunca sabrás cuántos clientes te trajo. Sigue ahí aunque nadie la voltee a ver.",
      "Ahora piensa en un anuncio de Facebook e Instagram: le aparece en el celular a la gente que está a pocos kilómetros de tu negocio, en su casa, en su trabajo o en el camión, justo cuando revisa el teléfono.",
      "Tú decides a quién: por ejemplo, solo a personas a 3 km de tu local y mayores de 18 años. La lona no puede escoger quién la ve.",
      "Tú decides cuándo y cuánto: puedes empezar con poco dinero al día, prenderlo en la tarde y apagarlo cuando quieras, desde la computadora o el celular.",
      "Y lo más importante: Meta te dice cuántas personas lo vieron, cuántas te escribieron y cuánto te costó cada mensaje. Con esos números sabes si funciona o si hay que cambiarlo. Con la lona, solo puedes adivinar.",
      "Por eso hoy es la forma más moderna de conseguir clientes nuevos: no reemplaza a tu letrero, pero hace lo que el letrero no puede, que es ir a buscar a la gente."
    ],
    "e": "Pensar que anunciarse es solo para negocios grandes. Un anuncio pequeño, bien apuntado a tu colonia, puede funcionar desde el primer día que abres.",
    "d": [
      "Sabes en qué se diferencia un anuncio de una lona",
      "Tienes anotado lo que te costó tu última publicidad",
      "Entiendes que con un anuncio vas a poder medir cuánto te cuesta cada cliente"
    ],
    "x": {
      "t": "Ejemplo: la cuenta de un anuncio de una semana",
      "r": [
        [
          "Presupuesto: $100 al día durante 7 días",
          "$700"
        ],
        [
          "Supón que te escriben 35 personas por WhatsApp",
          "35 mensajes"
        ],
        [
          "Costo por mensaje: $700 entre 35",
          "$20"
        ],
        [
          "Supón que compra 1 de cada 3 (35 entre 3, redondeado)",
          "12 clientes"
        ],
        [
          "Costo por cliente: $700 entre 12",
          "$58"
        ]
      ],
      "n": "Los mensajes y las compras son supuestos para que veas cómo se hace la cuenta; los tuyos van a ser otros. Lo que importa: con un anuncio sí puedes sacar esta cuenta. Con la lona no hay forma de saber cuántos clientes te trajo."
    }
  },
  "Cómo decide Meta a quién enseñar tu anuncio": {
    "m": 15,
    "img": "Varios anuncios compitiendo por un mismo lugar en el celular de una persona",
    "s": [
      "Cada vez que alguien abre Facebook o Instagram, Meta tiene un espacio para un anuncio y varios negocios lo quieren. A eso se le llama subasta: Meta escoge cuál enseñar.",
      "No gana solo el que más paga. Meta también toma en cuenta qué tan probable es que esa persona haga lo que tú pediste y qué tan bueno es tu anuncio. Un buen anuncio puede salir más barato.",
      "Por eso le dices a Meta qué resultado quieres (el objetivo). Si le pides mensajes, busca a la gente que suele mandar mensajes a negocios.",
      "Los primeros días Meta está aprendiendo a quién enseñarlo. Es normal que los resultados cambien mucho al principio: no le muevas a cada rato.",
      "El botón azul de \"Promocionar\" que sale en tu página es la versión rápida. Funciona, pero te deja muy pocas opciones. En esta certificación vas a usar el Administrador de anuncios, donde tú decides todo."
    ],
    "e": "Cambiar el anuncio todos los días porque \"no está jalando\". Cada cambio grande hace que Meta vuelva a aprender desde cero.",
    "d": [
      "Entiendes que Meta escoge qué anuncio enseñar en cada momento",
      "Sabes que tu anuncio necesita unos días para aprender",
      "Tienes claro qué quieres que haga la gente al verlo"
    ]
  },
  "Prepara tu portafolio comercial": {
    "m": 30,
    "img": "La pantalla de configuración del portafolio comercial con la página, Instagram y WhatsApp conectados",
    "s": [
      "El portafolio comercial (antes \"Business Manager\") es la carpeta donde Meta guarda todo lo de tu negocio: tu página, tu Instagram, tu WhatsApp y tu cuenta de anuncios.",
      "Entra desde la computadora a business.facebook.com con tu Facebook personal. Si no tienes portafolio, Meta te pide crearlo con el nombre de tu negocio y tu correo.",
      "En Configuración, en la sección de Cuentas, agrega tu página de Facebook. Si la creaste tú, se agrega sola.",
      "En la misma sección conecta tu cuenta de Instagram (tiene que ser profesional) y tu número de WhatsApp Business.",
      "Agrega a una persona de confianza como administradora. Si un día pierdes el acceso a tu Facebook, no pierdes tu negocio."
    ],
    "e": "Hacer todo con una sola persona como administradora. Si a esa cuenta le pasa algo, nadie puede entrar a los anuncios.",
    "d": [
      "Tu página, tu Instagram y tu WhatsApp están en el mismo portafolio",
      "Hay al menos dos administradores",
      "Sabes entrar a business.facebook.com desde la computadora"
    ]
  },
  "Abre tu cuenta publicitaria bien desde el principio": {
    "m": 20,
    "img": "La configuración de la cuenta publicitaria con moneda MXN y la zona horaria de México",
    "s": [
      "En tu portafolio, entra a Cuentas publicitarias y crea una con el nombre de tu negocio.",
      "Elige moneda: peso mexicano (MXN). Elige tu zona horaria. Revísalo dos veces: no se puede cambiar después.",
      "En Facturación y pagos agrega una tarjeta de débito o crédito a nombre de tu negocio o tuyo. Meta cobra cuando llegas a cierto gasto o cada cierto tiempo.",
      "Si quieres factura, llena tus datos fiscales en la configuración de pagos.",
      "Opcional pero recomendable: pon un límite de gasto de la cuenta. Es un tope que Meta no rebasa aunque te equivoques en un presupuesto."
    ],
    "e": "Dejar la cuenta en dólares porque así salió. Todo se vuelve confuso y tus cuentas no cuadran con lo que te cobra el banco.",
    "d": [
      "Tu cuenta está en pesos y en tu zona horaria",
      "Tienes una forma de pago que funciona",
      "Pusiste un límite de gasto para dormir tranquilo"
    ]
  },
  "Decide qué vas a medir": {
    "m": 15,
    "img": "Una libreta con columnas: fecha, mensajes, ventas y gasto en anuncios",
    "s": [
      "Para un restaurante, lo que más sirve medir son los mensajes por WhatsApp o Messenger: es la forma más fácil de que alguien te pida o pregunte.",
      "Meta te va a decir cuántos mensajes llegaron. Lo que Meta no sabe es cuántos de esos compraron. Eso lo anotas tú.",
      "Haz una libreta sencilla: fecha, cuánto gastaste ese día en anuncios, cuántos mensajes llegaron y cuántos terminaron en venta.",
      "Pregunta a los clientes nuevos cómo te conocieron. Con un \"¿nos viste en Facebook?\" basta.",
      "Al final de cada semana divide lo que gastaste entre los clientes que compraron. Ese es tu costo por cliente real."
    ],
    "e": "Medir el éxito por \"me gusta\" o por gente que vio el anuncio. Esos números no pagan la renta.",
    "d": [
      "Escogiste tu resultado principal",
      "Tienes tu libreta o Excel listo",
      "Tu equipo sabe preguntar cómo nos conocieron"
    ],
    "capturas": [
      {
        "src": "/metaads/21.webp",
        "pie": "La tabla de resultados del Administrador de anuncios: aquí ves cuántos resultados tuviste y cuánto te costó cada uno."
      }
    ],
    "capturadasEl": "17 dic 2026"
  },
  "Los 3 niveles de un anuncio": {
    "m": 15,
    "img": "Las tres pestañas del Administrador de anuncios: Campañas, Conjuntos de anuncios y Anuncios",
    "s": [
      "Entra a adsmanager.facebook.com desde la computadora. Arriba ves tres pestañas: Campañas, Conjuntos de anuncios y Anuncios.",
      "La campaña es el para qué: ahí escoges el objetivo, por ejemplo conseguir mensajes.",
      "El conjunto de anuncios es el a quién, dónde y cuánto: tu zona, tu público, dónde aparece y tu presupuesto diario.",
      "El anuncio es lo que la gente ve: la foto o el video, el texto y el botón.",
      "Piensa en una caja (campaña) con bolsas adentro (conjuntos) y en cada bolsa tus anuncios. Arriba de cada pantalla ves en qué nivel estás."
    ],
    "e": "Buscar la segmentación en la pantalla del anuncio. El público y la zona se ponen en el conjunto de anuncios, no en el anuncio.",
    "d": [
      "Sabes qué se decide en cada uno de los 3 niveles",
      "Ubicas las tres pestañas en el Administrador de anuncios"
    ],
    "capturas": [
      {
        "src": "/metaads/04.webp",
        "pie": "Arriba de la pantalla siempre ves en qué nivel estás: la campaña, luego el conjunto de anuncios y luego el anuncio."
      }
    ],
    "capturadasEl": "17 dic 2026"
  },
  "Elige el objetivo correcto": {
    "m": 20,
    "img": "La ventana de objetivos de campaña con Interacción seleccionado",
    "s": [
      "En la pestaña Campañas toca el botón verde Crear. Se abre una ventana con 6 objetivos: Reconocimiento, Tráfico, Interacción, Clientes potenciales, Promoción de aplicación y Ventas.",
      "Para que la gente te escriba por WhatsApp, Messenger o Instagram, escoge Interacción. Es el que mejor le funciona a la mayoría de los restaurantes para empezar.",
      "Reconocimiento sirve para que mucha gente de tu zona te vea, por ejemplo cuando vas a abrir. Ventas sirve si vendes en tu página web con carrito.",
      "Toca Continuar. Meta te ofrece una campaña ya armada o una manual: escoge la manual para que veas y controles cada opción.",
      "Ponle a tu campaña un nombre que entiendas: el nombre de tu negocio y lo que buscas, por ejemplo \"Mensajes - diciembre\"."
    ],
    "e": "Escoger Tráfico porque suena a \"más gente\". Tráfico trae clics, y un clic no es un cliente.",
    "d": [
      "Tu campaña tiene el objetivo Interacción",
      "Le pusiste un nombre que entiendes",
      "Sabes para qué sirven Reconocimiento y Ventas"
    ],
    "capturas": [
      {
        "src": "/metaads/01.webp",
        "pie": "Al tocar Crear aparecen los 6 objetivos de campaña."
      },
      {
        "src": "/metaads/02.webp",
        "pie": "Interacción: Meta te dice que es ideal para Messenger, WhatsApp e Instagram."
      },
      {
        "src": "/metaads/03.webp",
        "pie": "Escoge la campaña manual para controlar tú cada opción."
      }
    ],
    "capturadasEl": "17 dic 2026"
  },
  "Cuánto gastar y cómo se reparte": {
    "m": 20,
    "img": "La sección de presupuesto con presupuesto diario en pesos",
    "s": [
      "Puedes poner el presupuesto en la campaña (Meta lo reparte entre tus conjuntos) o en cada conjunto de anuncios. Para tu primera campaña con un solo conjunto, da igual: déjalo en el conjunto.",
      "Escoge Presupuesto diario: es lo que más o menos vas a gastar cada día. Meta puede gastar un poco más un día y menos otro, pero en la semana cuadra.",
      "La pantalla te dice cuánto gastarías al día y lo más que podría gastar en un día y en una semana. Léelo antes de seguir.",
      "Empieza con una cantidad que puedas sostener una semana completa. Es mejor poco dinero varios días que mucho dinero un solo día.",
      "Cuando ya sepas tu costo por cliente, subes el presupuesto poco a poco."
    ],
    "e": "Poner mucho dinero un solo día. El anuncio no alcanza a aprender y gastas de más.",
    "d": [
      "Tienes un presupuesto diario que aguantas 7 días",
      "Leíste cuánto es lo máximo que podría gastar Meta en un día"
    ],
    "x": {
      "t": "Ejemplo: cuánto gastarías en una semana",
      "r": [
        [
          "$70 al día × 7 días",
          "$490"
        ],
        [
          "$100 al día × 7 días",
          "$700"
        ],
        [
          "$150 al día × 7 días",
          "$1,050"
        ]
      ],
      "n": "Multiplica tu presupuesto diario por los días que va a correr. Así sabes desde antes cuánto vas a invertir en la prueba."
    },
    "capturas": [
      {
        "src": "/metaads/05.webp",
        "pie": "Aquí escoges si el presupuesto va en la campaña o en cada conjunto de anuncios."
      },
      {
        "src": "/metaads/06.webp",
        "pie": "Presupuesto diario y fechas. Meta te dice lo más que podría gastar en un día y en una semana."
      }
    ],
    "capturadasEl": "17 dic 2026"
  },
  "Prográmalo para cuando la gente tiene hambre": {
    "m": 15,
    "img": "La sección de programación con fecha de inicio y fecha de finalización",
    "s": [
      "En el conjunto de anuncios, en Programación, pon la fecha y hora de inicio. Si la dejas como está, empieza en cuanto la publiques.",
      "Si es para algo con fin (una promoción, tu inauguración), marca Definir una fecha de finalización. Si es tu anuncio de siempre, déjalo sin fin y lo apagas tú.",
      "Si contestas mensajes solo en tu horario, empieza el anuncio un par de horas antes de abrir. Así hay gente escribiendo cuando ya estás listo.",
      "Cuando no puedas contestar (un día de descanso, una fiesta), apaga el anuncio con el interruptor. No se pierde nada: lo prendes otra vez después."
    ],
    "e": "Dejar el anuncio prendido cuando nadie puede contestar. Pagas por mensajes que se enfrían y esa gente compra en otro lado.",
    "d": [
      "Tu campaña tiene fecha de inicio",
      "Sabes cómo apagarla y prenderla con el interruptor",
      "Decidiste si lleva fecha de fin"
    ]
  },
  "Tu zona: tu dirección y un radio": {
    "m": 20,
    "img": "La sección de lugares con una dirección y un radio de 3 km",
    "s": [
      "En el conjunto de anuncios, en Audiencia, busca Lugares. Al principio dice México: eso es todo el país.",
      "Toca Lugares y en el buscador escribe la dirección de tu negocio o un lugar muy conocido cerca. Escógelo de la lista.",
      "Meta le pone un radio. Toca el número de kilómetros para cambiarlo: puedes poner desde 1 hasta 80 km.",
      "Para comer en el local o para llevar, 2 a 3 km funciona bien. Si haces entregas a domicilio, usa el radio hasta donde llegas a entregar.",
      "Revisa que ya no diga México solo. Si se quedó el país y tu dirección, quita el país con la X."
    ],
    "e": "Dejar la ubicación en México o en toda tu ciudad. El dinero se va en gente que vive a una hora de tu negocio.",
    "d": [
      "Tu ubicación es tu dirección con radio",
      "Ya no aparece todo México",
      "El radio va de acuerdo con hasta dónde llegan tus clientes"
    ],
    "capturas": [
      {
        "src": "/metaads/09.webp",
        "pie": "La ubicación ya no es todo México: es un lugar con un radio de 3 km."
      }
    ],
    "capturadasEl": "17 dic 2026"
  },
  "Edad, sexo e idioma: límite o sugerencia": {
    "m": 15,
    "img": "La sección de controles de audiencia con edad mínima e idiomas",
    "s": [
      "En Audiencia hay dos partes. Controles: Meta nunca le enseña tu anuncio a alguien fuera de esto. Sugerencias: son pistas, Meta puede salirse de ahí si cree que funciona mejor.",
      "En Controles están los Lugares, la Edad mínima, los Idiomas y las audiencias que quieras excluir. Toca Mostrar más controles para verlos todos.",
      "Si vendes cerveza o cualquier bebida con alcohol, pon la edad mínima en 18. Es tu responsabilidad.",
      "En Sugerencias están la edad (por ejemplo 25 a 45), el género y la segmentación detallada. Ponlas si sabes quién es tu cliente, pero recuerda que solo son pistas.",
      "Si no sabes, no pongas sugerencias: deja que Meta busque. Con unos días de datos vas a ver quién responde."
    ],
    "e": "Creer que si pones \"mujeres de 25 a 35\" Meta solo se lo enseñará a ellas. Si lo pusiste como sugerencia, puede enseñárselo a otras personas.",
    "d": [
      "Sabes qué está en Controles y qué en Sugerencias",
      "Si vendes alcohol, la edad mínima es 18"
    ],
    "capturas": [
      {
        "src": "/metaads/08.webp",
        "pie": "Controles: lugares, edad mínima, audiencias excluidas e idiomas. Meta nunca se sale de esto."
      },
      {
        "src": "/metaads/10.webp",
        "pie": "Sugerencias: edad, género y segmentación detallada. Meta puede llegar a gente fuera de aquí."
      }
    ],
    "capturadasEl": "17 dic 2026"
  },
  "Público Advantage+ o público original": {
    "m": 15,
    "img": "La sección de audiencia con la etiqueta Advantage+ activado",
    "s": [
      "En la sección Audiencia verás una etiqueta verde que dice Advantage+ activado. Significa que Meta usa tus datos como punto de partida y puede buscar a más gente.",
      "Para un restaurante, lo que más importa es la zona, y esa sí la respeta siempre porque está en Controles. Por eso Advantage+ suele funcionar bien.",
      "Si quieres que Meta se quede solo con el público que tú pones, toca Limitar más tu audiencia. Así cambias al público original.",
      "Para empezar, deja Advantage+ con tu zona bien puesta. Si después de una semana ves que te escribe gente que no es tu cliente, prueba el público original."
    ],
    "e": "Pelearte con Advantage+ desde el primer día. Primero dale una semana con tu zona bien puesta y mide.",
    "d": [
      "Sabes si tu público es Advantage+ u original",
      "Tu zona está en Controles, así que Meta la respeta"
    ],
    "capturas": [
      {
        "src": "/metaads/07.webp",
        "pie": "La etiqueta verde de Advantage+ activado. Abajo, el botón Limitar más tu audiencia."
      }
    ],
    "capturadasEl": "17 dic 2026"
  },
  "Segmentación detallada: intereses que sí sirven": {
    "m": 20,
    "img": "El buscador de segmentación detallada mostrando intereses como Taquería y Gastronomía mexicana",
    "s": [
      "En Sugerencias toca Segmentación detallada. Escribe una palabra de lo que vendes: tacos, pizza, sushi, hamburguesas, café.",
      "Meta te enseña intereses con su tamaño. Al pasar el mouse ves qué significa cada uno: gente a la que le gustan páginas de ese tema.",
      "Agrega 2 o 3 que de verdad tengan que ver. No agregues 20: con tu zona de 3 km ya es poca gente.",
      "Meta los usa como pista, no como regla. En 2026 Meta juntó o quitó muchos intereses y ya no deja excluir intereses: si no encuentras uno, usa el más parecido.",
      "Mira el tamaño estimado de la audiencia a la derecha. Si baja demasiado, quita intereses."
    ],
    "e": "Agregar muchísimos intereses \"para que llegue a más\". Solo vuelves más confusa la pista.",
    "d": [
      "Agregaste 2 o 3 intereses de tu tipo de comida",
      "Sabes que son sugerencias, no reglas"
    ],
    "capturas": [
      {
        "src": "/metaads/11.webp",
        "pie": "Al buscar \"tacos\", Meta enseña intereses como Taquería o Gastronomía mexicana, con su tamaño y su descripción."
      }
    ],
    "capturadasEl": "17 dic 2026"
  },
  "Públicos personalizados: tu gente": {
    "m": 25,
    "img": "La pantalla de Audiencias con la opción Crear público personalizado",
    "s": [
      "Entra a Audiencias (en el menú de la izquierda del Administrador de anuncios) y toca Crear audiencia, luego Público personalizado.",
      "Escoge el origen: tu página de Facebook o tu Instagram. Puedes juntar a quien le escribió, a quien interactuó con tus publicaciones o a quien vio tus videos.",
      "Escoge el periodo, por ejemplo los últimos 90 días, y ponle un nombre claro: \"Me escribieron - 90 días\".",
      "También puedes subir una lista de tus clientes con su teléfono o correo, solo si ellos te dieron permiso para usar sus datos.",
      "Úsalo en un conjunto de anuncios aparte para recordarles que existes o anunciarles algo nuevo. Necesita juntar suficiente gente para poder usarse."
    ],
    "e": "Subir la lista de teléfonos de clientes que nunca te dieron permiso. Además de que no es correcto, puede meterte en problemas.",
    "d": [
      "Tienes al menos un público personalizado creado",
      "Le pusiste un nombre que entiendes",
      "Si subiste una lista, tienes el permiso de tus clientes"
    ]
  },
  "Públicos similares": {
    "m": 15,
    "img": "La pantalla para crear un público similar con el país y el tamaño",
    "s": [
      "En Audiencias toca Crear audiencia y luego Público similar.",
      "Escoge como origen el público personalizado que hiciste en la lección anterior.",
      "Escoge México y el tamaño más chico (1%): es el más parecido a tu gente.",
      "Úsalo en tu conjunto de anuncios, pero conserva tu zona de 3 km en Lugares. El público similar busca dentro de tu zona, no fuera.",
      "Si tu público de origen es muy chico, Meta no puede crearlo todavía. Vuelve a intentar cuando tengas más mensajes."
    ],
    "e": "Usar un público similar sin limitar la zona. Te llega gente parecida a tus clientes, pero en otro estado.",
    "d": [
      "Tienes un público similar creado",
      "En el conjunto lo combinaste con tu zona"
    ]
  },
  "Dónde aparece tu anuncio": {
    "m": 25,
    "img": "La lista de ubicaciones con Feed de Facebook, Historias y Reels marcados",
    "s": [
      "En el conjunto de anuncios baja hasta Ubicaciones. Meta trae prendidas las Ubicaciones de Advantage+: él escoge dónde.",
      "Toca Mostrar más opciones de configuración y abre la lista. Verás grupos: Feeds, Historias y reels, In-stream, Resultados de la búsqueda, Aplicaciones y sitios web.",
      "Nuestra recomendación para restaurantes: deja solo Feed de Facebook en el grupo Feeds, y en Historias y reels deja las Historias y los Reels de Facebook e Instagram. Quita In-stream, Búsqueda y Aplicaciones y sitios web.",
      "Meta te va a bajar la puntuación de la campaña y te va a sugerir prender más ubicaciones. Es normal: él quiere más espacio para gastar. Tú quieres los lugares donde la gente ve comida y decide.",
      "Si quieres comprobarlo, más adelante haz una prueba A/B: un conjunto con tus ubicaciones y otro con las de Meta. Gana el que te dé más mensajes por menos dinero.",
      "No muevas los Controles de cuenta: esos cambian las ubicaciones de todas tus campañas."
    ],
    "e": "Dejar todas las ubicaciones sin revisarlas. Tu anuncio puede terminar en apps de juegos donde la gente toca por error.",
    "d": [
      "Tus ubicaciones son Feed de Facebook, Historias y Reels",
      "Entiendes por qué Meta te baja la puntuación",
      "No tocaste los Controles de cuenta"
    ],
    "capturas": [
      {
        "src": "/metaads/12.webp",
        "pie": "En Feeds deja solo Feed de Facebook."
      },
      {
        "src": "/metaads/14.webp",
        "pie": "En Historias y reels deja las Historias y los Reels de Instagram y de Facebook."
      },
      {
        "src": "/metaads/15.webp",
        "pie": "Meta avisa que tu anuncio sale en pocas ubicaciones y te pide prender más. Es una sugerencia, no un error."
      }
    ],
    "capturadasEl": "17 dic 2026"
  },
  "Formatos y medidas": {
    "m": 20,
    "img": "Un mismo platillo en foto cuadrada y en video vertical",
    "s": [
      "En el anuncio, en Configuración del anuncio, escoge Crear anuncio. Luego el formato: Un solo video o imagen, o Secuencia (varias fotos que se deslizan).",
      "Para el Feed de Facebook usa imagen o video cuadrado (1:1) o vertical 4:5.",
      "Para Historias y Reels usa video vertical de pantalla completa (9:16). Deja libre la parte de arriba y la de abajo: ahí van tu nombre y el botón.",
      "Puedes subir las dos versiones en el mismo anuncio: Meta pone cada una donde va.",
      "La Secuencia sirve para enseñar varios platillos o un combo paso a paso."
    ],
    "e": "Usar la misma foto horizontal para todo. En Historias y Reels queda una franja chiquita en medio de la pantalla.",
    "d": [
      "Tienes una foto cuadrada y un video vertical",
      "Sabes qué formato va en Feed y cuál en Historias y Reels"
    ],
    "capturas": [
      {
        "src": "/metaads/17.webp",
        "pie": "Crear anuncio y elegir el formato: un solo video o imagen, o secuencia."
      }
    ],
    "capturadasEl": "17 dic 2026"
  },
  "Texto principal, título y botón": {
    "m": 25,
    "img": "Un anuncio con texto principal, título y el botón Enviar mensaje",
    "s": [
      "En Contenido del anuncio toca Configurar contenido para subir tu foto o video. Abajo aparecen los campos de texto.",
      "Texto principal: tres líneas. Primera, el antojo (\"Tacos de suadero recién hechos\"). Segunda, la razón para venir hoy (\"Orden de 5 a $60\" o \"Entregamos en 30 minutos\"). Tercera, cómo pedir (\"Escríbenos y te lo tenemos listo\").",
      "Título: muy corto, tu nombre y tu colonia, o tu oferta.",
      "Botón: Enviar mensaje, para que abran WhatsApp o Messenger directo.",
      "Revisa la vista previa en Feed y en Historias: si el texto se corta, recórtalo tú."
    ],
    "e": "Escribir un párrafo largo sobre la historia del negocio. Nadie lo lee en el celular.",
    "d": [
      "Tu texto tiene antojo, razón y cómo pedir",
      "El botón es Enviar mensaje",
      "Revisaste cómo se ve en Feed y en Historias"
    ],
    "capturas": [
      {
        "src": "/metaads/18.webp",
        "pie": "En Contenido del anuncio subes tu foto o video y escribes tus textos."
      }
    ],
    "capturadasEl": "17 dic 2026"
  },
  "Graba un video de 15 segundos con tu celular": {
    "m": 40,
    "img": "Tres tomas de un video vertical: preparación, platillo terminado y cliente comiendo",
    "s": [
      "Pon el celular vertical y graba con buena luz, de preferencia de día cerca de una ventana o con la luz de tu cocina prendida.",
      "Toma 1, unos 5 segundos: las manos preparando (la tortilla en el comal, el queso que se derrite, la carne en la plancha).",
      "Toma 2, unos 5 segundos: el platillo terminado, de cerca, que se vea el vapor o la salsa.",
      "Toma 3, unos 5 segundos: alguien dándole la primera mordida o el plato llegando a la mesa.",
      "Une las tres tomas en la app de tu celular o en CapCut. Escribe en la pantalla una sola frase: el nombre del platillo y el precio.",
      "Los primeros 2 segundos son los más importantes: empieza con la toma más antojable."
    ],
    "e": "Empezar el video con tu logo o la fachada. La gente se va antes de ver la comida.",
    "d": [
      "Tienes un video vertical de unos 15 segundos",
      "Los primeros segundos enseñan comida",
      "Tiene una sola frase escrita"
    ]
  },
  "A dónde llega el mensaje": {
    "m": 20,
    "img": "La sección de identidad con la página de Facebook y el aviso de a dónde llegan los mensajes",
    "s": [
      "En el conjunto de anuncios, en Conversión, escoge el destino de los mensajes. Destino automático deja que Meta escoja; Destino manual te deja escoger WhatsApp, Messenger o Instagram.",
      "Si contestas por WhatsApp, escoge manual y deja solo WhatsApp. Antes tienes que conectar tu número en el portafolio.",
      "En el anuncio, en Identidad, revisa que sea la página de tu negocio: ahí te avisa a dónde irán los mensajes.",
      "Más abajo, en Conversaciones, puedes poner un saludo y preguntas rápidas como \"¿Cuál es su dirección?\" o \"¿Qué hay hoy?\". Escríbelas como hablas tú.",
      "Deja listas tus respuestas guardadas en WhatsApp Business: menú, precios y ubicación."
    ],
    "e": "Mandar los mensajes a Messenger cuando tú solo revisas WhatsApp. La gente escribe, nadie contesta y se va.",
    "d": [
      "Los mensajes llegan a la app que tú revisas",
      "La página del anuncio es la de tu negocio",
      "Tu saludo y tus preguntas rápidas suenan como tú"
    ],
    "capturas": [
      {
        "src": "/metaads/16.webp",
        "pie": "Identidad: la página que va a contestar los mensajes del anuncio."
      },
      {
        "src": "/metaads/19.webp",
        "pie": "Conversaciones: el saludo y las preguntas rápidas que ve la persona al escribirte. Puedes cambiarlas."
      }
    ],
    "capturadasEl": "17 dic 2026"
  },
  "Revisa antes de publicar y qué hacer si te lo rechazan": {
    "m": 15,
    "img": "La vista previa del anuncio en varias ubicaciones",
    "s": [
      "Antes de publicar, prende la Vista previa del anuncio y revisa cómo se ve en cada lugar: Feed, Historias y Reels.",
      "Revisa la ortografía, el precio y el horario. Un precio equivocado en un anuncio genera enojos.",
      "Cuando le das Publicar, Meta revisa el anuncio. Normalmente tarda poco, pero puede tardar más.",
      "Si te lo rechazan, Meta te dice por qué. Los motivos más comunes: textos que prometen cosas exageradas, fotos con mucho texto encima o temas de alcohol sin edad mínima.",
      "Corrige lo que te dice y vuelve a mandarlo. Si crees que es un error, puedes pedir otra revisión desde el aviso."
    ],
    "e": "Publicar sin ver la vista previa. Muchas veces el texto queda cortado o la foto mal recortada en Historias.",
    "d": [
      "Revisaste la vista previa en todas tus ubicaciones",
      "Sabes dónde ver el motivo si te lo rechazan"
    ]
  },
  "Lee tus resultados": {
    "m": 20,
    "img": "La tabla de resultados con las columnas de rendimiento",
    "s": [
      "En la tabla, toca el botón de Columnas y escoge Rendimiento. Es la vista más sencilla.",
      "Resultados: cuántas veces pasó lo que pediste. Si tu objetivo son mensajes, son las conversaciones que empezaron.",
      "Costo por resultado: cuánto te costó cada mensaje. Es el número más importante.",
      "Alcance: cuántas personas distintas vieron el anuncio. Impresiones: cuántas veces se vio en total.",
      "Frecuencia (impresiones entre alcance): cuántas veces lo vio cada persona. Si sube mucho, la gente ya se cansó de verlo.",
      "CTR: de cada 100 personas que lo ven, cuántas le tocan. Si es bajo, cambia la foto o el video."
    ],
    "e": "Fijarte solo en cuánta gente lo vio. Lo que importa es cuánto te cuesta cada mensaje y cada cliente.",
    "d": [
      "Sabes dónde cambiar las columnas",
      "Anotaste tu costo por resultado",
      "Sabes qué significa frecuencia"
    ],
    "x": {
      "t": "Ejemplo: cómo se calculan las columnas",
      "r": [
        [
          "Importe gastado",
          "$490"
        ],
        [
          "Resultados (mensajes)",
          "28"
        ],
        [
          "Costo por resultado: $490 entre 28",
          "$17.50"
        ],
        [
          "Impresiones 6,000 entre alcance 2,500",
          "Frecuencia 2.4"
        ]
      ],
      "n": "Números de ejemplo para practicar la cuenta. Tu panel hace estas divisiones solo; lo importante es que sepas qué significan."
    },
    "capturas": [
      {
        "src": "/metaads/20.webp",
        "pie": "El botón de Columnas: Rendimiento es la vista más sencilla para empezar."
      },
      {
        "src": "/metaads/21.webp",
        "pie": "Resultados, costo por resultado y presupuesto en la tabla."
      }
    ],
    "capturadasEl": "17 dic 2026"
  },
  "La fase de aprendizaje": {
    "m": 15,
    "img": "La columna de entrega mostrando que el conjunto está en aprendizaje",
    "s": [
      "Cuando publicas, en la columna Entrega puede aparecer \"Aprendizaje\". Significa que Meta todavía está buscando a quién le funciona.",
      "Durante esos días los resultados suben y bajan. Es normal.",
      "Evita cambios grandes: cambiar el público, la ubicación, el objetivo o subir mucho el presupuesto lo hace empezar otra vez.",
      "Sí puedes apagarlo si algo está mal (un precio equivocado) o si no hay quien conteste.",
      "Si se queda en \"Aprendizaje limitado\", casi siempre es porque le falta presupuesto o la zona es muy chica para tu objetivo."
    ],
    "e": "Cambiar el anuncio al segundo día porque llegaron pocos mensajes. Le borras lo que ya había aprendido.",
    "d": [
      "Sabes qué significa Aprendizaje en la columna Entrega",
      "Tienes marcado cuándo vas a revisar"
    ]
  },
  "Prueba A/B: compara dos versiones": {
    "m": 20,
    "img": "Dos versiones de un anuncio lado a lado: misma foto, distinto texto",
    "s": [
      "Haz un segundo anuncio dentro del mismo conjunto, igual al primero, pero cambia una sola cosa: la foto, el video o el texto.",
      "Si cambias varias cosas a la vez, no vas a saber cuál hizo la diferencia.",
      "Déjalos correr juntos unos 5 a 7 días.",
      "Compara el costo por resultado: gana el que te dé mensajes más baratos.",
      "Apaga el que perdió y haz una nueva versión para competir contra el ganador. Así tu anuncio mejora cada semana.",
      "Meta también tiene el botón Test A/B para pruebas más formales, por ejemplo para comparar ubicaciones o públicos."
    ],
    "e": "Comparar dos anuncios que son totalmente distintos. Uno gana, pero no aprendes por qué.",
    "d": [
      "Tienes dos versiones que cambian en una sola cosa",
      "Sabes que gana el de menor costo por resultado"
    ]
  },
  "Escala sin romper lo que funciona": {
    "m": 15,
    "img": "El campo de presupuesto diario subiendo poco a poco",
    "s": [
      "Antes de subir, revisa tu libreta: ¿cuánto te cuesta cada cliente que sí compra? Si te deja ganancia, ya puedes crecer.",
      "Sube el presupuesto diario poco a poco, por ejemplo una quinta parte cada 3 o 4 días.",
      "Si lo duplicas de un día para otro, Meta puede volver a aprender y el costo sube.",
      "Otra forma de crecer: duplica el conjunto de anuncios y prueba otra zona cercana u otro horario.",
      "Si al subir el costo por cliente se dispara, regresa al presupuesto anterior."
    ],
    "e": "Duplicar el presupuesto de golpe porque \"ya funciona\". Muchas veces deja de funcionar justo por eso.",
    "d": [
      "Sabes cuánto te cuesta cada cliente real",
      "Subes el presupuesto poco a poco"
    ],
    "x": {
      "t": "Ejemplo: subir una quinta parte cada pocos días",
      "r": [
        [
          "Semana 1",
          "$100 al día"
        ],
        [
          "Subes una quinta parte: $100 + $20",
          "$120 al día"
        ],
        [
          "Otra quinta parte: $120 + $24",
          "$144 al día"
        ]
      ],
      "n": "Una forma ordenada de subir. Revisa el costo por cliente en cada escalón antes de subir otra vez."
    }
  },
  "Vuelve a buscar a quien ya te escribió": {
    "m": 20,
    "img": "Un anuncio de recordatorio dirigido a personas que ya escribieron",
    "s": [
      "Retargeting quiere decir enseñarle anuncios a gente que ya tuvo contacto contigo: te escribió, vio tus videos o te sigue.",
      "Usa el público personalizado que hiciste (\"Me escribieron - 90 días\") en un conjunto de anuncios aparte, con un presupuesto chico.",
      "Ponle un mensaje distinto: \"¿Ya probaste nuestro nuevo platillo?\" o una oferta para la segunda visita.",
      "Excluye este público de tu anuncio principal para no pagar dos veces por la misma gente.",
      "Cuida la frecuencia: si la misma persona ve tu anuncio muchísimas veces, se cansa."
    ],
    "e": "Enseñarle el mismo anuncio a la misma gente una y otra vez. Ya lo vieron: cámbiales el mensaje.",
    "d": [
      "Tienes un conjunto de anuncios para gente que ya te escribió",
      "Le pusiste un mensaje distinto al del anuncio principal"
    ]
  },
  "Tu reporte del mes: cuánto te costó cada cliente": {
    "m": 30,
    "img": "Una hoja con el reporte mensual: gasto, mensajes, clientes, ventas y costo por cliente",
    "s": [
      "En el Administrador de anuncios cambia las fechas a \"Mes pasado\" y anota el importe gastado y los resultados.",
      "En tu libreta suma cuántos de esos mensajes terminaron en venta y cuánto vendieron.",
      "Divide el gasto entre los clientes: ese es tu costo por cliente real.",
      "Compáralo con lo que te deja cada cliente. Si te deja más de lo que te cuesta, sigue y crece. Si te deja menos, cambia el anuncio o la oferta.",
      "Escribe una sola decisión para el mes siguiente: qué apagas, qué subes y qué pruebas."
    ],
    "e": "Medir solo lo que dice Meta. Meta te dice mensajes; las ventas las sabes tú.",
    "d": [
      "Tienes el gasto y los resultados del mes",
      "Calculaste tu costo por cliente real",
      "Escribiste una decisión para el siguiente mes"
    ],
    "x": {
      "t": "Ejemplo: tu reporte del mes",
      "r": [
        [
          "Gasto en anuncios del mes",
          "$3,000"
        ],
        [
          "Mensajes recibidos (lo dice Meta)",
          "150"
        ],
        [
          "Clientes que compraron (tu libreta)",
          "45"
        ],
        [
          "Costo por cliente: $3,000 entre 45",
          "$66.67"
        ],
        [
          "Ticket promedio $180 × 45 clientes",
          "$8,100 en ventas"
        ]
      ],
      "n": "Números de ejemplo para que practiques la cuenta. Con tus datos reales sabrás si tus anuncios te dejan dinero."
    }
  },
  "Dibuja el recorrido de la comida": {
    "capturasTitulo": "Así se ve en una cocina de verdad",
    "capturas": [
      {
        "src": "https://images.unsplash.com/photo-1790156591172-ea5f8427bbbc?w=1200&q=80&auto=format&fit=crop",
        "pie": "Cocina con todo en línea: de un lado se prepara, del otro se cocina, y los carros de charolas quedan fuera del paso. Foto: Unsplash."
      },
      {
        "src": "https://images.pexels.com/photos/5490976/pexels-photo-5490976.jpeg?auto=compress&cs=tinysrgb&w=1200",
        "pie": "El pase con lámparas de calor: el último punto del recorrido, de donde sale la comida al cliente. Foto: Pexels."
      }
    ],
    "m": 30,
    "img": "Plano de una cocina con flechas que van de la entrada de mercancía al pase",
    "s": [
      "Anota las seis estaciones en orden: recibo, almacén (seco y frío), preparación, cocción, armado o emplatado, y pase al cliente.",
      "Acomódalas para que la comida avance siempre hacia adelante: lo crudo entra por un lado y lo listo sale por el otro, sin regresarse.",
      "La loza sucia y la basura hacen su propio camino: que no pasen por la preparación ni por el pase. La tarja de lavado va del lado contrario a donde sale la comida.",
      "Junta lo que se usa junto: la plancha cerca de la mesa fría donde están sus ingredientes, la freidora cerca del armado.",
      "Camina el recorrido con un pedido de tu platillo más vendido y cuenta los pasos. Cada paso que sobra se repite cientos de veces al día."
    ],
    "e": "Acomodar los equipos donde \"caben\" y no donde los pide el recorrido. Luego el cocinero cruza la cocina diez veces por pedido.",
    "d": [
      "La comida va de recibo a pase sin regresarse",
      "Lo sucio tiene su propio camino",
      "Contaste los pasos de tu platillo estrella"
    ],
    "x": {
      "t": "Ejemplo: los pasos de una orden de tacos",
      "r": [
        [
          "Cocina acomodada donde cupo",
          "22 pasos"
        ],
        [
          "Cocina con recorrido hacia adelante",
          "8 pasos"
        ],
        [
          "Órdenes en un servicio de 3 horas",
          "150"
        ],
        [
          "Pasos ahorrados en ese servicio",
          "2,100"
        ]
      ],
      "n": "Son pasos que tu cocinero ya no camina y minutos que tu cliente ya no espera."
    }
  },
  "Mide tus pasillos": {
    "capturasTitulo": "Así se ve en una cocina de verdad",
    "capturas": [
      {
        "src": "https://images.unsplash.com/photo-1790156591731-09dbf6aee75a?w=1200&q=80&auto=format&fit=crop",
        "pie": "Pasillo de trabajo con mesas de un lado y refrigeradores del otro: ahí las puertas abiertas se comen el paso. Foto: Unsplash."
      }
    ],
    "m": 20,
    "img": "Dos cocineros cruzándose en un pasillo de cocina con la medida marcada en el piso",
    "s": [
      "Donde trabaja una sola persona, deja al menos 90 cm libres.",
      "Donde dos personas se cruzan con platos o charolas, deja 120 cm.",
      "Donde pasa un carrito, o se abren puertas de horno o de refrigerador hacia el pasillo, deja 150 cm.",
      "Mide con las puertas abiertas: una puerta de refrigerador puede comerse 60 cm del pasillo. Si al abrirla tapa el paso, cámbiala a cajones o muévela.",
      "Tampoco te pases: más de 150 cm entre la línea y la mesa de enfrente te obliga a dar pasos de más en cada plato."
    ],
    "e": "Medir el pasillo con todo cerrado y descubrir el día de la apertura que el refrigerador abierto bloquea la salida de la comida.",
    "d": [
      "Ningún pasillo de trabajo mide menos de 90 cm",
      "Donde se cruzan dos personas hay 120 cm",
      "Mediste con las puertas abiertas"
    ],
    "x": {
      "t": "Ejemplo: cuánto pasillo necesitas",
      "r": [
        [
          "Una persona trabajando",
          "90 cm"
        ],
        [
          "Dos personas que se cruzan",
          "120 cm"
        ],
        [
          "Carrito o puertas que abren al pasillo",
          "150 cm"
        ],
        [
          "Puerta de refrigerador abierta",
          "≈ 60 cm menos"
        ]
      ],
      "n": "Son medidas de trabajo cómodo y seguro. Si tu local no da, mejor una mesa menos que un pasillo donde chocan."
    }
  },
  "Elige tus mesas de trabajo": {
    "capturasTitulo": "Así se ve en una cocina de verdad",
    "capturas": [
      {
        "src": "https://images.pexels.com/photos/6375553/pexels-photo-6375553.jpeg?auto=compress&cs=tinysrgb&w=1200",
        "pie": "Mesa de acero inoxidable corrida, contra un muro de azulejo blanco. Foto: Pexels."
      }
    ],
    "m": 25,
    "img": "Mesa de trabajo de acero inoxidable con entrepaño abajo y salpicadero en la pared",
    "s": [
      "Pide mesas de acero inoxidable: no se pudren, no guardan bacterias y se lavan con agua y jabón. Nada de madera ni de formaica en la cocina.",
      "La altura cómoda para trabajar de pie está entre 85 y 95 cm. Si tu equipo es alto, sube las mesas con patas ajustables.",
      "El fondo más común es de 60 a 76 cm: más fondo no sirve, porque no alcanzas lo de atrás.",
      "Si la mesa va contra la pared, pídela con salpicadero (la pestaña de atrás) para que no se meta agua ni comida entre la mesa y el muro.",
      "Aprovecha abajo: un entrepaño para charolas y ollas, o una mesa fría o refrigerador bajo barra en vez de una mesa normal."
    ],
    "e": "Comprar la mesa más grande que cabe \"para que sobre\". Te come el pasillo y nadie usa el fondo de atrás.",
    "d": [
      "Todas tus mesas son de acero inoxidable",
      "Están entre 85 y 95 cm de alto",
      "Las que van contra el muro tienen salpicadero"
    ],
    "x": {
      "t": "Ejemplo: tus mesas",
      "r": [
        [
          "Mesa de preparación",
          "120 × 70 cm, con entrepaño"
        ],
        [
          "Mesa de armado junto al pase",
          "90 × 70 cm"
        ],
        [
          "Altura de trabajo",
          "90 cm"
        ],
        [
          "Material",
          "Acero inoxidable"
        ]
      ],
      "n": "Escribe para qué es cada mesa antes de comprarla: así no te sobran ni te faltan."
    }
  },
  "Planea tu campana": {
    "capturasTitulo": "Así se ve en una cocina de verdad",
    "capturas": [
      {
        "src": "https://images.unsplash.com/photo-1790156591384-dbb7c31b0062?w=1200&q=80&auto=format&fit=crop",
        "pie": "Campana corrida que cubre toda la línea de equipos y sobresale por los lados. Foto: Unsplash."
      },
      {
        "src": "https://images.pexels.com/photos/40197915/pexels-photo-40197915.jpeg?auto=compress&cs=tinysrgb&w=1200",
        "pie": "Cocinero bajo la campana: los filtros de laminillas se ven en la parte de arriba. Foto: Pexels."
      }
    ],
    "m": 30,
    "img": "Campana de acero inoxidable sobre una plancha, una estufa y una freidora",
    "s": [
      "Pon campana sobre todo equipo que saque grasa, humo o vapor: plancha, estufa, freidora, asador y horno.",
      "La campana debe sobresalir al menos 15 cm por cada lado abierto de los equipos. Suma el ancho de tus equipos y agrégale 30 cm.",
      "Pide filtros de grasa de laminillas de acero (de bafle) que se sacan para lavar. Lávalos cada semana: la grasa acumulada es la que se incendia.",
      "El ducto tiene que llevar el aire directo al exterior, por la ruta más corta y con el menor número de curvas.",
      "Pide al instalador que considere la entrada de aire de reposición: si sacas aire y no entra otro, la campana no jala y las puertas chiflan.",
      "Antes de instalar, pregunta en protección civil de tu municipio qué te van a revisar de la campana y del sistema contra incendio."
    ],
    "e": "Comprar la campana del tamaño exacto de la plancha. El humo de las orillas se escapa y la cocina se llena de grasa.",
    "d": [
      "Todos tus equipos de fuego quedan bajo la campana",
      "La campana sobresale 15 cm por lado",
      "Tienes día fijo para lavar filtros"
    ],
    "x": {
      "t": "Ejemplo: el ancho de tu campana",
      "r": [
        [
          "Plancha",
          "90 cm"
        ],
        [
          "Freidora",
          "40 cm"
        ],
        [
          "Estufa de 2 quemadores",
          "60 cm"
        ],
        [
          "Suma de equipos",
          "190 cm"
        ],
        [
          "Más 15 cm de cada lado",
          "+30 cm"
        ],
        [
          "Campana mínima",
          "220 cm"
        ]
      ],
      "n": "Redondea hacia arriba a la medida comercial más cercana: es mejor que sobre a que falte."
    }
  },
  "Acomoda freidoras y fuego sin accidentes": {
    "capturasTitulo": "Así se ve en una cocina de verdad",
    "capturas": [
      {
        "src": "https://images.pexels.com/photos/10648379/pexels-photo-10648379.jpeg?auto=compress&cs=tinysrgb&w=1200",
        "pie": "Freidora de acero con su canastilla: el aceite caliente siempre lejos del agua. Foto: Pexels."
      }
    ],
    "m": 25,
    "img": "Freidora separada de una estufa por una mampara de acero",
    "s": [
      "Nunca pongas la freidora junto a la tarja ni bajo una llave de agua: el agua que salpica al aceite lo hace explotar.",
      "Sepárala al menos 40 cm de cualquier quemador de flama abierta. Si no te cabe, pon entre las dos una mampara de acero de al menos 20 cm de alto.",
      "Deja unos 15 cm entre los equipos de fuego y el muro, para que no se caliente la pared y puedas limpiar detrás.",
      "Usa conexiones de gas flexibles y con llave de paso por equipo, para poder moverlos al limpiar sin desconectar todo.",
      "Ten cerca un extintor para fuego de aceite (clase K) y una tapa metálica para la freidora. Nunca se apaga aceite con agua."
    ],
    "e": "Poner la freidora junto a la tarja porque \"ahí estaba la toma\". Es el accidente de cocina más grave y el más fácil de evitar.",
    "d": [
      "Tu freidora no tiene agua ni flama a un lado",
      "Tus equipos de fuego tienen espacio para limpiar atrás",
      "Tienes extintor para aceite cerca"
    ],
    "x": {
      "t": "Ejemplo: tu línea caliente de izquierda a derecha",
      "r": [
        [
          "Mesa fría",
          "ingredientes a la mano"
        ],
        [
          "Plancha",
          "90 cm"
        ],
        [
          "Mampara de acero",
          "20 cm de alto"
        ],
        [
          "Estufa",
          "flama abierta"
        ],
        [
          "Separación a la freidora",
          "40 cm o mampara"
        ],
        [
          "Freidora",
          "lejos de la tarja"
        ]
      ],
      "n": "El orden cambia según tu menú, pero el aceite siempre va lejos del agua y de la flama."
    }
  },
  "Conoce los equipos de refrigeración": {
    "capturasTitulo": "Así se ve en una cocina de verdad",
    "capturas": [
      {
        "src": "https://images.pexels.com/photos/33685474/pexels-photo-33685474.jpeg?auto=compress&cs=tinysrgb&w=1200",
        "pie": "Refrigeradores verticales de acero en una cocina de restaurante, con muro y piso de azulejo. Foto: Pexels."
      }
    ],
    "m": 30,
    "img": "Refrigerador vertical, refrigerador bajo barra, mesa fría y congelador horizontal lado a lado",
    "s": [
      "Refrigerador vertical de una o dos puertas: para el reabasto del día. Va fuera de la línea caliente, porque el calor lo hace trabajar de más.",
      "Refrigerador bajo barra: cabe debajo de una mesa y te da frío donde trabajas sin quitar espacio de mesa.",
      "Mesa fría o mesa de preparación refrigerada: arriba lleva recipientes con los ingredientes de la línea y abajo puertas o cajones fríos.",
      "Base refrigerada bajo plancha: un cajón frío que va debajo de la plancha o el asador, con la carne cruda justo donde se cocina.",
      "Congelador horizontal (de cofre): guarda más y gasta menos que uno vertical, pero ocupa piso y hay que agacharse.",
      "Cámara de refrigeración: solo si mueves mucho volumen. Para un local chico casi siempre conviene más un buen vertical y una mesa fría.",
      "Mantén lo refrigerado a 4 °C o menos (la NOM-251 pone el máximo en 7 °C) y lo congelado a -18 °C. Pon termómetro en cada equipo."
    ],
    "e": "Comprar un solo refrigerador enorme lejos de la línea. El cocinero camina a él en cada orden y la puerta pasa todo el día abierta.",
    "d": [
      "Cada cosa fría tiene su equipo",
      "Ningún refrigerador vertical está junto a la plancha",
      "Cada equipo tiene su termómetro"
    ],
    "x": {
      "t": "Ejemplo: el frío de una taquería chica",
      "r": [
        [
          "Mesa fría de la línea",
          "verdura, salsas, carnes del turno"
        ],
        [
          "Base refrigerada bajo plancha",
          "carne cruda del turno"
        ],
        [
          "Refrigerador vertical",
          "reabasto del día"
        ],
        [
          "Congelador horizontal",
          "compras de la semana"
        ]
      ],
      "n": "Así el cocinero no sale de la línea durante el servicio: el reabasto se hace una o dos veces por turno."
    }
  },
  "Ahorra espacio con mesas frías": {
    "capturasTitulo": "Así se ve en una cocina de verdad",
    "capturas": [
      {
        "src": "https://images.unsplash.com/photo-1564936281440-2c36f57db305?w=1200&q=80&auto=format&fit=crop",
        "pie": "Mesa de preparación con recipientes de ingredientes al frente: todo a la mano en la línea. Foto: Unsplash."
      },
      {
        "src": "https://images.unsplash.com/photo-1785272161537-5e326bea2f59?w=1200&q=80&auto=format&fit=crop",
        "pie": "Recipientes de acero (insertos) como los que van arriba de una mesa fría. Foto: Unsplash."
      }
    ],
    "m": 25,
    "img": "Mesa fría con recipientes de ingredientes arriba y puertas refrigeradas abajo",
    "s": [
      "Arriba van los recipientes con lo que se usa en cada orden: verdura picada, salsas, quesos, proteína ya porcionada.",
      "Abajo va el respaldo del turno: lo mismo de arriba, listo para rellenar sin salir de la línea.",
      "Escoge el largo por el número de recipientes que usas, no por el espacio libre: cuenta tus ingredientes antes de comprar.",
      "Si el pasillo es angosto, pídela con cajones en vez de puertas: un cajón abierto estorba menos que una puerta.",
      "Tápala cuando no estés usando los recipientes y no la pongas pegada a la plancha: el calor la hace trabajar de más.",
      "Deja libre la rejilla del compresor: si se tapa con cajas o trapos, la mesa deja de enfriar."
    ],
    "e": "Seguir usando un refrigerador de casa al otro lado de la cocina y una mesa normal en la línea. Pierdes el espacio de los dos y caminas en cada orden.",
    "d": [
      "Sabes qué va arriba y qué va abajo",
      "La rejilla del compresor está libre",
      "Tu mesa fría no está pegada al fuego"
    ],
    "x": {
      "t": "Ejemplo: mesa fría contra mesa más refrigerador",
      "r": [
        [
          "Mesa normal + refrigerador vertical",
          "2 equipos, 2 lugares"
        ],
        [
          "Mesa fría",
          "1 equipo, 1 lugar"
        ],
        [
          "Viajes al refrigerador por turno",
          "de decenas a 1 o 2"
        ],
        [
          "Espacio que liberas",
          "el de un refrigerador"
        ]
      ],
      "n": "Ese espacio que liberas es el que tu pasillo necesitaba."
    }
  },
  "Arma tus estantes y tu almacén": {
    "capturasTitulo": "Así se ve en una cocina de verdad",
    "capturas": [
      {
        "src": "https://images.unsplash.com/photo-1674936693139-5b97e728714d?w=1200&q=80&auto=format&fit=crop",
        "pie": "Estantes de acero sobre la línea, con lo que se usa a cada rato a la mano. Foto: Unsplash."
      },
      {
        "src": "https://images.unsplash.com/photo-1682071308247-04c65c28bba5?w=1200&q=80&auto=format&fit=crop",
        "pie": "Carro de charolas de acero: guarda en vertical y se mueve a donde se necesita. Foto: Unsplash."
      }
    ],
    "m": 25,
    "img": "Estantes metálicos con cajas etiquetadas separadas del piso y de la pared",
    "s": [
      "Usa estantes de acero inoxidable o de metal con recubrimiento que no se oxide. Nada de madera.",
      "Nada en el piso: deja el primer entrepaño a unos 15 cm del suelo y separa los estantes de la pared para poder barrer y revisar plagas.",
      "Acomoda con primeras entradas, primeras salidas: lo nuevo atrás, lo viejo adelante, con etiqueta de fecha.",
      "En el refrigerador, lo crudo va abajo y lo listo para comer arriba, para que nada gotee sobre comida lista.",
      "Los químicos de limpieza van en un estante aparte, lejos de la comida y nunca arriba de ella.",
      "Deja en la línea un estante sobre la mesa o en la pared para lo que se usa a cada rato: platos, charolas, recipientes."
    ],
    "e": "Guardar las cajas de proveedor tal como llegan, en el piso. Traen tierra y plagas a tu cocina.",
    "d": [
      "No tienes nada en el piso",
      "Todo está etiquetado con fecha",
      "Los químicos están separados de la comida"
    ]
  },
  "Elige el piso correcto": {
    "capturasTitulo": "Así se ve en una cocina de verdad",
    "capturas": [
      {
        "src": "https://images.unsplash.com/photo-1790156591172-ea5f8427bbbc?w=1200&q=80&auto=format&fit=crop",
        "pie": "Piso claro, liso y lavable, con los equipos sobre patas para poder limpiar debajo. Foto: Unsplash."
      }
    ],
    "m": 25,
    "img": "Piso de loseta antiderrapante con coladera y media caña en la unión con el muro",
    "s": [
      "Pide piso antiderrapante y de alto tráfico: loseta o porcelanato con acabado antiderrapante, o concreto con recubrimiento epóxico. Nada de piso pulido brillante.",
      "Que sea impermeable y liso al tacto, sin poros donde se meta grasa.",
      "Pide al albañil que le dé pendiente hacia las coladeras, para que el agua no se quede encharcada.",
      "Pon coladeras con rejilla en la zona de lavado y en la línea, y trampa de grasa antes de que el agua salga al drenaje.",
      "Pide curva sanitaria (media caña) en la unión del piso con el muro: es una esquina redondeada donde no se junta mugre."
    ],
    "e": "Poner el mismo piso brillante del comedor en la cocina \"para que se vea bonito\". Con agua y grasa se vuelve pista de patinaje.",
    "d": [
      "Tu piso es antiderrapante",
      "El agua escurre hacia una coladera",
      "Tienes trampa de grasa"
    ]
  },
  "Muros y techo: azulejo blanco brillante": {
    "capturasTitulo": "Así se ve en una cocina de verdad",
    "capturas": [
      {
        "src": "https://images.unsplash.com/photo-1781445781804-dff17e05bd53?w=1200&q=80&auto=format&fit=crop",
        "pie": "Azulejo blanco brillante con junta delgada: liso, lavable y la mancha se ve. Foto: Unsplash."
      },
      {
        "src": "https://images.pexels.com/photos/6375553/pexels-photo-6375553.jpeg?auto=compress&cs=tinysrgb&w=1200",
        "pie": "Azulejo blanco en el muro detrás de la línea de trabajo. Foto: Pexels."
      }
    ],
    "m": 25,
    "img": "Muro de cocina con azulejo blanco brillante del piso al techo",
    "s": [
      "Recubre los muros de la cocina con azulejo blanco brillante: es liso, no absorbe grasa y se lava con agua y jabón.",
      "Ponlo del piso al techo, o por lo menos hasta donde salpica (unos 2 m). Detrás de la línea caliente y la tarja, siempre completo.",
      "Pide junta delgada y boquilla epóxica o resistente a la grasa: la boquilla común se mancha y se abre.",
      "Blanco y brillante no es por gusto: la mancha se ve el mismo día y se limpia el mismo día.",
      "El techo debe ser liso, lavable y sin partes que se desprendan sobre la comida.",
      "Las lámparas llevan cubierta o protección, para que si un foco se rompe no caiga vidrio en la comida. Buena luz blanca sobre cada mesa."
    ],
    "e": "Pintar los muros con pintura de casa. La grasa se pega, la pintura se descarapela y cae en la comida.",
    "d": [
      "Tus muros son de azulejo lavable",
      "Detrás de la línea y la tarja está completo",
      "Tus lámparas tienen protección"
    ]
  },
  "Planea tarjas, lavado y lavamanos": {
    "capturasTitulo": "Así se ve en una cocina de verdad",
    "capturas": [
      {
        "src": "https://images.unsplash.com/photo-1671656200343-d2a322492223?w=1200&q=80&auto=format&fit=crop",
        "pie": "Tarja de acero para loza y, a un lado, un lavamanos aparte solo para manos. Foto: Unsplash."
      }
    ],
    "m": 25,
    "img": "Tarja de tres tinas con escurridor y lavamanos aparte con jabón",
    "s": [
      "Pon una tarja de tres tinas para la loza: lavar, enjuagar y desinfectar, con escurridor a un lado.",
      "Pon un lavamanos solo para manos, cerca de la línea, con jabón y toallas desechables. Si está lejos, nadie se va a lavar.",
      "La zona de lavado va del lado contrario al pase, para que lo sucio no cruce con lo que sale.",
      "Deja espacio para la loza sucia que llega y otro para la limpia que sale: que no se junten.",
      "Pon bote de basura con tapa de pedal en cada estación, para tirar sin tocar con las manos."
    ],
    "e": "Lavarse las manos en la tarja de la loza. Ahí hay restos de comida y grasa: las manos salen más sucias.",
    "d": [
      "Tienes tarja de tres tinas",
      "Tienes lavamanos aparte cerca de la línea",
      "Lo sucio no cruza con lo limpio"
    ]
  },
  "Arma tu plano a escala": {
    "capturasTitulo": "Así se ve en una cocina de verdad",
    "capturas": [
      {
        "src": "https://images.unsplash.com/photo-1735795798441-89cb505e1970?w=1200&q=80&auto=format&fit=crop",
        "pie": "Plano de un local dibujado a escala: primero en papel, luego se compra. Foto: Unsplash."
      }
    ],
    "m": 40,
    "img": "Plano de cocina a escala en papel cuadriculado con equipos y medidas",
    "s": [
      "Mide tu local: largo, ancho, alto, puertas, ventanas, columnas, y dónde están el gas, el agua, el drenaje y los contactos.",
      "Dibuja en papel cuadriculado: cada cuadro es 25 cm. Un local de 4 × 3 m queda en 16 × 12 cuadros.",
      "Pide a cada proveedor la medida real de cada equipo: ancho, fondo, alto y cuánto mide con la puerta abierta.",
      "Acomoda los equipos siguiendo tu recorrido y revisa todos tus pasillos con las puertas abiertas.",
      "Marca dónde lleva gas, agua, drenaje y contacto cada equipo, y si el contacto es de 127 o 220 volts.",
      "Antes de comprar, pinta los equipos en el piso con cinta y camina tu platillo más vendido. Ahí se ve lo que el papel no enseña."
    ],
    "e": "Comprar los equipos y luego ver dónde caben. Siempre falta un pasillo o sobra un equipo.",
    "d": [
      "Tienes tu plano a escala",
      "Cada equipo tiene sus medidas reales",
      "Caminaste el recorrido marcado en el piso"
    ],
    "x": {
      "t": "Ejemplo: tu plano en papel cuadriculado",
      "r": [
        [
          "Escala",
          "1 cuadro = 25 cm"
        ],
        [
          "Cocina de 4 × 3 m",
          "16 × 12 cuadros"
        ],
        [
          "Plancha de 90 × 70 cm",
          "3.6 × 2.8 cuadros"
        ],
        [
          "Pasillo de 120 cm",
          "4.8 cuadros"
        ]
      ],
      "n": "Con la escala fija, cualquier cosa que dibujes te dice si cabe o no."
    }
  },
  "¿Cómo comprar café en mayoreo?": {
    "m": 60,
    "img": "Bolsas de café en grano de dos tostadores, lado a lado, con sus etiquetas",
    "s": [
      "Busca al menos dos tostadores o distribuidores de tu ciudad y pide su lista de precios por kilo.",
      "Pide una muestra de cada uno y prepara el mismo café con los dos para comparar el sabor.",
      "Pregunta la fecha de tostado, cada cuánto entregan y cuál es el pedido mínimo.",
      "Elige uno principal y deja otro de respaldo por si un día te falla."
    ],
    "e": "Comprar el café más barato sin probarlo. Si cambia de sabor cada semana, tu cliente lo nota antes que tú.",
    "d": [
      "Tienes precio por kilo de dos proveedores",
      "Probaste las dos muestras con la misma receta"
    ]
  },
  "¿Cómo revisar tu máquina de espresso?": {
    "m": 45,
    "img": "Máquina de espresso con el manómetro a la vista y una taza debajo del grupo",
    "s": [
      "Pide verla funcionando: que saque varios cafés seguidos, no solo uno.",
      "Revisa el manómetro de presión y que el agua salga caliente y pareja.",
      "Busca fugas, sarro y empaques gastados alrededor de los grupos y la vaporera.",
      "Pregunta quién le da servicio en tu ciudad y si consigues refacciones."
    ],
    "e": "Comprar una máquina usada sin verla trabajar. Si nadie le da servicio cerca, una pieza rota te deja días sin vender café.",
    "d": [
      "Tienes tu lista de revisión escrita",
      "Sabes quién le da servicio a esa máquina en tu ciudad"
    ]
  },
  "¿Cómo tener pan casero en tu cafetería?": {
    "m": 40,
    "img": "Charola con tres tipos de pan recién horneado junto a una taza de café",
    "s": [
      "Elige tres panes que vayan con tus bebidas y que tu cliente ya conozca.",
      "Para cada uno decide: hacerlo tú, comprarlo a una panadería o comprarlo congelado y hornearlo.",
      "Si lo haces tú, calcula cuánto tiempo y equipo te pide cada mañana.",
      "Empieza con poca cantidad y anota cuánto sobra cada día."
    ],
    "e": "Hornear de más para que la vitrina se vea llena. El pan que sobra al cierre es dinero que ya gastaste.",
    "d": [
      "Elegiste tus tres panes",
      "Sabes cómo vas a tener cada uno"
    ]
  },
  "¿Qué platillo deja más margen?": {
    "m": 60,
    "img": "Lista del menú con el costo y el precio escritos junto a cada producto",
    "s": [
      "Costea cada producto con todo: insumos, vaso o plato y desechables.",
      "Resta el costo al precio de venta: eso es lo que te deja cada uno.",
      "Ordena tus productos de lo que más deja a lo que menos.",
      "Pon los que más dejan en el lugar más visible de tu menú."
    ],
    "e": "Fijarte solo en lo que más se vende. Puedes vender mucho de algo que casi no te deja nada.",
    "d": [
      "Tienes costeados tus cinco productos principales",
      "Sabes cuál te deja más por venta"
    ]
  },
  "¿Por qué no puedes tener solo bebidas?": {
    "m": 30,
    "img": "Taza de café acompañada de un pan y un sándwich sobre la barra",
    "s": [
      "Piensa a qué horas llega tu cliente y qué se le antoja con su café.",
      "Elige dos cosas de comer que puedas preparar con tu equipo, sin cocina grande.",
      "Cuéstalas y ofrécelas juntas con la bebida."
    ],
    "e": "Llenar el menú de comida que pide cocina y personal que no tienes. Empieza con dos cosas sencillas.",
    "d": [
      "Elegiste dos cosas de comer",
      "Las puedes preparar con tu equipo"
    ]
  },
  "¿Cafetería de paso o para quedarse?": {
    "m": 20,
    "img": "Tres formatos de cafetería: ventanilla para llevar, barra con bancos y salón con mesas",
    "s": [
      "Para llevar: local chico, venta rápida y fila que avanza.",
      "Barra: pocos lugares, el cliente se queda un rato y platica contigo.",
      "Con mesas: más renta y más personal, pero el cliente se queda y pide más.",
      "Elige el que tu cliente necesita y tu dinero aguanta."
    ],
    "e": "Rentar un local grande con mesas cuando tu cliente va de paso. Pagas metros que nadie usa.",
    "d": [
      "Elegiste tu formato",
      "Escribiste por qué tu cliente lo prefiere"
    ]
  },
  "¿Quién va a ser tu cliente de todos los días?": {
    "m": 20,
    "img": "Personas de distintas edades formadas en la barra de una cafetería",
    "s": [
      "Piensa quién pasa por tu zona: trabaja, estudia, vive o pasea ahí.",
      "Anota a qué hora pasa y cuánto tiempo tiene.",
      "Calcula cuánto puede gastar en un café y en algo de comer."
    ],
    "e": "Querer venderle a todo el mundo. Si no sabes quién es tu cliente, tu menú y tus precios no le hablan a nadie.",
    "d": [
      "Describiste a tu cliente en tres líneas",
      "Sabes a qué hora llega"
    ]
  },
  "¿Café de especialidad o café tradicional?": {
    "m": 30,
    "img": "Dos tazas: un café de olla y un espresso servido con arte latte",
    "s": [
      "El tradicional se vende por costumbre: café de olla, americano, con leche.",
      "El de especialidad cuida el origen, el tostado y la preparación, y se cobra más.",
      "Elige el que va con tu cliente y con lo que puede pagar.",
      "Escribe en tu menú, en palabras sencillas, qué hace especial a tu café."
    ],
    "e": "Cobrar precio de especialidad sin explicar por qué. Si el cliente no entiende la diferencia, solo ve un café caro.",
    "d": [
      "Decidiste qué tipo de café vas a servir",
      "Tu menú explica qué lo hace especial"
    ]
  },
  "¿Qué hace diferente a tu cafetería?": {
    "m": 20,
    "img": "Fachada de una cafetería con un letrero que dice lo que la hace única",
    "s": [
      "Visita las cafeterías de tu zona y anota qué ofrece cada una.",
      "Busca lo que nadie hace bien: un pan, un horario, una bebida o el trato.",
      "Escríbelo en una frase corta que tu cliente pueda repetir."
    ],
    "e": "Decir que tu diferencia es «buen café y buen servicio». Eso lo dicen todos; necesitas algo que se vea.",
    "d": [
      "Visitaste las cafeterías de tu zona",
      "Completaste tu frase"
    ]
  },
  "¿Dónde poner tu cafetería?": {
    "m": 90,
    "img": "Banqueta frente a un local en renta con gente pasando por la mañana",
    "s": [
      "Párate frente al local a la hora en que venderías más café.",
      "Cuenta cuántas personas pasan en una hora y hacia dónde van.",
      "Fíjate si hay oficinas, escuelas o paradas de transporte cerca.",
      "Repite la cuenta otro día y en la tarde antes de decidir."
    ],
    "e": "Elegir el local porque la renta es barata. Si no pasa nadie a la hora del café, lo barato sale caro.",
    "d": [
      "Contaste la gente en tu hora fuerte",
      "Lo revisaste en dos días distintos"
    ]
  },
  "¿Qué tacos te conviene vender?": {
    "m": 30,
    "img": "Mostrador de taquería con trompo, plancha y cazuelas de guisado",
    "s": [
      "Haz la lista de los tacos que te gustaría vender: pastor, bistec, guisados, carnitas o birria.",
      "Para cada uno anota qué equipo pide: trompo, plancha, comal, cazo o vaporera.",
      "Anota también en qué horario se vende más cada uno en tu zona.",
      "Quédate con los que comparten equipo y horario: así compras menos y trabajas más rápido."
    ],
    "e": "Querer vender de todo desde el primer día. Cada tipo de taco suma equipo, compras y merma.",
    "d": [
      "Elegiste los tacos que vas a vender",
      "Sabes qué equipo necesita cada uno"
    ]
  },
  "¿Cuántos tacos salen de un kilo de carne?": {
    "m": 40,
    "img": "Báscula de cocina con carne cruda junto a la misma carne ya cocida",
    "s": [
      "Pesa un kilo de carne cruda tal como te la entregan.",
      "Límpiala y cocínala como la vas a servir.",
      "Pésala otra vez: eso es lo que de verdad puedes servir.",
      "Divide ese peso entre los gramos que lleva cada taco: así sabes cuántos tacos salen."
    ],
    "e": "Calcular tus tacos con el peso crudo. La carne pierde peso al limpiarla y cocinarla, y esa diferencia también la pagaste.",
    "d": [
      "Pesaste la carne cruda y cocida",
      "Sabes cuántos tacos te salen por kilo"
    ]
  },
  "¿Cómo evitar regalar carne sin darte cuenta?": {
    "m": 30,
    "img": "Taquero sirviendo carne con una cuchara medidora junto a una báscula",
    "s": [
      "Decide cuántos gramos lleva cada taco.",
      "Elige una cuchara o pinza que siempre sirva esa cantidad.",
      "Pesa diez tacos servidos y revisa si se cumple.",
      "Repite la revisión una vez por semana, sobre todo si cambia quién sirve."
    ],
    "e": "Dejar que cada quien sirva a ojo. Unos gramos de más en cada taco, todos los días, se vuelven dinero perdido.",
    "d": [
      "Definiste los gramos por taco",
      "Pesaste diez tacos servidos"
    ]
  },
  "¿Puesto, cochera o local?": {
    "m": 45,
    "img": "Tres opciones lado a lado: un puesto en la banqueta, una cochera y un local con cortina",
    "s": [
      "Puesto: lo más barato para empezar, pero depende de tu permiso y del clima.",
      "Cochera: usas tu casa, sin renta, pero con menos paso de gente.",
      "Local: más visible y cómodo, pero con renta, depósito y arreglos desde el primer día.",
      "Anota cuánto te cuesta empezar en cada uno y elige el que puedes pagar sin pedir prestado."
    ],
    "e": "Rentar local antes de probar que tus tacos se venden. La renta se paga aunque no vendas.",
    "d": [
      "Comparaste los tres formatos",
      "Elegiste el que puedes pagar sin pedir prestado"
    ]
  },
  "¿Cuántos tacos necesitas vender al día?": {
    "m": 40,
    "img": "Libreta con la cuenta de gastos del mes y la meta de tacos del día",
    "s": [
      "Suma tus gastos fijos del mes en Mis números: renta, gas, luz, sueldos.",
      "Calcula cuánto te deja cada taco: precio menos lo que te cuesta.",
      "Divide tus gastos fijos entre lo que te deja cada taco: es tu punto de equilibrio del mes.",
      "Divídelo entre los días que abres: esa es tu meta diaria."
    ],
    "e": "Abrir sin una meta diaria. Sin ella no sabes si un día fue bueno ni si tu taquería se paga sola.",
    "d": [
      "Calculaste tu punto de equilibrio",
      "Tienes tu meta de tacos por día"
    ]
  },
  "¿Taquería de mañana, de comida o de noche?": {
    "m": 20,
    "img": "Tres escenas de taquería: desayuno, mediodía y noche",
    "s": [
      "De mañana: tacos de canasta y guisados para quien va a trabajar.",
      "De comida: guisados y tacos para quien come rápido a mediodía.",
      "De noche: pastor y plancha para familias, amigos y salidas.",
      "Elige el horario en que tu zona tiene más gente con antojo de tacos."
    ],
    "e": "Abrir todo el día desde el inicio. Pagas gas, luz y gente en horas en que casi no vendes.",
    "d": [
      "Elegiste tu horario",
      "Sabes qué cliente pasa a esa hora"
    ]
  },
  "¿Quién va a ser tu cliente?": {
    "m": 20,
    "img": "Clientes en una taquería: trabajadores, una familia y un grupo de amigos",
    "s": [
      "Observa quién pasa por tu zona a la hora que vas a abrir.",
      "Anota qué busca: comer rápido, salir en familia o algo después de la fiesta.",
      "Calcula cuánto gastaría en tu taquería y cuántos tacos pediría."
    ],
    "e": "Querer venderle a todos con lo mismo. Si no sabes quién es tu cliente, tu menú y tus precios no le hablan a nadie.",
    "d": [
      "Describiste a tu cliente más común",
      "Sabes cuánto gastaría"
    ]
  },
  "¿Qué hace especial a tus tacos?": {
    "m": 20,
    "img": "Salsas caseras en molcajete junto a tacos recién servidos",
    "s": [
      "Prueba los tacos de tu competencia y anota qué hacen bien y qué no.",
      "Busca tu diferencia: la salsa, la tortilla, la carne o la rapidez.",
      "Escríbela en una frase corta que tu cliente pueda repetir."
    ],
    "e": "Decir que tus tacos son «los más ricos». Eso lo dicen todos; necesitas algo que el cliente vea o pruebe.",
    "d": [
      "Probaste tacos de tu competencia",
      "Escribiste tu frase"
    ]
  },
  "¿Cómo escoger la ubicación de tu taquería?": {
    "m": 90,
    "img": "Esquina con mucha gente por la noche frente a un local disponible",
    "s": [
      "Ve a la zona a la hora en que abrirías, no a otra.",
      "Cuenta cuánta gente pasa en una hora y hacia dónde va.",
      "Fíjate si hay paradas, oficinas, escuelas o lugares de reunión cerca.",
      "Repite la cuenta otro día antes de decidir."
    ],
    "e": "Escoger el lugar porque es barato o porque te queda cerca. Si no pasa gente a tu hora, no vas a vender.",
    "d": [
      "Contaste la gente a tu hora de abrir",
      "Lo revisaste en dos días distintos"
    ]
  },
  "¿Qué tan cerca está tu competencia?": {
    "m": 60,
    "img": "Mapa de una colonia con tres taquerías marcadas",
    "s": [
      "Marca en un mapa las taquerías que hay a pocas cuadras.",
      "Visita tres y anota precios, horarios y qué piden más.",
      "Fíjate qué les falta: un horario, un taco o un servicio.",
      "Decide si te conviene abrir cerca, más lejos o con algo diferente."
    ],
    "e": "Abrir junto a una taquería con clientela fiel ofreciendo lo mismo. Te toca competir solo por precio.",
    "d": [
      "Visitaste tres taquerías cercanas",
      "Sabes qué les falta"
    ]
  },
  "¿Smash, clásica o artesanal?": {
    "m": 30,
    "img": "Tres hamburguesas lado a lado: smash delgada, clásica y artesanal alta",
    "s": [
      "Smash: carne delgada aplastada en la plancha, rápida de hacer.",
      "Clásica: medallón de grosor medio, la que más gente conoce.",
      "Artesanal: medallón grueso y pan especial; cuesta más y tarda más.",
      "Elige un estilo principal según tu cliente, tu equipo y la velocidad que necesitas."
    ],
    "e": "Mezclar los tres estilos sin plan. Cada uno pide tiempos y carnes distintos y complica tu cocina.",
    "d": [
      "Elegiste tu estilo principal",
      "Escribiste por qué tu cliente lo preferiría"
    ]
  },
  "¿Cómo comprar y porcionar la carne?": {
    "m": 45,
    "img": "Medallones de carne del mismo tamaño sobre una charola con báscula",
    "s": [
      "Decide el peso de tu medallón según tu estilo de hamburguesa.",
      "Cotiza la carne con dos proveedores y pregunta qué mezcla y qué tanta grasa tiene.",
      "Pesa y forma cada medallón igual, con báscula o con un molde.",
      "Guárdalos en frío, separados, y usa primero los más viejos."
    ],
    "e": "Formar los medallones a ojo. Si cada uno pesa distinto, tu costo y tu cocción cambian en cada hamburguesa.",
    "d": [
      "Definiste el peso de tu medallón",
      "Cotizaste la carne con dos proveedores"
    ]
  },
  "¿Cuántas hamburguesas saca tu plancha por hora?": {
    "m": 40,
    "img": "Plancha llena de medallones con un cronómetro al lado",
    "s": [
      "Cuenta cuántos medallones caben en tu plancha al mismo tiempo.",
      "Mide cuánto tarda una tanda desde que entra la carne hasta que sale.",
      "Haz la cuenta de cuántas tandas caben en una hora: esa es tu capacidad.",
      "Compárala con los pedidos que esperas en tu hora más fuerte."
    ],
    "e": "Abrir sin saber cuánto aguanta tu equipo. En hora pico los pedidos se atrasan y el cliente se va.",
    "d": [
      "Mediste tu capacidad por hora",
      "La comparaste con tu hora más fuerte"
    ]
  },
  "¿Qué combo te deja más dinero?": {
    "m": 45,
    "img": "Combo de hamburguesa con papas y refresco junto a una hamburguesa sola",
    "s": [
      "Costea en Mis números tu hamburguesa sola, con pan, carne, queso, verdura y empaque.",
      "Costea las papas y la bebida por separado.",
      "Suma el combo y compara lo que te deja contra la hamburguesa sola.",
      "Pon el combo que más te deja en el lugar más visible de tu menú."
    ],
    "e": "Poner precio al combo sin costearlo. A veces el descuento del combo se come lo que ganabas con las papas.",
    "d": [
      "Costeaste la hamburguesa sola y el combo",
      "Sabes cuál te deja más"
    ]
  },
  "¿Cómo llega bien una hamburguesa a domicilio?": {
    "m": 40,
    "img": "Hamburguesa en su caja con papas aparte, lista para entregar",
    "s": [
      "Prueba dos empaques: caja de cartón y envoltura de papel.",
      "Manda las papas aparte y con ventilación para que no se aguaden.",
      "Deja una hamburguesa veinte minutos en su empaque y revisa cómo queda.",
      "Costea en Mis números lo que te queda después de la comisión de la app."
    ],
    "e": "Usar el empaque más barato sin probarlo. Una hamburguesa aguada trae malas reseñas y no se vuelve a pedir.",
    "d": [
      "Probaste tu empaque con el tiempo de entrega",
      "Sabes lo que te queda después de la comisión"
    ]
  },
  "¿Hamburguesería en local, desde casa o en food truck?": {
    "m": 40,
    "img": "Tres formatos: una cocina de casa, un food truck y un local con mesas",
    "s": [
      "Desde casa: la inversión más baja; vendes por pedidos y redes.",
      "Food truck: te mueves a donde está la gente, pero pide permiso y equipo especial.",
      "Local: más visible y con mesas, pero con renta y gastos fijos desde el primer día.",
      "Compara lo que cuesta empezar en cada uno y elige con cuál puedes arrancar."
    ],
    "e": "Empezar con el formato más caro sin haber probado tus hamburguesas. Prueba primero con lo más chico que puedas.",
    "d": [
      "Comparaste los tres formatos",
      "Elegiste con cuál vas a empezar"
    ]
  },
  "¿Quién va a comer tus hamburguesas?": {
    "m": 20,
    "img": "Grupo de estudiantes y una familia comiendo hamburguesas",
    "s": [
      "Piensa quién vive, estudia o trabaja cerca de donde vas a vender.",
      "Anota a qué hora se le antoja una hamburguesa y con quién la come.",
      "Calcula cuánto pagaría por un combo."
    ],
    "e": "Hacer la hamburguesa que a ti te gusta sin pensar en quién la va a pagar.",
    "d": [
      "Describiste a tu cliente",
      "Sabes cuánto pagaría por un combo"
    ]
  },
  "¿Qué hace diferente a tu hamburguesa?": {
    "m": 20,
    "img": "Hamburguesa con una salsa de la casa escurriendo junto a la competencia",
    "s": [
      "Prueba las hamburguesas de tu competencia y anota qué hacen bien y qué no.",
      "Busca tu diferencia: el pan, la carne, una salsa de la casa o la presentación.",
      "Escríbela en una frase que se vea en tu menú y en tus fotos."
    ],
    "e": "Decir que tu hamburguesa es «la mejor». Eso lo dicen todos; necesitas algo que el cliente vea o pruebe.",
    "d": [
      "Probaste hamburguesas de tu competencia",
      "Escribiste tu frase"
    ]
  },
  "¿Cómo ponerle nombre a tus hamburguesas?": {
    "m": 20,
    "img": "Menú con nombres cortos y llamativos para cada hamburguesa",
    "s": [
      "Usa nombres cortos, fáciles de decir en voz alta.",
      "Que el nombre dé una pista de lo que lleva o de tu estilo.",
      "Evita nombres que se confundan entre sí o que nadie sepa pronunciar."
    ],
    "e": "Poner nombres largos o en otro idioma que tu cliente no sabe pronunciar. Si le da pena pedirla, pide otra cosa.",
    "d": [
      "Nombraste tus tres hamburguesas principales",
      "Se pueden decir en voz alta sin trabarse"
    ]
  },
  "¿Dónde te conviene vender hamburguesas?": {
    "m": 90,
    "img": "Calle con escuelas y gente por la noche frente a un local",
    "s": [
      "Ve a tu zona en la noche, que es cuando más se venden hamburguesas.",
      "Cuenta cuánta gente pasa en una hora y hacia dónde va.",
      "Fíjate si hay escuelas, gimnasios, oficinas o lugares de reunión cerca.",
      "Si vendes a domicilio, revisa hasta dónde llegas sin que se enfríe."
    ],
    "e": "Escoger el lugar solo por la renta. Si no pasa gente cuando se antoja una hamburguesa, no vas a vender.",
    "d": [
      "Contaste la gente en la noche",
      "Sabes hasta dónde puedes repartir"
    ]
  }
};

export const FALLBACK_LESSON: Lesson = {
  "m": 20,
  "s": [],
  "e": "",
  "d": []
};

export const getLesson = (title: string): Lesson => LESSONS[title] ?? FALLBACK_LESSON;
