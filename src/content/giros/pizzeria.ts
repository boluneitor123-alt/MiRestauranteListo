// Pizzería: lecciones 6 a 50 (las 5 primeras viven en certificacionesGiro.ts). En construcción.
import { leccion as L } from './leccion';

export const PIZZERIA = [
  // Concepto
  L('¿Pizzería para llevar, a domicilio o con mesas?', 'El formato decide tu local.', 'Una pizzería de reparto necesita poco espacio y mucha logística; una con mesas, lo contrario.', 'Elige tu formato y escribe por qué.'),
  L('¿Qué estilo de pizza vas a vender?', 'Delgada, gruesa, al sartén, de horno de leña.', 'El estilo decide tu horno, tu masa y tu precio.', 'Elige tu estilo y prueba cómo lo hace la competencia.'),
  L('¿Quién va a pedir tus pizzas?', 'Familias, estudiantes, reuniones.', 'La pizza se pide mucho para compartir; tu cliente define tus tamaños y promociones.', 'Describe a tu cliente y en qué ocasiones pide pizza.'),
  L('¿Qué hace diferente a tu pizza?', 'Masa, salsa, ingredientes o precio.', 'Competir con cadenas solo por precio es muy difícil para un negocio chico.', 'Escribe en una frase por qué alguien pediría tu pizza.'),
  L('¿Dónde poner tu pizzería?', 'Zona de reparto y de paso.', 'Si repartes, importa más cuántas casas tienes cerca que el paso de gente.', 'Marca en un mapa tu local y las colonias que alcanzas a repartir.'),
  // Masa e ingredientes
  L('¿Cómo hacer tu masa de pizza siempre igual?', 'Receta, temperatura y tiempo.', 'Una masa que cambia hace que tu pizza cambie, y el cliente lo nota.', 'Escribe tu receta de masa con gramos y tiempos.'),
  L('¿Cuánto tiempo fermentar tu masa?', 'Sabor y planeación.', 'La fermentación cambia sabor y textura, y obliga a preparar la masa con anticipación.', 'Decide tu tiempo de fermentación y planea a qué hora preparar la masa.'),
  L('¿Cómo porcionar las bolas de masa?', 'Mismo peso para cada tamaño.', 'Bolas de distinto peso dan pizzas de distinto tamaño y costo.', 'Define el peso de masa para cada tamaño y pésalas.'),
  L('¿Qué harina usar?', 'No todas sirven para pizza.', 'La harina cambia cómo se estira la masa y cómo queda al hornear.', 'Prueba dos harinas con tu receta y compara el resultado.'),
  L('¿Cómo hacer tu salsa de tomate?', 'Receta fija y conservación.', 'La salsa da el sabor base de todas tus pizzas.', 'Escribe tu receta de salsa y cuánto tiempo dura.'),
  L('¿Qué queso usar en tu pizza?', 'Se derrite, estira y cuesta distinto.', 'El queso es el ingrediente más caro de la pizza y el que más se nota.', 'Prueba dos quesos y compara sabor, rendimiento y precio.'),
  L('¿Cómo controlar los ingredientes de cada pizza?', 'Gramos por ingrediente y tamaño.', 'Poner ingredientes a ojo cambia tu costo en cada pizza.', 'Define los gramos de cada ingrediente por tamaño.'),
  L('¿Cómo guardar tus ingredientes en frío?', 'Carnes frías, quesos y verduras.', 'Los ingredientes de pizza se echan a perder rápido fuera del frío.', 'Define dónde guardas cada ingrediente y cuánto dura.'),
  // Equipo
  L('¿Qué mesa de trabajo necesitas para la masa?', 'Espacio, frío y altura.', 'Estirar y armar pizzas pide una superficie amplia y limpia.', 'Mide tu espacio y cotiza una mesa de trabajo.'),
  L('¿Necesitas amasadora?', 'Volumen y tiempo.', 'Amasar a mano funciona al inicio, pero con volumen se vuelve un cuello de botella.', 'Calcula cuánta masa harías al día y decide si necesitas amasadora.'),
  L('¿Qué refrigeración necesita tu pizzería?', 'Masa, quesos e ingredientes.', 'Sin espacio en frío no puedes preparar la masa con anticipación.', 'Haz la lista de lo que guardarías en frío y el espacio que ocupa.'),
  L('¿Cómo cuidar tu horno?', 'Limpieza y mantenimiento.', 'Un horno sucio o mal calibrado quema pizzas y gasta más.', 'Escribe tu rutina de limpieza del horno.'),
  L('¿Qué utensilios necesitas para la pizza?', 'Palas, cortadores, charolas.', 'Sin estas piezas no puedes meter, sacar ni cortar las pizzas.', 'Haz la lista con sus precios.'),
  // Menú y precios
  L('¿Cuántas pizzas tener en el menú?', 'Pocas especialidades que compartan ingredientes.', 'Un menú largo pide más ingredientes que se echan a perder.', 'Elige tus pizzas usando pocos ingredientes en común.'),
  L('¿Qué tamaños ofrecer?', 'Chica, mediana, grande, familiar.', 'Cada tamaño extra complica tu masa, tus cajas y tus precios.', 'Decide tus tamaños y cuántos centímetros mide cada uno.'),
  L('¿Cuánto cuesta una pizza de verdad?', 'Masa, salsa, queso, ingredientes, caja.', 'La caja y el gas también son costo.', 'Costea en Mis números tu pizza más vendida en cada tamaño.'),
  L('¿Cómo poner precio a tus tamaños?', 'Más grande no siempre deja más.', 'El costo no crece igual que el tamaño; un mal precio deja sin ganancia la familiar.', 'Calcula cuánto te deja cada tamaño de la misma pizza.'),
  L('¿Te conviene vender pizza por rebanada?', 'Venta rápida y de paso.', 'La rebanada atrae al cliente de paso, pero la pizza que no se vende se tira.', 'Decide si venderías por rebanada y cuántas pizzas tendrías listas.'),
  L('¿Qué complementos vender con la pizza?', 'Alitas, pan de ajo, refrescos.', 'Los complementos suben el pedido y usan tu mismo horno.', 'Elige dos complementos y costéalos.'),
  L('¿Cómo cobrar extras y pizzas de mitad y mitad?', 'Extras y mitades.', 'Las mitades y extras mal cobrados te hacen perder sin darte cuenta.', 'Define cómo cobras los extras y las pizzas de mitad y mitad.'),
  // Operación
  L('¿Cómo acomodar tu pizzería para ir rápido?', 'Masa, armado, horno y corte.', 'Un mal acomodo alarga los tiempos en la hora fuerte.', 'Dibuja tu cocina y marca el camino de cada pizza.'),
  L('¿Cuántas personas necesita tu pizzería?', 'Armado, horno, caja y reparto.', 'Con poca gente se atrasan los pedidos; con mucha, se va tu ganancia.', 'Anota tus horas fuertes y cuántas personas necesitas.'),
  L('¿Cómo enseñar a armar la pizza igual?', 'Porciones y orden.', 'Si cada quien arma distinto, el cliente recibe pizzas diferentes.', 'Escribe cómo se arma tu pizza más vendida paso a paso.'),
  L('¿Cómo organizar los pedidos de una noche fuerte?', 'Orden de entrada y tiempos.', 'Los viernes y sábados se juntan los pedidos y el horno no alcanza si no te organizas.', 'Define cómo vas a ordenar los pedidos cuando lleguen varios a la vez.'),
  L('¿Qué limpiar en tu pizzería cada día?', 'Mesas, horno, utensilios y piso.', 'La harina y la grasa acumuladas atraen plagas.', 'Escribe tu lista de limpieza de cierre.'),
  // Reparto
  L('¿Repartidores propios o apps?', 'Costo, control y alcance.', 'Los repartidores propios te dan control; las apps, alcance con comisión.', 'Compara el costo de un repartidor contra la comisión de una app.'),
  L('¿Qué cajas usar para que la pizza llegue bien?', 'Calor y humedad.', 'Una caja mala hace que la pizza llegue aguada.', 'Prueba dos cajas con una pizza y revisa cómo llega a los 20 minutos.'),
  L('¿Cómo tomar pedidos por teléfono y WhatsApp?', 'Datos completos y confirmación.', 'Un pedido mal tomado es una pizza que se regresa.', 'Escribe los datos que siempre vas a pedir en cada pedido.'),
  L('¿Cuánto cobrar por el envío?', 'Distancia y costo real.', 'Regalar el envío a domicilios lejanos te hace perder dinero.', 'Calcula cuánto te cuesta cada envío y decide si lo cobras.'),
  // Números
  L('¿Cuánto cuesta abrir tu pizzería?', 'Horno, equipo, local y arranque.', 'El horno es caro y muchos se quedan sin dinero para operar.', 'Arma tu presupuesto en Mis números.'),
  L('¿Cuáles son los gastos fijos de tu pizzería?', 'Renta, gas, luz, sueldos.', 'Se pagan aunque no vendas una sola pizza.', 'Anota tus gastos fijos en Mis números.'),
  L('¿Cuántas pizzas necesitas vender al día?', 'Tu meta diaria.', 'Sin meta no sabes si tu pizzería se paga sola.', 'Calcula tu punto de equilibrio en Mis números.'),
  L('¿Cómo controlar la merma en tu pizzería?', 'Masa, queso e ingredientes que se tiran.', 'Lo que se tira es dinero que ya gastaste.', 'Anota durante una semana lo que tiras y por qué.'),
  // Ventas
  L('¿Cómo vender pizzas por redes sociales?', 'Fotos, menú y promociones.', 'Mucha gente decide qué pizza pedir viendo redes.', 'Planea tres publicaciones para tu primera semana.'),
  L('¿Cómo hacer que te vuelvan a pedir pizza?', 'Calidad pareja y entrega a tiempo.', 'El cliente que repite te da ventas sin pagar publicidad.', 'Piensa en algo que haga que te vuelvan a pedir.'),
  L('¿Cómo vender pizzas para fiestas y escuelas?', 'Pedidos grandes y seguros.', 'Los pedidos grandes llenan tus días flojos.', 'Arma un paquete para reuniones y ponle precio.'),
  // Permisos y apertura
  L('¿Qué permisos necesita tu pizzería?', 'Depende de tu municipio.', 'Abrir sin permisos puede costarte multas o una clausura.', 'Pregunta en tu municipio qué necesitas.'),
  L('¿Qué hacer si hay fuego en el horno?', 'Extintor y plan.', 'Un horno caliente y grasa son riesgo de incendio.', 'Compra un extintor adecuado y enséñale a tu equipo a usarlo.'),
  L('¿Qué revisar antes de abrir tu pizzería?', 'Horno, masa, insumos y equipo humano.', 'Abrir con algo pendiente hace que la primera noche salga mal.', 'Haz tu lista de revisión final.'),
  L('¿Cómo probar tu pizzería antes de abrir?', 'Pedidos de prueba con conocidos.', 'Probar entregas reales te muestra los errores antes de los clientes de verdad.', 'Haz cinco pedidos de prueba a domicilio con conocidos.'),
]
