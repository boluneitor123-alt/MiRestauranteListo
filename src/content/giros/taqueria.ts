// Taquería: lecciones 6 a 50 (las 5 primeras viven en certificacionesGiro.ts). En construcción.
import { leccion as L } from './leccion';

export const TAQUERIA = [
  // Concepto
  L('¿Taquería de mañana, de comida o de noche?', 'Tu horario decide tu cliente.', 'No es lo mismo vender tacos de canasta en la mañana que pastor en la noche: cambia el producto, la zona y el personal.', 'Escribe tu horario y qué tipo de cliente pasa por tu zona a esa hora.'),
  L('¿Quién va a ser tu cliente?', 'Trabajadores, familias, salida de antro.', 'Tu cliente define cuánto puede pagar, cuántos tacos pide y qué tan rápido quiere comer.', 'Describe a tu cliente más común y cuánto gastaría en tu taquería.'),
  L('¿Qué hace especial a tus tacos?', 'Salsa, tortilla, carne o servicio.', 'En cada colonia hay varias taquerías. Si no tienes algo que te distinga, compites solo por precio.', 'Escribe en una frase por qué alguien caminaría una cuadra más por tus tacos.'),
  L('¿Cómo escoger la ubicación de tu taquería?', 'Paso de gente a tu hora fuerte.', 'Una taquería vive del antojo de la gente que pasa. La ubicación pesa más que la decoración.', 'Visita tu zona a la hora en que abrirías y cuenta cuánta gente pasa.'),
  L('¿Qué tan cerca está tu competencia?', 'Ver antes de abrir.', 'Abrir junto a una taquería con clientela fiel es difícil si ofreces lo mismo.', 'Visita tres taquerías cercanas y anota precios, horarios y qué piden más.'),
  // Equipo
  L('¿Plancha, comal o parrilla?', 'Cada carne pide su equipo.', 'El equipo equivocado hace que la carne quede seca o tarde demasiado.', 'Anota qué equipo necesita cada uno de tus tacos.'),
  L('¿Te conviene un trompo?', 'Pastor: inversión, espacio y técnica.', 'El trompo vende mucho, pero pide un taquero con experiencia, buena extracción y carne adobada desde antes.', 'Escribe qué necesitarías para tener trompo y si tu espacio lo permite.'),
  L('¿Cómo instalar el gas de forma segura?', 'Tanque, mangueras y revisión.', 'Una instalación de gas mal hecha es un riesgo para ti, tus clientes y tus vecinos.', 'Pide a un técnico que revise tu instalación y anota lo que te recomienda.'),
  L('¿Qué necesitas para la extracción de humo?', 'Campana y ventilación.', 'El humo y la grasa molestan a vecinos y clientes, y pueden traerte quejas o multas.', 'Revisa si tu local tiene salida para el humo y cotiza una campana.'),
  L('¿Cómo mantener la carne en frío?', 'Refrigerador y congelador.', 'La carne fuera del frío se echa a perder rápido y puede enfermar a tus clientes.', 'Calcula cuánta carne guardarías y qué refrigeración necesitas.'),
  L('¿Qué utensilios te hacen falta?', 'Cuchillos, tablas, pinzas, salseras.', 'Las cosas chicas suman, y sin ellas no puedes servir el primer taco.', 'Haz la lista de utensilios con su precio.'),
  // Compras y producción
  L('¿Cómo elegir a tu proveedor de carne?', 'Precio, calidad y constancia.', 'La carne más barata puede rendir menos o variar de calidad cada semana.', 'Cotiza con dos carniceros y compara precio, rendimiento y días de entrega.'),
  L('¿Cómo elegir tu tortilla?', 'Maíz, harina o hecha a mano.', 'La tortilla es la mitad del taco. Si se rompe o llega fría, el cliente lo nota.', 'Prueba tortillas de dos tortillerías con tu carne y elige.'),
  L('¿Cómo preparar el adobo del pastor?', 'Receta fija y reposo.', 'Un adobo que cambia de sabor cada vez hace que tu cliente no sepa qué esperar.', 'Escribe tu receta de adobo con cantidades exactas.'),
  L('¿Cuánta carne preparar cada día?', 'Según lo que vendes.', 'Si preparas de más, tiras; si preparas de menos, cierras temprano y pierdes ventas.', 'Anota durante dos semanas cuánta carne preparas y cuánta sobra.'),
  L('¿Cómo hacer tus salsas para que duren?', 'Recetas, frío y rotación.', 'Las salsas son lo que más recuerda el cliente, pero se echan a perder si no se cuidan.', 'Escribe la receta de tus salsas y cuánto tiempo las vas a guardar.'),
  L('¿Cuánto cuestan tus salsas y verduras?', 'Lo gratis también cuesta.', 'Cebolla, cilantro, limón y salsas se sirven sin cobrar, pero salen de tu bolsa.', 'Calcula cuánto gastas en salsas y verduras al día.'),
  L('¿Qué hacer con la carne que sobra?', 'Guardar seguro o reaprovechar.', 'Tirar carne es perder dinero; guardarla mal es arriesgar a tus clientes.', 'Define cómo guardas lo que sobra y cuándo se desecha.'),
  // Menú y precios
  L('¿Cuántas carnes ofrecer al empezar?', 'Pocas carnes bien hechas.', 'Muchas carnes significan más compras, más merma y más trabajo.', 'Elige tus tres carnes principales para empezar.'),
  L('¿Qué vender además de tacos?', 'Gringas, volcanes, quesadillas, bebidas.', 'Los complementos suben lo que gasta cada cliente usando lo que ya tienes.', 'Elige dos productos extra que puedas hacer con tus mismos insumos.'),
  L('¿Cuánto cuesta un taco de verdad?', 'Carne, tortilla, salsa, verdura y gas.', 'Muchos taqueros ponen precio sin saber su costo y trabajan mucho para ganar poco.', 'Costea en Mis números tus tres tacos principales.'),
  L('¿Cómo poner el precio de tus tacos?', 'Costo, competencia y tu cliente.', 'Un precio bajo llena tu taquería pero puede dejarte sin ganancia.', 'Compara tu costo con los precios de tu competencia y decide el tuyo.'),
  L('¿Te conviene vender por orden o por pieza?', 'Órdenes, piezas y kilos.', 'La forma de vender cambia cuánto gasta cada cliente y qué tan fácil es cobrar.', 'Decide cómo vas a vender y escribe tu menú.'),
  L('¿Cómo vender bebidas en tu taquería?', 'Refrescos, aguas frescas y más.', 'Las bebidas suelen dejar buena ganancia y casi no tienen trabajo.', 'Decide qué bebidas venderás y cuánto te deja cada una.'),
  // Operación
  L('¿Cómo acomodar tu puesto para vender rápido?', 'Cocción, armado, entrega y cobro.', 'Un puesto mal acomodado hace esperar al cliente y cansa a tu equipo.', 'Dibuja tu puesto y marca el camino de cada taco.'),
  L('¿Cuándo necesitas un taquero?', 'Tu tiempo también cuesta.', 'Hacer todo tú al principio ahorra dinero, pero en hora pico no alcanza.', 'Anota cuántos tacos puedes servir solo por hora y cuándo necesitarías ayuda.'),
  L('¿Cómo enseñar a tu taquero a servir igual?', 'Porciones y presentación.', 'Si cada taquero sirve distinto, tu costo cambia y el cliente nota la diferencia.', 'Escribe cómo se sirve cada taco: gramos, tortilla y acompañamientos.'),
  L('¿Cómo manejar el dinero en el puesto?', 'Quién cobra y quién toca la comida.', 'Tocar billetes y luego tortillas es un riesgo de higiene, y el dinero sin control se pierde.', 'Decide quién cobra y cómo vas a cerrar la caja cada día.'),
  L('¿Cómo cuidar la higiene en tu taquería?', 'Manos, superficies y alimentos.', 'Un cliente enfermo te cuesta tu reputación y puede traerte una sanción.', 'Escribe tu lista de higiene para antes, durante y después del servicio.'),
  L('¿Cómo cerrar tu taquería cada noche?', 'Limpieza, inventario y caja.', 'Un buen cierre te deja listo para el día siguiente y te dice cómo te fue.', 'Haz tu lista de cierre y síguela una semana.'),
  // Permisos y seguridad
  L('¿Qué permisos necesita un puesto de tacos?', 'Depende de tu municipio.', 'Vender sin el permiso correcto puede costarte multas o que te retiren el puesto.', 'Pregunta en tu municipio qué necesitas para vender tacos en tu formato.'),
  L('¿Cómo vender en la calle sin problemas?', 'Uso de vía pública y vecinos.', 'Un puesto en la calle depende del permiso y de llevarse bien con los vecinos.', 'Investiga si tu calle permite puestos y qué te pedirían.'),
  L('¿Qué hacer si se prende la grasa o el gas?', 'Extintor y plan de emergencia.', 'Un accidente con fuego puede acabar con tu negocio en minutos.', 'Compra un extintor adecuado y enséñale a tu equipo a usarlo.'),
  // Números
  L('¿Cuánto cuesta poner tu taquería?', 'Equipo, local y arranque.', 'Muchos se quedan sin dinero antes de abrir porque no sumaron todo.', 'Arma tu presupuesto en Mis números con cotizaciones reales.'),
  L('¿Cuáles son los gastos fijos de tu taquería?', 'Renta, gas, luz, sueldos.', 'Los gastos fijos se pagan aunque no vendas un solo taco.', 'Anota tus gastos fijos en Mis números.'),
  L('¿Cómo ahorrar gas en tu taquería?', 'Encender solo lo que usas.', 'El gas es un gasto de todos los días; una plancha prendida sin usar es dinero que se quema.', 'Anota cuánto gas gastas por semana y qué equipo dejas encendido sin usar.'),
  L('¿Cuánto te queda de cada orden?', 'Lo que vendes menos lo que cuesta.', 'Saber lo que te deja cada orden te dice qué conviene empujar.', 'Calcula lo que te queda de tus tres órdenes más vendidas.'),
  L('¿Cómo saber si tu taquería va bien?', 'Ventas, costos y caja cada semana.', 'Sin revisar tus números, te das cuenta de los problemas cuando ya es tarde.', 'Elige un día a la semana para revisar ventas y gastos.'),
  // Ventas
  L('¿Cómo darte a conocer al abrir?', 'Vecinos, letrero y redes.', 'Una taquería nueva necesita que la gente la pruebe para que regrese.', 'Escribe tres acciones para tu primera semana.'),
  L('¿Cómo aparecer en Google Maps?', 'Ficha, fotos y horario.', 'Mucha gente busca «tacos cerca de mí» antes de salir.', 'Crea tu ficha en Google Maps con fotos y horario.'),
  L('¿Cómo hacer que tu cliente vuelva por más tacos?', 'Sabor parejo y buen trato.', 'Una taquería vive de clientes que regresan cada semana.', 'Piensa en un detalle que haga regresar a tu cliente.'),
  L('¿Te conviene vender tacos por apps de reparto?', 'Comisión y tacos que viajan.', 'El taco se enfría y la comisión se lleva parte de tu ganancia.', 'Costea en Mis números una orden vendida por app con su comisión.'),
  L('¿Cómo vender para fiestas y eventos?', 'Taquizas y pedidos grandes.', 'Las taquizas son ventas grandes y seguras que llenan tus días flojos.', 'Arma un paquete de taquiza con precio para cierto número de personas.'),
  // Apertura
  L('¿Qué revisar antes de encender la plancha?', 'Equipo, gas, insumos y permisos.', 'Abrir con algo pendiente hace que el primer día salga mal.', 'Haz tu lista de revisión final antes de abrir.'),
  L('¿Cómo hacer tu primera semana?', 'Abrir, medir y corregir.', 'Los primeros días te enseñan cuánto preparar y qué se vende más.', 'Anota cada día de tu primera semana qué vendiste y qué sobró.'),
]
