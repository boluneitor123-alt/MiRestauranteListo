// Fonda / cocina económica: lecciones 6 a 50 (las 5 primeras viven en certificacionesGiro.ts). En construcción.
import { leccion as L } from './leccion';

export const FONDA = [
  // Concepto
  L('¿Fonda con mesas, para llevar o por pedido?', 'Tres formas de vender comida corrida.', 'Cada forma pide un espacio, un equipo y una organización distintos.', 'Elige tu forma de vender y escribe por qué.'),
  L('¿Quién va a comer en tu fonda?', 'Trabajadores, estudiantes, oficinas.', 'Tu cliente define el precio de tu comida y tu horario.', 'Describe a tu cliente y cuánto puede pagar por comer.'),
  L('¿Qué hace especial a tu fonda?', 'Sazón casero, porciones o precio.', 'Hay muchas fondas; necesitas una razón para que te elijan todos los días.', 'Escribe en una frase por qué comerían contigo.'),
  L('¿Dónde poner tu fonda?', 'Cerca de quien come fuera de casa.', 'Una fonda vive de la gente que trabaja o estudia cerca.', 'Haz una lista de oficinas, talleres o escuelas a cinco cuadras de tu local.'),
  L('¿Qué días y horas abrir tu fonda?', 'Comida de lunes a viernes o toda la semana.', 'Abrir cuando tu cliente no está es pagar sin vender.', 'Decide tus días y horario según tu cliente.'),
  // Menú
  L('¿Cuántos guisados ofrecer cada día?', 'Opciones sin desperdicio.', 'Más opciones es más trabajo y más comida que puede sobrar.', 'Decide cuántos guisados harás al día para empezar.'),
  L('¿Cómo rotar tu menú en la semana?', 'Que no se repita y no se tire.', 'Un menú que se repite aburre; uno sin plan hace que compres de más.', 'Arma tu rotación de guisados para dos semanas.'),
  L('¿Cómo aprovechar ingredientes entre guisados?', 'Comprar una vez, usar varias.', 'Usar los mismos ingredientes en varios platillos baja tu costo y tu merma.', 'Marca en tu menú semanal qué ingredientes se repiten.'),
  L('¿Te conviene ofrecer comida a la carta?', 'Además del menú del día.', 'La carta atrae a más clientes, pero complica tu cocina.', 'Decide si tendrás platillos fuera del menú y cuáles.'),
  L('¿Cómo ofrecer opciones para quien no come carne?', 'Clientes que se te van.', 'Un cliente que no encuentra opción se va a otro lado con todo y sus compañeros.', 'Agrega una opción sin carne a tu menú semanal.'),
  L('¿Qué postres y bebidas incluir?', 'Agua del día, postre sencillo.', 'Lo que acompaña a la comida corrida también es costo.', 'Decide qué incluye tu comida y costéalo.'),
  // Compras
  L('¿Dónde comprar para tu fonda?', 'Mercado, central de abasto o proveedor.', 'Dónde compras define tu costo y cuánto tiempo pierdes en compras.', 'Compara precios de tus diez insumos principales en dos lugares.'),
  L('¿Cada cuánto hacer las compras?', 'Frescos y abarrotes.', 'Comprar muy seguido te quita tiempo; comprar mucho hace que se eche a perder.', 'Decide qué compras diario y qué compras cada semana.'),
  L('¿Cómo hacer tu lista de compras desde el menú?', 'Del menú a la lista.', 'Comprar sin lista es comprar de más o que te falte algo.', 'Haz la lista de compras de tu menú de una semana.'),
  L('¿Cómo guardar tus insumos para que duren?', 'Frío, secos y rotación.', 'Lo que se echa a perder en tu refrigerador es dinero que ya gastaste.', 'Ordena tu refrigerador: lo más viejo adelante.'),
  // Producción
  L('¿Cómo organizar tu cocina en la mañana?', 'Qué se prepara primero.', 'Si no te organizas, a la hora de la comida no está todo listo.', 'Escribe el orden en que preparas cada cosa en la mañana.'),
  L('¿Cómo cocinar en ollas grandes sin que cambie el sabor?', 'Recetas escaladas.', 'Una receta de casa no sale igual en cantidades grandes si no la ajustas.', 'Escribe tu receta principal para la cantidad que vas a vender.'),
  L('¿Cómo mantener la comida caliente y segura?', 'Temperatura durante el servicio.', 'La comida que se enfría durante horas puede enfermar a tus clientes.', 'Define cómo vas a mantener calientes tus guisados.'),
  L('¿Cómo servir porciones iguales?', 'Cucharones y medidas.', 'Servir a ojo cambia tu costo en cada plato.', 'Define con qué medida se sirve cada cosa.'),
  L('¿Qué equipo necesita tu fonda?', 'Estufa, ollas, refrigeración, baño maría.', 'El equipo correcto te deja cocinar en cantidad sin retrasos.', 'Haz la lista de equipo con precios.'),
  // Servicio
  L('¿Cómo atender rápido a la hora de la comida?', 'Todos llegan al mismo tiempo.', 'El cliente de fonda tiene poco tiempo para comer.', 'Decide cómo vas a servir para atender a muchos a la vez.'),
  L('¿Cuántas personas necesitas en tu fonda?', 'Cocina, servicio y caja.', 'Con poca gente se atrasan; con mucha, se va tu ganancia.', 'Anota cuántas personas necesitas a la hora de la comida.'),
  L('¿Cómo cobrar rápido?', 'Precio claro y cambio listo.', 'Una caja lenta hace fila y molesta a quien tiene prisa.', 'Define tu forma de cobrar y ten cambio desde temprano.'),
  L('¿Cómo vender comida para llevar en tu fonda?', 'Empaques y precio.', 'Para llevar te deja vender más sin más mesas.', 'Cotiza empaques y costea una comida para llevar.'),
  // Clientes fijos
  L('¿Cómo ofrecer comida por semana a oficinas?', 'Pedidos seguros.', 'Un pedido semanal te da ventas que ya sabes que tendrás.', 'Arma un paquete semanal y ofrécelo a tres oficinas.'),
  L('¿Te conviene vender abonos o paquetes de comidas?', 'Pago adelantado.', 'El abono te da dinero por adelantado, pero te compromete a cumplir.', 'Decide si venderías paquetes de cinco o diez comidas.'),
  L('¿Cómo repartir comida a oficinas?', 'Horario y empaque.', 'Si la comida llega tarde o fría, pierdes al cliente.', 'Define a qué hora sales a repartir y en qué empaque.'),
  L('¿Cómo avisar tu menú del día?', 'WhatsApp, pizarrón o redes.', 'Si tus clientes saben qué hay, deciden comer contigo.', 'Escribe tu mensaje de menú del día para mandarlo cada mañana.'),
  // Higiene y permisos
  L('¿Qué permisos necesita tu fonda?', 'Depende de tu municipio.', 'Abrir sin permisos puede costarte multas o una clausura.', 'Pregunta en tu municipio qué necesitas.'),
  L('¿Cómo cuidar la higiene en tu cocina?', 'Manos, superficies y alimentos.', 'Un cliente enfermo te cuesta tu reputación.', 'Escribe tu lista de higiene diaria.'),
  L('¿Cómo evitar plagas en tu fonda?', 'Limpieza, basura y control.', 'Una plaga puede cerrarte el negocio.', 'Define cómo manejas la basura y cada cuánto fumigas.'),
  L('¿Qué limpiar al cerrar tu fonda?', 'Cocina, comedor y baño.', 'Un buen cierre te deja listo para el día siguiente.', 'Haz tu lista de limpieza de cierre.'),
  // Números
  L('¿Cuánto cuesta abrir tu fonda?', 'Equipo, local y arranque.', 'Si no sumas todo, te quedas sin dinero antes de abrir.', 'Arma tu presupuesto en Mis números.'),
  L('¿Cuáles son los gastos fijos de tu fonda?', 'Renta, gas, luz, sueldos.', 'Se pagan aunque no vendas una comida.', 'Anota tus gastos fijos en Mis números.'),
  L('¿Cuántas comidas necesitas vender al día?', 'Tu meta diaria.', 'Sin meta no sabes si tu fonda se paga sola.', 'Calcula tu punto de equilibrio en Mis números.'),
  L('¿Cómo poner el precio de tu comida corrida?', 'Costo, competencia y tu cliente.', 'Cobrar por costumbre y no por costo te deja trabajando sin ganar.', 'Compara tu costo con el precio de tres fondas cercanas.'),
  L('¿Cómo cuidar tu ganancia cuando sube el precio de los insumos?', 'Ajustar sin perder clientes.', 'Si tus insumos suben y tu precio no, tu ganancia desaparece.', 'Elige qué harías si tu insumo principal sube de precio.'),
  L('¿Cómo llevar la cuenta diaria de tu fonda?', 'Ventas, compras y caja.', 'Sin cuentas no sabes si estás ganando.', 'Anota cada día lo que vendes y lo que compras.'),
  // Ventas
  L('¿Cómo darte a conocer en tu zona?', 'Volantes, visitas y degustación.', 'Los primeros clientes llegan porque alguien les avisó.', 'Visita cinco negocios cercanos con tu menú.'),
  L('¿Cómo aparecer en Google Maps con tu fonda?', 'Ficha, fotos y horario.', 'Mucha gente busca dónde comer cerca.', 'Crea tu ficha con fotos de tus platillos.'),
  L('¿Cómo hacer que te prefieran cada día?', 'Sazón, trato y constancia.', 'La fonda vive de los que comen ahí toda la semana.', 'Piensa en un detalle que haga que tu cliente regrese mañana.'),
  L('¿Te conviene vender comida corrida por apps?', 'Comisión contra alcance.', 'La comisión puede comerse lo poco que deja una comida corrida.', 'Costea una comida vendida por app con su comisión.'),
  // Apertura
  L('¿Qué revisar antes de abrir tu fonda?', 'Equipo, insumos, permisos y equipo humano.', 'Abrir con algo pendiente hace que el primer día salga mal.', 'Haz tu lista de revisión final.'),
  L('¿Cómo medir tu primer mes en la fonda?', 'Comidas vendidas, sobras y ganancia.', 'El primer mes te dice cuánto cocinar y qué gusta más.', 'Anota cada día cuántas comidas vendiste y qué sobró.'),
  L('¿Cómo hacer tu fonda sin depender solo de ti?', 'Recetas escritas y equipo capacitado.', 'Si todo depende de ti, el día que faltas no se abre.', 'Escribe tus recetas para que alguien más pueda prepararlas.'),
]
