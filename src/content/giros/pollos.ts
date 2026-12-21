// Pollería (pollos asados): lecciones 6 a 50 (las 5 primeras viven en certificacionesGiro.ts). En construcción.
import { leccion as L } from './leccion';

export const POLLOS = [
  // Concepto
  L('¿Pollos asados, rostizados o al carbón?', 'Cada estilo, su equipo.', 'El estilo decide tu equipo, tu combustible y el sabor que te distingue.', 'Elige tu estilo y escribe qué equipo pide.'),
  L('¿Quién va a comprar tus pollos?', 'Familias, fines de semana, reuniones.', 'El pollo asado se compra mucho para comer en familia; eso define tus horarios.', 'Describe a tu cliente y qué días compra.'),
  L('¿Qué hace especial a tu pollo?', 'Adobo, salsa, guarniciones o precio.', 'Hay pollerías en muchas esquinas; necesitas algo que te distinga.', 'Escribe en una frase por qué comprarían tu pollo.'),
  L('¿Dónde poner tu pollería?', 'Zonas de casas y paso de autos.', 'Mucha gente compra pollo de camino a casa; el lugar debe ser fácil de parar.', 'Revisa si tu local tiene dónde estacionarse un momento.'),
  L('¿Qué días y horas vender pollo?', 'Fines de semana y mediodía.', 'Abrir cuando tu cliente no compra es gastar gas sin vender.', 'Decide tus días y horario según tu cliente.'),
  // Pollo y adobo
  L('¿Cómo preparar tu adobo siempre igual?', 'Receta y reposo.', 'Si el adobo cambia, tu pollo cambia y el cliente lo nota.', 'Escribe tu receta de adobo con cantidades exactas.'),
  L('¿Cuánto tiempo marinar el pollo?', 'Sabor y planeación.', 'Marinar pide preparar con anticipación; si no planeas, te quedas sin pollo listo.', 'Decide tu tiempo de marinado y a qué hora prepararlo.'),
  L('¿Cómo guardar el pollo crudo de forma segura?', 'Frío y separación.', 'El pollo crudo mal guardado puede enfermar a tus clientes.', 'Define dónde guardas el pollo crudo y cuánto tiempo.'),
  L('¿Cómo saber que el pollo está bien cocido?', 'Termómetro, no solo el color.', 'Un pollo mal cocido es un riesgo para la salud de tus clientes.', 'Usa un termómetro y escribe cómo vas a revisar cada tanda.'),
  L('¿Cuánto rinde un pollo?', 'Entero, mitad y piezas.', 'Saber cuántas porciones salen te dice cuánto cobrar por cada una.', 'Corta un pollo en piezas y anota cuántas porciones salen.'),
  // Equipo
  L('¿Qué equipo necesita tu pollería?', 'Asador, refrigeración, mesa de corte.', 'El equipo correcto te deja sacar pollos a tiempo en la hora fuerte.', 'Haz la lista de equipo con precios.'),
  L('¿Cómo instalar el gas o el carbón de forma segura?', 'Ventilación y revisión.', 'El fuego y el gas son riesgo si la instalación está mal hecha.', 'Pide a un técnico que revise tu instalación.'),
  L('¿Cómo manejar el humo de tu asador?', 'Campana y vecinos.', 'El humo puede traerte quejas de vecinos o problemas con tu municipio.', 'Revisa por dónde sale el humo y cotiza una campana.'),
  L('¿Cómo limpiar tu asador?', 'Grasa y mantenimiento.', 'La grasa acumulada da mal sabor y es riesgo de incendio.', 'Escribe tu rutina de limpieza del asador.'),
  // Guarniciones y menú
  L('¿Qué guarniciones vender con el pollo?', 'Papas, arroz, frijoles, ensalada.', 'Las guarniciones completan la comida y suben lo que gasta cada cliente.', 'Elige tus guarniciones y costéalas.'),
  L('¿Cómo hacer salsas para tu pollo?', 'Salsas de la casa.', 'Una buena salsa hace que el cliente te recuerde.', 'Escribe la receta de tus salsas.'),
  L('¿Qué tortillas ofrecer?', 'Proveedor y cantidad por paquete.', 'Las tortillas van con cada paquete y también son costo.', 'Define cuántas tortillas van por paquete y cotiza tu tortillería.'),
  L('¿Te conviene vender pollo en piezas?', 'Más opciones, más control.', 'Vender por pieza atrae a quien come solo, pero complica tu inventario.', 'Decide si venderás piezas y a qué precio.'),
  L('¿Qué bebidas vender en tu pollería?', 'Refrescos y aguas.', 'Las bebidas completan el paquete y dejan buena ganancia.', 'Elige tus bebidas y calcula cuánto te deja cada una.'),
  // Precios
  L('¿Cuánto cuesta un pollo asado de verdad?', 'Pollo, adobo, combustible, empaque.', 'El combustible y el empaque también son costo.', 'Costea en Mis números un pollo entero con todo.'),
  L('¿Cómo poner precio a tu pollo?', 'Costo, competencia y tu cliente.', 'Un precio bajo vende mucho pero puede dejarte sin ganancia.', 'Compara tu costo con los precios de tres pollerías cercanas.'),
  L('¿Qué hacer cuando sube el precio del pollo?', 'Ajustar sin perder clientes.', 'El precio del pollo cambia y si no ajustas, pierdes.', 'Decide qué harías si tu proveedor sube el precio.'),
  L('¿Cómo armar paquetes para reuniones?', 'Varios pollos y guarniciones.', 'Los pedidos grandes llenan tus días flojos.', 'Arma un paquete para reuniones y ponle precio.'),
  // Operación
  L('¿Cómo acomodar tu pollería para vender rápido?', 'Asador, corte, empaque y cobro.', 'Un mal acomodo alarga la espera en la hora fuerte.', 'Dibuja tu local y marca el camino de cada pedido.'),
  L('¿Cuántas personas necesita tu pollería?', 'Asador, mostrador y caja.', 'Con poca gente se forma fila; con mucha, se va tu ganancia.', 'Anota cuántas personas necesitas en tu hora fuerte.'),
  L('¿Cómo cortar y servir el pollo igual?', 'Piezas y presentación.', 'Si cada quien corta distinto, el cliente recibe porciones diferentes.', 'Escribe cómo se corta y se empaca cada paquete.'),
  L('¿Cómo mantener el pollo caliente sin secarlo?', 'Calor y tiempo de espera.', 'Un pollo que espera mucho se seca o se enfría.', 'Define cómo y cuánto tiempo mantienes el pollo listo.'),
  L('¿Qué hacer con el pollo que no se vendió?', 'Guardar seguro o reaprovechar.', 'Tirar pollo es perder dinero; guardarlo mal es arriesgar a tus clientes.', 'Define qué haces con lo que sobra y cuándo se desecha.'),
  L('¿Cómo cuidar la higiene en tu pollería?', 'Pollo crudo y cocido separados.', 'Mezclar crudo y cocido es uno de los riesgos más comunes.', 'Escribe tu lista de higiene diaria.'),
  // Reparto y pedidos
  L('¿Cómo tomar pedidos de pollo por teléfono?', 'Hora de recoger y datos.', 'Un pedido a tiempo evita filas y pollos que esperan.', 'Escribe los datos que vas a pedir en cada pedido.'),
  L('¿Te conviene repartir pollos a domicilio?', 'Costo y tiempo.', 'Repartir lejos o tarde te cuesta más de lo que cobras.', 'Define hasta dónde repartes y cuánto cobras.'),
  L('¿Qué empaques usar para tus pollos?', 'Calor y que no se derrame.', 'Un empaque malo deja el pollo frío o la salsa regada.', 'Prueba dos empaques y revisa cómo llega.'),
  // Números
  L('¿Cuánto cuesta abrir tu pollería?', 'Equipo, local y arranque.', 'Si no sumas todo, te quedas sin dinero antes de abrir.', 'Arma tu presupuesto en Mis números.'),
  L('¿Cuáles son los gastos fijos de tu pollería?', 'Renta, gas, luz, sueldos.', 'Se pagan aunque no vendas un pollo.', 'Anota tus gastos fijos en Mis números.'),
  L('¿Cuántos pollos necesitas vender al día?', 'Tu meta diaria.', 'Sin meta no sabes si tu pollería se paga sola.', 'Calcula tu punto de equilibrio en Mis números.'),
  L('¿Cómo llevar la cuenta de tus pollos?', 'Comprados, vendidos y sobrantes.', 'Si no cuentas, no sabes si se te pierde producto.', 'Anota cada día cuántos pollos compras, vendes y sobran.'),
  // Ventas
  L('¿Cómo darte a conocer con tu pollería?', 'Letrero, olor y vecinos.', 'Los primeros clientes llegan porque te ven o porque alguien les avisa.', 'Escribe tres acciones para tu primera semana.'),
  L('¿Cómo aparecer en Google Maps con tu pollería?', 'Ficha, fotos y horario.', 'Mucha gente busca pollo cerca antes de salir.', 'Crea tu ficha con fotos y horario.'),
  L('¿Cómo hacer que tu cliente compre cada fin de semana?', 'Constancia y buen trato.', 'La pollería vive del cliente que regresa cada fin de semana.', 'Piensa en un detalle que haga regresar a tu cliente.'),
  L('¿Cómo vender más entre semana?', 'Promociones y comida diaria.', 'Muchas pollerías venden casi todo en fin de semana y el resto de la semana pagan sin vender.', 'Piensa en una promoción para tus días flojos.'),
  // Permisos y apertura
  L('¿Qué permisos necesita tu pollería?', 'Depende de tu municipio.', 'Abrir sin permisos puede costarte multas o una clausura.', 'Pregunta en tu municipio qué necesitas.'),
  L('¿Qué hacer si hay fuego en tu asador?', 'Extintor y plan.', 'Fuego y grasa son una combinación peligrosa.', 'Compra un extintor adecuado y enséñale a tu equipo a usarlo.'),
  L('¿Qué revisar antes de abrir tu pollería?', 'Equipo, insumos, permisos y equipo humano.', 'Abrir con algo pendiente hace que el primer día salga mal.', 'Haz tu lista de revisión final.'),
  L('¿Cómo medir tu primer mes vendiendo pollos?', 'Pollos vendidos, sobras y ganancia.', 'El primer mes te dice cuántos pollos preparar cada día.', 'Anota cada día cuántos pollos vendiste y cuántos sobraron.'),
  L('¿Cómo planear las tandas del fin de semana?', 'Lo que aprendiste en tu primer mes.', 'Con tus números puedes preparar justo lo que vas a vender.', 'Con tus anotaciones, arma tu plan de tandas para sábado y domingo.'),
]
