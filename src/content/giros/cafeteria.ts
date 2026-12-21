// Cafetería: lecciones 6 a 50 (las 5 primeras viven en certificacionesGiro.ts). En construcción.
import { leccion as L } from './leccion';

export const CAFETERIA = [
  // Concepto y cliente
  L('¿Cafetería de paso o para quedarse?', 'Para llevar, barra o mesas.', 'Cada formato pide un local, un equipo y un precio distintos. Elegirlo antes te evita pagar espacio que no vas a usar.', 'Escribe qué formato quieres y por qué tu cliente lo preferiría.'),
  L('¿Quién va a ser tu cliente de todos los días?', 'Oficinistas, estudiantes, familias, turistas.', 'Tu cliente define tus horarios, tu menú y lo que puede pagar por un café.', 'Describe en tres líneas a tu cliente más frecuente y a qué hora llega.'),
  L('¿Café de especialidad o café tradicional?', 'Dos públicos, dos precios.', 'El café de especialidad pide más conocimiento y cuesta más; el tradicional vende por costumbre y precio. Mezclarlos sin plan confunde a tu cliente.', 'Decide qué tipo de café vas a servir y escribe cómo lo vas a explicar en tu menú.'),
  L('¿Qué hace diferente a tu cafetería?', 'Una razón para elegirte a ti.', 'Café hay en todas partes. Si no das una razón clara, el cliente elige por cercanía o por precio.', 'Completa la frase: «La única cafetería de la zona donde…».'),
  L('¿Dónde poner tu cafetería?', 'Paso de gente a la hora del café.', 'Una cafetería vive de la gente que pasa por la mañana y por la tarde. Un local escondido necesita mucha más publicidad.', 'Cuenta durante una mañana cuántas personas pasan frente al local que te interesa.'),
  // Equipo
  L('¿Qué molino de café necesitas?', 'El molino importa tanto como la máquina.', 'Un molino que muele disparejo arruina el café aunque la máquina sea buena.', 'Compara dos molinos: tipo de muela, capacidad y quién les da servicio.'),
  L('¿Cuántos grupos necesita tu máquina?', 'Uno, dos o tres grupos.', 'Los grupos marcan cuántos cafés sacas al mismo tiempo en la hora pico.', 'Estima cuántos cafés venderías en tu hora más fuerte y elige los grupos con eso.'),
  L('¿Necesitas filtro de agua?', 'El agua también es ingrediente.', 'El agua dura deja sarro en la máquina y cambia el sabor del café. Repararla cuesta más que prevenir.', 'Pregunta cómo es el agua de tu zona y cotiza un filtro para tu máquina.'),
  L('¿Qué refrigeración necesita tu cafetería?', 'Leche, postres y bebidas frías.', 'La leche y los postres se echan a perder rápido sin buen frío, y un refrigerador chico te obliga a comprar seguido.', 'Haz la lista de lo que guardarías en frío y calcula el espacio que necesitas.'),
  L('¿Qué equipo pequeño se te olvida comprar?', 'Jarras, tampers, básculas, termómetros.', 'Las piezas chicas suman, y sin ellas no puedes preparar el primer café.', 'Haz la lista completa del equipo pequeño con su precio.'),
  L('¿Cómo cuidar tu máquina cada día?', 'Limpieza diaria y semanal.', 'Una máquina sucia da café amargo y se descompone antes. El mantenimiento sale más barato que la reparación.', 'Escribe tu rutina de limpieza de cierre y pégala junto a la máquina.'),
  // Café y bebidas
  L('¿Cómo guardar el café para que no pierda sabor?', 'Aire, luz, humedad y calor.', 'El café pierde aroma con el tiempo y mal guardado se va más rápido. Comprar mucho para ahorrar puede salir caro.', 'Define cuánto café comprar por vez y dónde lo vas a guardar.'),
  L('¿Cuántos gramos de café lleva cada bebida?', 'Receta fija, mismo sabor.', 'Si cada barista pone distinta cantidad, tu costo cambia y el cliente nota la diferencia.', 'Escribe la receta de tus cinco bebidas principales con gramos y mililitros.'),
  L('¿Cómo calibrar tu espresso cada mañana?', 'Molienda, dosis y tiempo.', 'El café cambia con el clima y los días. Calibrar es lo que mantiene el sabor parejo.', 'Prueba tu espresso al abrir y anota la molienda y el tiempo que te dieron el mejor resultado.'),
  L('¿Qué leches ofrecer?', 'Entera, deslactosada y vegetales.', 'Cada leche extra es un insumo más que se puede echar a perder. Hay que ofrecer lo que de verdad se pide.', 'Pregunta a diez posibles clientes qué leche toman y decide cuáles tener.'),
  L('¿Cuánto cuesta un latte de verdad?', 'Café, leche, vaso, tapa y popote.', 'El vaso y la tapa también son costo, y muchas cafeterías los olvidan al poner precio.', 'Costea en Mis números un latte para llevar con todo y desechables.'),
  L('¿Te conviene vender bebidas frías?', 'Frappés, cold brew, tés helados.', 'Las bebidas frías venden en temporada de calor, pero piden equipo y preparación distintos.', 'Escoge dos bebidas frías y anota qué equipo necesitas para cada una.'),
  L('¿Cómo hacer un menú de bebidas corto?', 'Pocas bebidas bien hechas.', 'Un menú largo confunde al cliente, alarga la fila y te obliga a tener más insumos.', 'Reduce tu menú de bebidas a las que puedes hacer bien en hora pico.'),
  L('¿Cómo vender café por kilo en tu cafetería?', 'Venta extra para llevar a casa.', 'Vender café en grano o molido aprovecha tu marca y deja ganancia sin preparar nada.', 'Cotiza bolsas y etiquetas y decide si venderías café para llevar a casa.'),
  // Comida y menú
  L('¿Qué desayunos puedes vender sin cocina grande?', 'Sándwiches, chilaquiles, molletes, avena.', 'Los desayunos suben lo que gasta cada cliente, pero no todos se pueden hacer con poco equipo.', 'Elige tres desayunos que puedas preparar con el equipo que tendrás.'),
  L('¿Postres hechos por ti o de proveedor?', 'Calidad, costo y lo que sobra.', 'Hacerlos tú deja más margen pero pide tiempo; comprarlos es más fácil pero deja menos.', 'Compara el costo de un postre hecho por ti contra uno comprado.'),
  L('¿Qué hacer con el pan que no se vendió?', 'Planear para no tirar.', 'El pan que sobra todos los días es dinero que se va a la basura.', 'Anota una semana cuánto pan sobra y decide cuánto pedir.'),
  L('¿Cómo armar combos de café y comida?', 'Café más pan, café más desayuno.', 'Un combo bien pensado sube lo que gasta cada cliente y facilita la decisión.', 'Arma dos combos y costéalos en Mis números.'),
  L('¿Cómo leer qué se vende y qué no?', 'Ventas por producto cada semana.', 'Los productos que no se venden ocupan espacio, insumos y tiempo.', 'Al final de la semana, anota cuántos vendiste de cada producto.'),
  // Operación
  L('¿Cómo acomodar tu barra para ir rápido?', 'Máquina, molino, leche y caja en orden.', 'Una barra mal acomodada obliga a dar pasos de más y alarga la fila.', 'Dibuja tu barra y marca dónde va cada equipo según el orden de preparación.'),
  L('¿Cuántas personas necesitas en barra?', 'Según tus horas fuertes.', 'Con poca gente la fila crece; con mucha, la nómina se come la ganancia.', 'Anota tus horas más fuertes y cuántas personas necesitas en cada una.'),
  L('¿Cómo enseñar a preparar el café igual?', 'Recetas escritas y práctica.', 'Si cada persona prepara a su modo, el cliente recibe un café distinto cada día.', 'Escribe la receta de tu bebida más vendida paso a paso para tu equipo.'),
  L('¿Cómo manejar la fila en hora pico?', 'Pedido, cobro y entrega separados.', 'La gente se va si ve una fila que no avanza.', 'Decide quién toma el pedido, quién cobra y quién entrega en tu hora más fuerte.'),
  L('¿Cómo llevar tu inventario de café y leche?', 'Contar lo que entra y lo que sale.', 'Sin inventario no sabes si se te está perdiendo producto ni cuándo comprar.', 'Haz una hoja con tus cinco insumos principales y cuéntalos cada semana.'),
  L('¿Qué limpiar todos los días?', 'Barra, equipo, mesas y baño.', 'Una cafetería sucia pierde clientes y puede tener problemas con salubridad.', 'Escribe tu lista de limpieza de apertura y de cierre.'),
  L('¿Cómo cuidar la higiene con la leche?', 'Frío, rotación y limpieza de la vaporera.', 'La leche mal manejada puede enfermar a tus clientes.', 'Define cómo vas a guardar, rotar y desechar la leche abierta.'),
  // Números
  L('¿Cuánto cuesta abrir tu cafetería?', 'Equipo, local, adecuaciones y arranque.', 'Muchos subestiman la inversión y se quedan sin dinero antes de abrir.', 'Arma tu presupuesto en Mis números con cotizaciones reales.'),
  L('¿Cuántos cafés necesitas vender al día?', 'Tu meta diaria sale de tus números.', 'Sin una meta no sabes si un día fue bueno ni si tu cafetería se paga sola.', 'Calcula tu punto de equilibrio en Mis números y divídelo entre los días que abres.'),
  L('¿Cuánto debe costar tu café?', 'Costo, competencia y lo que vale para tu cliente.', 'Poner precio solo copiando a la competencia puede dejarte trabajando sin ganar.', 'Compara tu costo con los precios de cinco cafeterías cercanas.'),
  L('¿Cuánto tarda en pagarse tu máquina?', 'La inversión se recupera con ventas.', 'Saber cuándo se paga tu equipo te ayuda a decidir cuánto gastar en él.', 'Divide el precio de tu máquina entre lo que te deja cada café y estima cuántos necesitas vender.'),
  L('¿Cuáles son los gastos fijos de tu cafetería?', 'Renta, luz, gas, sueldos, internet.', 'Los gastos fijos se pagan aunque no vendas, y son los que más pesan en los meses flojos.', 'Anota tus gastos fijos del mes en Mis números.'),
  L('¿Qué hacer en los meses de pocas ventas?', 'Temporadas bajas y vacaciones.', 'Muchas cafeterías dependen de escuelas u oficinas y bajan mucho en vacaciones.', 'Identifica tus meses flojos y escribe qué harías para vender más en ellos.'),
  // Ventas
  L('¿Cómo darte a conocer en tu colonia?', 'Vecinos, negocios cercanos y redes.', 'Los primeros clientes casi siempre son de la zona; si no saben que existes, no llegan.', 'Haz una lista de cinco negocios cercanos y piensa cómo presentarte con ellos.'),
  L('¿Cómo hacer que tu cliente vuelva por su café?', 'Tarjeta de lealtad y buen trato.', 'Un cliente que regresa vale más que uno nuevo, porque ya no te cuesta conseguirlo.', 'Diseña una tarjeta sencilla de lealtad para tu cafetería.'),
  L('¿Qué fotos subir de tu cafetería?', 'Bebidas, lugar y tu gente.', 'La gente elige cafetería por lo que ve en redes y en Google Maps.', 'Toma diez fotos con buena luz de tus bebidas y de tu lugar.'),
  L('¿Te conviene vender café por apps de reparto?', 'Comisión, empaque y bebidas que viajan.', 'Algunas bebidas llegan mal y la comisión se lleva parte de tu ganancia.', 'Costea en Mis números una bebida vendida por app con su comisión.'),
  L('¿Cómo aprovechar las tardes?', 'Segunda hora fuerte del día.', 'Muchas cafeterías solo venden en la mañana y en la tarde pagan renta sin vender.', 'Piensa en un producto o promoción para tus tardes.'),
  L('¿Cómo atender a quien se queda a trabajar?', 'Internet, enchufes y tiempo en mesa.', 'Quien se queda horas puede consumir poco y ocupar una mesa en hora pico.', 'Decide tus reglas para clientes que trabajan en tu cafetería.'),
  // Apertura
  L('¿Qué revisar antes de abrir tu cafetería?', 'Equipo, permisos, insumos y equipo humano.', 'Abrir con algo pendiente hace que los primeros días salgan mal.', 'Haz tu lista de revisión final antes de abrir.'),
  L('¿Cómo hacer la apertura de tu cafetería?', 'Prueba con conocidos antes de abrir al público.', 'Una apertura suave te deja corregir errores antes de que lleguen los clientes de verdad.', 'Invita a diez conocidos un día antes y pídeles que te digan qué mejorar.'),
]
