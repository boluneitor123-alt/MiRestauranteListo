// Tortería: lecciones 6 a 50 (las 5 primeras viven en certificacionesGiro.ts). En construcción.
import { leccion as L } from './leccion';

export const TORTERIA = [
  // Concepto
  L('¿Tortería de puesto, de local o de mostrador?', 'Empieza del tamaño que puedes pagar.', 'Cada formato pide una inversión y un permiso distintos.', 'Compara lo que te costaría empezar en cada formato.'),
  L('¿Quién va a comprar tus tortas?', 'Trabajadores, estudiantes, oficinas.', 'Tu cliente define tu horario, tu precio y qué tan rápido debes atender.', 'Describe a tu cliente y cuánto gastaría.'),
  L('¿Qué hace especiales a tus tortas?', 'Pan, tamaño, salsa o relleno.', 'Hay tortas en muchas esquinas; necesitas una razón para que te elijan.', 'Escribe en una frase qué hace especiales a tus tortas.'),
  L('¿Dónde poner tu tortería?', 'Cerca de quien come rápido.', 'Una tortería vive de gente con poco tiempo para comer.', 'Haz una lista de escuelas, oficinas o talleres cerca de tu local.'),
  L('¿Qué tortas son típicas de tu región?', 'Ahogadas, cubanas, de tamal, de milanesa.', 'Vender lo que la gente ya conoce y busca es más fácil.', 'Anota las tortas que más se venden en tu ciudad.'),
  // Ingredientes
  L('¿Cómo preparar la milanesa?', 'Receta, empanizado y porción.', 'La milanesa es de lo que más se vende y de lo que más cuesta.', 'Escribe tu receta y cuántas milanesas salen por kilo.'),
  L('¿Cómo cocinar tus carnes para tortas?', 'Pierna, carnitas, adobada.', 'Cada carne pide su tiempo y su sazón; si cambia, cambia tu torta.', 'Escribe la receta de tus carnes principales.'),
  L('¿Cómo guardar tus ingredientes de forma segura?', 'Carnes frías, quesos y verduras.', 'Los rellenos fuera del frío se echan a perder y pueden enfermar a tus clientes.', 'Define dónde guardas cada ingrediente y cuánto dura.'),
  L('¿Cómo manejar el aguacate en tu tortería?', 'Se oxida y se echa a perder.', 'El aguacate es caro y de los que más se tiran.', 'Define cuánto preparas por vez y cómo lo guardas.'),
  L('¿Cómo hacer tus salsas y chiles?', 'Recetas fijas.', 'Las salsas son lo que más recuerda el cliente.', 'Escribe la receta de tus salsas con cantidades.'),
  L('¿Cómo elegir tus proveedores de tortería?', 'Pan, carnes frías, quesos y verduras.', 'Proveedores que fallan te dejan sin vender.', 'Cotiza tus insumos principales con dos proveedores.'),
  // Equipo
  L('¿Qué equipo necesita tu tortería?', 'Plancha, refrigeración, mesa de armado.', 'El equipo correcto te deja atender rápido.', 'Haz la lista de equipo con precios.'),
  L('¿Plancha o prensa para tus tortas?', 'Tortas calientes y doradas.', 'El equipo cambia el resultado y la velocidad.', 'Decide cómo vas a calentar tus tortas.'),
  L('¿Necesitas freidora para la milanesa?', 'Freír en sartén o en freidora.', 'La freidora es más rápida y pareja, pero gasta aceite y pide cuidado.', 'Compara freír en sartén contra freidora.'),
  L('¿Cómo cuidar el aceite en tu tortería?', 'Filtrar y cambiar a tiempo.', 'El aceite viejo da mal sabor y es un riesgo de salud.', 'Define cada cuánto filtras y cambias el aceite.'),
  // Menú y precios
  L('¿Cuántas tortas tener en tu menú?', 'Variedad sin complicar.', 'Un menú largo pide más ingredientes y alarga el servicio.', 'Reduce tu menú a las tortas que compartan ingredientes.'),
  L('¿Cuánto cuesta una torta de verdad?', 'Pan, relleno, queso, aguacate, empaque.', 'Si no sabes tu costo, puedes vender mucho y ganar poco.', 'Costea en Mis números tus tres tortas más vendidas.'),
  L('¿Cómo poner el precio de tus tortas?', 'Costo, competencia y tu cliente.', 'Un precio bajo vende pero puede dejarte sin ganancia.', 'Compara tu costo con los precios de tu competencia.'),
  L('¿Cómo cobrar los extras en tus tortas?', 'Doble carne, queso, aguacate.', 'Los extras sin cobrar se comen tu ganancia.', 'Define tus extras y su precio.'),
  L('¿Qué vender además de tortas?', 'Jugos, licuados, aguas, papas.', 'Los complementos suben lo que gasta cada cliente.', 'Elige dos complementos y costéalos.'),
  L('¿Te conviene un combo de torta y bebida?', 'Venta más grande.', 'Un combo bien pensado sube tu venta y facilita la decisión.', 'Arma un combo y costéalo en Mis números.'),
  // Operación
  L('¿Cómo preparar todo antes de abrir tu tortería?', 'Lo que se adelanta.', 'Llegar con todo listo te deja atender rápido desde el primer cliente.', 'Escribe tu lista de preparación de cada mañana.'),
  L('¿Cuántas personas necesita tu tortería?', 'Plancha, armado y caja.', 'Con poca gente se forma fila; con mucha, se va tu ganancia.', 'Anota cuántas personas necesitas en tu hora fuerte.'),
  L('¿Cómo armar la torta igual cada vez?', 'Orden y porciones.', 'Si cada quien arma distinto, tu costo y tu sabor cambian.', 'Escribe el orden de armado de tu torta más vendida.'),
  L('¿Cómo tomar pedidos sin equivocarte?', 'Comandas claras.', 'Una torta equivocada es una torta que se tira.', 'Define cómo anotas los pedidos para que no haya errores.'),
  L('¿Cómo cuidar la higiene en tu tortería?', 'Manos, superficies y alimentos.', 'Un cliente enfermo te cuesta tu reputación.', 'Escribe tu lista de higiene diaria.'),
  L('¿Qué limpiar al cerrar tu tortería?', 'Plancha, freidora y superficies.', 'La grasa acumulada atrae plagas.', 'Haz tu lista de limpieza de cierre.'),
  // Pedidos
  L('¿Cómo vender tortas por pedido a oficinas?', 'Pedidos seguros.', 'Un pedido grande o diario te da ventas que ya sabes que tendrás.', 'Ofrece tu menú a tres oficinas o negocios cercanos.'),
  L('¿Cómo tomar pedidos de tortas por WhatsApp?', 'Menú, horario y confirmación.', 'Un pedido mal tomado es comida que se pierde.', 'Escribe tu mensaje de menú y los datos que vas a pedir.'),
  L('¿Qué empaques usar para tus tortas?', 'Que lleguen calientes y enteras.', 'Una torta aguada o fría no se vuelve a pedir.', 'Prueba dos empaques y revisa cómo llega.'),
  L('¿Te conviene vender tortas por apps de reparto?', 'Comisión contra alcance.', 'La comisión puede comerse lo poco que deja una torta.', 'Costea una torta vendida por app con su comisión.'),
  L('¿Cómo vender tortas para fiestas?', 'Pedidos grandes.', 'Los pedidos de fiesta llenan tus días flojos.', 'Arma un paquete para cierto número de personas y ponle precio.'),
  // Números
  L('¿Cuánto cuesta abrir tu tortería?', 'Equipo, local y arranque.', 'Si no sumas todo, te quedas sin dinero antes de abrir.', 'Arma tu presupuesto en Mis números.'),
  L('¿Cuáles son los gastos fijos de tu tortería?', 'Renta, gas, luz, sueldos.', 'Se pagan aunque no vendas una torta.', 'Anota tus gastos fijos en Mis números.'),
  L('¿Cuántas tortas necesitas vender al día?', 'Tu meta diaria.', 'Sin meta no sabes si tu tortería se paga sola.', 'Calcula tu punto de equilibrio en Mis números.'),
  L('¿Cómo controlar la merma en tu tortería?', 'Pan duro, aguacate y carnes.', 'Lo que se tira es dinero que ya gastaste.', 'Anota durante una semana lo que tiras y por qué.'),
  L('¿Cómo llevar la cuenta diaria de tu tortería?', 'Ventas, compras y caja.', 'Sin cuentas no sabes si estás ganando.', 'Anota cada día lo que vendes y lo que compras.'),
  // Ventas
  L('¿Cómo darte a conocer con tu tortería?', 'Letrero, vecinos y redes.', 'Los primeros clientes llegan porque te ven o porque alguien les avisa.', 'Escribe tres acciones para tu primera semana.'),
  L('¿Cómo aparecer en Google Maps con tu tortería?', 'Ficha, fotos y horario.', 'Mucha gente busca dónde comer cerca antes de salir.', 'Crea tu ficha con fotos y horario.'),
  L('¿Cómo hacer que tu cliente regrese por más tortas?', 'Sabor parejo y rapidez.', 'La tortería vive de los que regresan cada semana.', 'Piensa en un detalle que haga regresar a tu cliente.'),
  L('¿Cómo vender en tu hora floja?', 'Promociones con números.', 'Muchas torterías venden solo a la hora de la comida y el resto del día pagan sin vender.', 'Piensa en una promoción para tu hora más floja.'),
  // Permisos y apertura
  L('¿Qué permisos necesita tu tortería?', 'Depende de tu municipio.', 'Abrir sin permisos puede costarte multas o una clausura.', 'Pregunta en tu municipio qué necesitas.'),
  L('¿Qué hacer si se prende el aceite?', 'Extintor y plan.', 'El aceite caliente es riesgo de incendio.', 'Compra un extintor adecuado y enséñale a tu equipo a usarlo.'),
  L('¿Qué revisar antes de abrir tu tortería?', 'Equipo, insumos, permisos y equipo humano.', 'Abrir con algo pendiente hace que el primer día salga mal.', 'Haz tu lista de revisión final.'),
  L('¿Cómo medir tu primer mes vendiendo tortas?', 'Ventas, merma y lo más pedido.', 'El primer mes te dice cuánto preparar y qué tortas dejar.', 'Anota cada semana tus ventas y tus tortas más vendidas.'),
]
