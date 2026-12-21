// Marisquería: lecciones 6 a 50 (las 5 primeras viven en certificacionesGiro.ts). En construcción.
import { leccion as L } from './leccion';

export const MARISCOS = [
  // Concepto
  L('¿Marisquería con mesas, de puesto o para llevar?', 'El formato decide tu inversión.', 'Cada formato pide un equipo de frío, un local y un permiso distintos.', 'Elige tu formato y escribe por qué.'),
  L('¿Quién va a comer en tu marisquería?', 'Familias, grupos, fines de semana.', 'Tu cliente define tu horario, tu menú y tu precio.', 'Describe a tu cliente y cuándo come mariscos.'),
  L('¿Qué estilo de mariscos vas a vender?', 'Cocteles, ceviches, aguachiles, cocidos.', 'Cada estilo pide insumos y preparación distintos.', 'Elige tu estilo y anota qué insumos pide.'),
  L('¿Qué hace especial a tu marisquería?', 'Frescura, sazón, salsas o precio.', 'Hay marisquerías en muchas zonas; necesitas una razón para que te elijan.', 'Escribe en una frase por qué comerían contigo.'),
  L('¿Dónde poner tu marisquería?', 'Paso de gente y estacionamiento.', 'Una marisquería recibe grupos y familias; el lugar debe ser cómodo para llegar.', 'Revisa el paso de gente y dónde se estacionarían tus clientes.'),
  // Compras
  L('¿Cómo elegir a tu proveedor de mariscos?', 'Confianza, frecuencia y constancia.', 'Tu proveedor es la base de tu seguridad y tu sabor.', 'Cotiza con dos proveedores y pregunta de dónde viene su producto.'),
  L('¿Producto fresco o congelado?', 'Cada uno tiene su lugar.', 'El congelado bien manejado puede ser seguro y estable; el fresco pide rotación rápida.', 'Decide qué productos comprarás frescos y cuáles congelados.'),
  L('¿Cómo descongelar el producto de forma segura?', 'En refrigeración, no al aire.', 'Descongelar mal es uno de los riesgos más comunes con mariscos.', 'Escribe cómo y con cuánto tiempo vas a descongelar.'),
  L('¿Cuánto comprar para no tirar?', 'Según lo que vendes.', 'El marisco que no se vende se echa a perder rápido y es caro.', 'Anota durante dos semanas cuánto compras y cuánto sobra.'),
  L('¿Cómo limpiar y porcionar el producto?', 'Rendimiento y porciones.', 'Cómo limpias y porcionas decide tu costo real.', 'Define la porción de cada platillo y pésala.'),
  // Seguridad
  L('¿Cómo separar crudo y cocido en tu cocina?', 'Tablas, utensilios y espacios.', 'Mezclar crudo y cocido es un riesgo para tus clientes.', 'Define tablas y utensilios para crudo y para cocido.'),
  L('¿Cómo avisar en tu menú los platillos crudos?', 'Información clara.', 'Tus clientes merecen saber qué platillos llevan producto crudo.', 'Marca en tu menú los platillos con producto crudo.'),
  L('¿Cómo manejar el limón y la cebolla en tu marisquería?', 'Insumos de todos los días.', 'Son insumos que se usan en casi todo y suben de precio seguido.', 'Calcula cuánto limón y cebolla usas al día.'),
  L('¿Cómo cuidar la higiene en tu marisquería?', 'Manos, superficies y frío.', 'Con mariscos la higiene no es opcional.', 'Escribe tu lista de higiene diaria.'),
  // Equipo
  L('¿Qué refrigeración necesita tu marisquería?', 'Refrigerador, congelador y hielo.', 'Sin buen frío no puedes guardar producto de forma segura.', 'Calcula el espacio de frío que necesitas.'),
  L('¿Qué equipo necesita tu marisquería?', 'Mesas, estufa, licuadora, refrigeración.', 'El equipo correcto te deja trabajar rápido y seguro.', 'Haz la lista de equipo con precios.'),
  L('¿Cómo tener hielo suficiente?', 'Comprado o hecho por ti.', 'El hielo mantiene el producto frío y se usa en bebidas.', 'Calcula cuánto hielo necesitas al día y de dónde lo sacarás.'),
  L('¿Cómo acomodar tu cocina de mariscos?', 'Recepción, preparación y servicio.', 'Una cocina mal acomodada mezcla crudo con cocido y alarga los pedidos.', 'Dibuja tu cocina y marca el camino del producto.'),
  // Menú y precios
  L('¿Cuántos platillos tener en tu menú?', 'Pocos que compartan producto.', 'Más platillos es más producto que se puede echar a perder.', 'Arma tu menú usando los mismos productos en varios platillos.'),
  L('¿Cómo hacer tus salsas para mariscos?', 'Recetas fijas.', 'Las salsas te distinguen y deben saber igual siempre.', 'Escribe la receta de tus salsas con cantidades.'),
  L('¿Cuánto cuesta un coctel de verdad?', 'Producto, salsa, verduras, vaso.', 'Si no sabes tu costo, tu precio es una adivinanza.', 'Costea en Mis números tus tres platillos más vendidos.'),
  L('¿Cómo poner precio a tus platillos de mariscos?', 'Costo, competencia y tu cliente.', 'Con producto caro, un precio bajo te deja sin ganancia.', 'Compara tu costo con los precios de tu competencia.'),
  L('¿Te conviene vender por kilo o por platillo?', 'Dos formas de cobrar.', 'La forma de vender cambia cuánto gasta cada cliente y cómo controlas tu producto.', 'Decide cómo vas a vender cada platillo.'),
  L('¿Qué bebidas vender en tu marisquería?', 'Aguas, refrescos y más.', 'Las bebidas dejan buena ganancia y acompañan cada comida.', 'Elige tus bebidas y calcula cuánto te deja cada una.'),
  L('¿Cómo armar platillos para compartir?', 'Grupos y familias.', 'Los platillos para compartir suben el pedido de cada mesa.', 'Arma un platillo para compartir y costéalo.'),
  // Operación
  L('¿Cuántas personas necesita tu marisquería?', 'Cocina, servicio y caja.', 'Con poca gente se atrasan las mesas; con mucha, se va tu ganancia.', 'Anota cuántas personas necesitas en tu hora fuerte.'),
  L('¿Cómo preparar platillos iguales cada vez?', 'Recetas y porciones.', 'Si cada quien prepara distinto, tu costo y tu sabor cambian.', 'Escribe la receta de tu platillo más vendido.'),
  L('¿Cómo atender a grupos grandes?', 'Mesas, tiempos y pedidos.', 'Un grupo mal atendido se va molesto aunque la comida sea buena.', 'Define cómo vas a tomar y sacar los pedidos de un grupo.'),
  L('¿Qué limpiar al cerrar tu marisquería?', 'Cocina, refrigeración y comedor.', 'Los olores y restos atraen plagas.', 'Haz tu lista de limpieza de cierre.'),
  L('¿Qué hacer con el producto que sobró?', 'Guardar seguro o desechar.', 'Con mariscos, ante la duda, lo seguro es desechar.', 'Define qué haces con lo que sobra y cuándo se desecha.'),
  // Reparto
  L('¿Te conviene vender mariscos para llevar?', 'Empaque y frío.', 'Un coctel o ceviche que llega tibio es un riesgo y una queja.', 'Prueba un empaque que mantenga el frío.'),
  L('¿Te conviene vender mariscos por apps de reparto?', 'Comisión y frío.', 'La comisión y el tiempo de entrega pesan con producto delicado.', 'Costea un platillo vendido por app con su comisión.'),
  // Números
  L('¿Cuánto cuesta abrir tu marisquería?', 'Equipo, local y arranque.', 'Si no sumas todo, te quedas sin dinero antes de abrir.', 'Arma tu presupuesto en Mis números.'),
  L('¿Cuáles son los gastos fijos de tu marisquería?', 'Renta, luz, gas, hielo, sueldos.', 'Se pagan aunque no vendas un platillo.', 'Anota tus gastos fijos en Mis números.'),
  L('¿Cuántos platillos necesitas vender al día?', 'Tu meta diaria.', 'Sin meta no sabes si tu marisquería se paga sola.', 'Calcula tu punto de equilibrio en Mis números.'),
  L('¿Cómo controlar la merma de mariscos?', 'Lo que se tira por caducidad o mala compra.', 'Con producto caro, cada cosa que se tira pesa mucho.', 'Anota durante una semana lo que tiras y por qué.'),
  L('¿Cómo llevar tu inventario de mariscos?', 'Lo que entra y lo que sale.', 'Sin inventario no sabes si se pierde producto ni cuándo comprar.', 'Haz una hoja con tus productos principales y cuéntalos cada semana.'),
  // Ventas
  L('¿Cómo darte a conocer con tu marisquería?', 'Fotos, vecinos y redes.', 'Los mariscos se venden por cómo se ven y por recomendación.', 'Toma diez fotos de tus platillos con buena luz.'),
  L('¿Cómo aparecer en Google Maps con tu marisquería?', 'Ficha, fotos y horario.', 'Mucha gente busca mariscos cerca antes de salir.', 'Crea tu ficha con fotos y horario.'),
  L('¿Cómo hacer que tu cliente regrese por mariscos?', 'Frescura y sabor parejo.', 'Un cliente que regresa cada fin de semana es la base de tu marisquería.', 'Piensa en un detalle que haga regresar a tu cliente.'),
  L('¿Cómo vender más entre semana en tu marisquería?', 'Días flojos.', 'Muchas marisquerías venden casi todo en fin de semana.', 'Piensa en una promoción para tus días flojos.'),
  // Permisos y apertura
  L('¿Qué permisos necesita tu marisquería?', 'Depende de tu municipio.', 'Abrir sin permisos puede costarte multas o una clausura.', 'Pregunta en tu municipio qué necesitas.'),
  L('¿Qué revisar antes de abrir tu marisquería?', 'Frío, insumos, permisos y equipo humano.', 'Abrir con algo pendiente hace que el primer día salga mal.', 'Haz tu lista de revisión final.'),
  L('¿Cómo probar tu menú antes de abrir?', 'Degustación con conocidos.', 'Probar con conocidos te muestra qué ajustar antes de los clientes de verdad.', 'Invita a conocidos a probar tu menú y pide su opinión.'),
  L('¿Cómo medir tu primer mes en la marisquería?', 'Ventas, merma y lo más pedido.', 'El primer mes te dice cuánto comprar y qué platillos dejar.', 'Anota cada semana tus ventas y tus platillos más vendidos.'),
]
