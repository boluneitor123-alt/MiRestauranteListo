// Certificaciones por tipo de restaurante («Certifícate como Dueño de…»), 20 dic 2026.
// Son certificaciones como las otras 8, pero viven en su propio catálogo (el botón
// de abajo de Certificaciones) y no en «Tus retos». Arrancan con 50 lecciones cada
// una (las 5 primeras aquí, las otras 45 en `giros/`), sin video ni examen: se marcan
// «En construcción» hasta tener contenido completo.
// No suman a los conteos que se venden (lecciones de la ruta, número de certificaciones).
//
// Las llaves de tarea son id + posición, como en `route.ts`: no reordenes sin migración.

import type { RouteModule } from './route';
import { CAFETERIA } from './giros/cafeteria';
import { TAQUERIA } from './giros/taqueria';
import { HAMBURGUESERIA } from './giros/hamburgueseria';
import { PIZZERIA } from './giros/pizzeria';
import { ANTOJITOS } from './giros/antojitos';
import { FONDA } from './giros/fonda';
import { SUSHI } from './giros/sushi';
import { POLLOS } from './giros/pollos';
import { TORTERIA } from './giros/torteria';
import { MARISCOS } from './giros/mariscos';


export const GIRO_CATS: RouteModule[] = [
  {
    id: 'cafeteria',
    col: 'accent-2-700',
    name: 'Dueño de una Cafetería',
    desc: 'Tu certificación para abrir una cafetería: café, máquina, pan y lo que de verdad deja dinero.',
    course: true,
    giro: true,
    emoji: '☕',
    tasks: [
      {
        t: '¿Cómo comprar café en mayoreo?',
        h: 'Tostador directo, distribuidor o súper.',
        why: 'El café es tu insumo principal. Si lo compras caro o de calidad que cambia, se te va el margen y el sabor no es el mismo cada semana.',
        n: 'Pide precio por kilo, tiempo de entrega y muestra a dos tostadores o distribuidores de tu ciudad y compáralos.',
      },
      {
        t: '¿Cómo revisar tu máquina de espresso?',
        h: 'Nueva o usada, sin comprar a ciegas.',
        why: 'Es la compra más cara de tu cafetería. Una máquina que falla o que no aguanta tu volumen te deja sin vender en hora pico.',
        n: 'Haz una lista de lo que vas a revisar antes de pagar: presión, temperatura, fugas, refacciones y quién le da servicio cerca de ti.',
      },
      {
        t: '¿Cómo tener pan casero en tu cafetería?',
        h: 'Hacerlo tú, comprarlo hecho o terminarlo en tu horno.',
        why: 'El pan sube lo que gasta cada cliente, pero el que sobra se tira. Hay que decidir cómo tenerlo sin perder dinero.',
        n: 'Escribe tres panes que venderías y, para cada uno, si lo harías tú, lo comprarías hecho o lo hornearías congelado.',
      },
      {
        t: '¿Qué platillo deja más margen?',
        h: 'Lo más vendido no siempre es lo que más deja.',
        why: 'Una bebida puede dejar mucho más que un platillo que cuesta trabajo preparar. Saberlo te dice qué empujar en tu menú.',
        n: 'Costea en Mis números tus tres bebidas y tus dos platillos principales y ordénalos por lo que te dejan.',
      },
      {
        t: '¿Por qué no puedes tener solo bebidas?',
        h: 'Lo que acompaña al café también vende.',
        why: 'Con pura bebida, cada cliente gasta poco. Algo de comer hace que la visita valga más y que regresen a otras horas del día.',
        n: 'Elige dos cosas de comer que acompañen tus bebidas y que puedas preparar sin cocina grande.',
      },
      ...CAFETERIA,
    ],
  },
  {
    id: 'taqueria',
    col: 'accent-700',
    name: 'Dueño de una Taquería',
    desc: 'Tu certificación para abrir una taquería: qué tacos, cuánta carne, cuánto cobrar y cómo no regalarla.',
    course: true,
    giro: true,
    emoji: '🌮',
    tasks: [
      {
        t: '¿Qué tacos te conviene vender?',
        h: 'Pastor, bistec, guisados, carnitas o birria.',
        why: 'Cada tipo de taco pide equipo, horario y compras distintos. Elegirlo bien desde el inicio te ahorra comprar de más.',
        n: 'Escribe qué tacos venderías, en qué horario y qué equipo necesita cada uno.',
      },
      {
        t: '¿Cuántos tacos salen de un kilo de carne?',
        h: 'La carne pierde peso al limpiarla y cocinarla.',
        why: 'Si calculas con el peso crudo, crees que ganas más de lo que ganas. El rendimiento real es el que paga tus gastos.',
        n: 'Pesa un kilo crudo, cocínalo, pésalo otra vez y divide entre los gramos que sirves por taco.',
      },
      {
        t: '¿Cómo evitar regalar carne sin darte cuenta?',
        h: 'El gramaje por taco se mide, no se calcula a ojo.',
        why: 'Unos gramos de más en cada taco, todos los días, se vuelven dinero perdido al final del mes.',
        n: 'Decide cuántos gramos lleva cada taco y pesa diez tacos servidos para ver si se cumple.',
      },
      {
        t: '¿Puesto, cochera o local?',
        h: 'Empieza del tamaño que puedes sostener.',
        why: 'Un local trae renta, depósito y arreglos desde el primer día. Un formato chico te deja probar antes de comprometerte.',
        n: 'Anota lo que te costaría empezar en cada formato y cuál puedes pagar sin pedir prestado.',
      },
      {
        t: '¿Cuántos tacos necesitas vender al día?',
        h: 'Tu meta diaria sale de tus números.',
        why: 'Sin una meta clara no sabes si un día fue bueno o malo, ni si tu taquería se está pagando sola.',
        n: 'Calcula tu punto de equilibrio en Mis números y divídelo entre los días que abres al mes.',
        tool: 'equilibrio',
      },
      ...TAQUERIA,
    ],
  },
  {
    id: 'hamburgueseria',
    col: 'accent-800',
    name: 'Dueño de una Hamburguesería',
    desc: 'Tu certificación para abrir una hamburguesería: tipo de hamburguesa, carne, plancha, combos y reparto.',
    course: true,
    giro: true,
    emoji: '🍔',
    tasks: [
      {
        t: '¿Smash, clásica o artesanal?',
        h: 'El estilo decide tu equipo y tu velocidad.',
        why: 'Cada estilo pide un tiempo de cocción, una carne y un precio distintos. Mezclarlos sin plan complica la cocina.',
        n: 'Elige tu estilo y escribe por qué tu cliente lo preferiría sobre el de la competencia.',
      },
      {
        t: '¿Cómo comprar y porcionar la carne?',
        h: 'Mismo peso en cada medallón.',
        why: 'Si cada medallón pesa distinto, tu costo cambia en cada hamburguesa y el cliente nota la diferencia.',
        n: 'Decide el peso de tu medallón y cotiza la carne con dos proveedores.',
      },
      {
        t: '¿Cuántas hamburguesas saca tu plancha por hora?',
        h: 'La plancha y la freidora marcan tu límite.',
        why: 'En hora pico, el equipo chico hace esperar al cliente y se te van los pedidos a otro lado.',
        n: 'Mide cuántos medallones caben en tu plancha y cuánto tarda cada tanda.',
      },
      {
        t: '¿Qué combo te deja más dinero?',
        h: 'Papas y bebida suben tu ganancia.',
        why: 'Muchas veces la hamburguesa sola deja poco y lo que acompaña es lo que hace que el pedido valga la pena.',
        n: 'Costea en Mis números tu hamburguesa sola y tu combo, y compara lo que te deja cada uno.',
      },
      {
        t: '¿Cómo llega bien una hamburguesa a domicilio?',
        h: 'Empaque, tiempo y comisión de la app.',
        why: 'Una hamburguesa que llega aguada o fría trae malas reseñas, y la comisión de la app se lleva parte de tu ganancia.',
        n: 'Prueba tu empaque: deja una hamburguesa 20 minutos y revisa cómo llega.',
      },
      ...HAMBURGUESERIA,
    ],
  },
  {
    id: 'pizzeria',
    col: 'accent-2-800',
    name: 'Dueño de una Pizzería',
    desc: 'Tu certificación para abrir una pizzería: horno, masa, queso, tamaños, promociones y reparto.',
    course: true,
    giro: true,
    emoji: '🍕',
    tasks: [
      {
        t: '¿Qué horno te conviene?',
        h: 'Gas, eléctrico, de piedra o de banda.',
        why: 'El horno decide cuántas pizzas sacas por hora, cuánto gastas de gas o luz y el espacio que ocupas.',
        n: 'Compara dos hornos: cuántas pizzas caben, cuánto tardan y qué consumen.',
      },
      {
        t: '¿Cuántas pizzas salen de un costal de harina?',
        h: 'La masa se planea, no se improvisa.',
        why: 'Si no sabes cuánta masa preparar, te sobra y se tira o te falta en la noche más fuerte.',
        n: 'Escribe tu receta de masa y calcula cuántas bolas salen y cuánto cuesta cada una.',
      },
      {
        t: '¿Cuánto queso lleva cada pizza?',
        h: 'El queso es lo que más pesa en tu costo.',
        why: 'Servir queso a ojo es la forma más común de que una pizzería pierda dinero sin darse cuenta.',
        n: 'Define los gramos de queso por tamaño y pésalos en tus próximas pizzas.',
      },
      {
        t: '¿Tu 2×1 te deja dinero o te hace perderlo?',
        h: 'Haz la cuenta antes de anunciarlo.',
        why: 'Una promoción mal calculada llena tu cocina pero vacía tu caja.',
        n: 'Costea en Mis números dos pizzas y compara contra el precio de tu promoción.',
      },
      {
        t: '¿Hasta dónde puedes repartir?',
        h: 'Distancia, tiempo y cajas.',
        why: 'Una pizza que tarda demasiado llega fría, y repartir lejos te cuesta más de lo que cobras.',
        n: 'Marca en un mapa la zona a la que llegas en 20 minutos y decide tu radio de entrega.',
      },
      ...PIZZERIA,
    ],
  },
  {
    id: 'antojitos',
    col: 'accent-600',
    name: 'Dueño de un negocio de Antojitos',
    desc: 'Tu certificación para vender antojitos: qué vender, masa, guisados que rinden y empezar desde casa.',
    course: true,
    giro: true,
    emoji: '🫔',
    tasks: [
      {
        t: '¿Qué antojitos te conviene vender?',
        h: 'Gorditas, quesadillas, sopes, tlacoyos…',
        why: 'Los que comparten masa y guisados te dejan ofrecer variedad sin multiplicar tus compras.',
        n: 'Escribe cinco antojitos que puedas hacer con la misma masa y los mismos guisados.',
      },
      {
        t: '¿Cuánto rinde un kilo de masa?',
        h: 'Cuántas piezas y de qué tamaño.',
        why: 'Si cada pieza sale de un tamaño distinto, tu costo y tu precio dejan de cuadrar.',
        n: 'Haz piezas de un kilo de masa, cuéntalas y anota el peso de cada una.',
      },
      {
        t: '¿Cómo usar un guisado en varios platillos?',
        h: 'Un guisado, varios productos.',
        why: 'Cocinar muchos guisados distintos aumenta lo que se echa a perder al final del día.',
        n: 'Elige tres guisados y escribe en qué antojitos usarías cada uno.',
      },
      {
        t: '¿Qué necesitas para empezar desde casa?',
        h: 'Comal, refrigeración y un lugar limpio.',
        why: 'Empezar con lo mínimo te deja probar si tu producto se vende antes de invertir en un local.',
        n: 'Haz la lista del equipo que ya tienes y del que te falta, con su precio.',
      },
      {
        t: '¿Cuánto preparar para no tirar comida?',
        h: 'Produce según lo que vendes.',
        why: 'Lo que sobra y se tira es dinero que ya gastaste. Ajustar la producción es la ganancia más fácil.',
        n: 'Anota durante una semana cuánto preparas y cuánto sobra cada día.',
      },
      ...ANTOJITOS,
    ],
  },
  {
    id: 'fonda',
    col: 'accent-2-600',
    name: 'Dueño de una Fonda',
    desc: 'Tu certificación para abrir una fonda o cocina económica: menú del día, comida corrida y clientes fijos.',
    course: true,
    giro: true,
    emoji: '🍱',
    tasks: [
      {
        t: '¿Cómo armar tu menú del día?',
        h: 'Sopa, arroz, guisado y agua.',
        why: 'Un menú que cambia sin plan te hace comprar de más y cocinar cosas que no se venden.',
        n: 'Arma el menú de una semana completa con lo que puedes comprar en un solo viaje.',
      },
      {
        t: '¿Cuánto te cuesta una comida corrida?',
        h: 'Suma cada tiempo, no solo el guisado.',
        why: 'Muchas fondas cobran por costumbre y no por costo, y trabajan mucho para ganar poco.',
        n: 'Costea en Mis números una comida corrida completa: sopa, arroz, guisado, tortillas y agua.',
      },
      {
        t: '¿Cuántas comidas preparar cada día?',
        h: 'Cocina por lotes y con un número en mente.',
        why: 'Si preparas de más, tiras; si preparas de menos, pierdes clientes que ya no regresan.',
        n: 'Lleva la cuenta de cuántas comidas vendes cada día durante dos semanas.',
      },
      {
        t: '¿Qué hacer con lo que sobra?',
        h: 'Conservar seguro o no preparar de más.',
        why: 'Guardar mal la comida es un riesgo para tus clientes y tirarla es perder lo que ya pagaste.',
        n: 'Escribe cómo vas a guardar lo que sobre y cuándo lo vas a desechar.',
      },
      {
        t: '¿Cómo conseguir clientes fijos?',
        h: 'Oficinas, negocios y pedidos de la semana.',
        why: 'Los clientes que comen contigo toda la semana te dan ventas seguras y te ayudan a planear.',
        n: 'Haz una lista de cinco negocios u oficinas cerca y ofréceles tu menú de la semana.',
      },
      ...FONDA,
    ],
  },
  {
    id: 'sushi',
    col: 'accent-2-900',
    name: 'Dueño de una Sushería',
    desc: 'Tu certificación para abrir una sushería: arroz, pescado, ingredientes caros, menú y promociones.',
    course: true,
    giro: true,
    emoji: '🍣',
    tasks: [
      {
        t: '¿Cuánto arroz lleva cada rollo?',
        h: 'Rendimiento y porción del arroz.',
        why: 'El arroz parece barato, pero mal porcionado cambia el costo y el tamaño de cada rollo.',
        n: 'Prepara una tanda de arroz y anota cuántos rollos salen.',
      },
      {
        t: '¿Cómo comprar pescado seguro?',
        h: 'Proveedor, procedencia y cadena de frío.',
        why: 'El producto crudo es el mayor riesgo de una sushería: un mal proveedor puede enfermar a tus clientes.',
        n: 'Pregunta a dos proveedores cómo transportan y conservan el producto, y de dónde viene.',
      },
      {
        t: '¿Qué ingredientes te encarecen el rollo?',
        h: 'Salmón, camarón, queso crema, aguacate.',
        why: 'Unos cuantos ingredientes se llevan la mayor parte del costo; si no los controlas, el rollo deja poco.',
        n: 'Costea en Mis números tus tres rollos principales e identifica el ingrediente más caro de cada uno.',
      },
      {
        t: '¿Cómo hacer un menú que comparta ingredientes?',
        h: 'Muchos rollos, pocos insumos.',
        why: 'Un menú largo con ingredientes distintos llena tu refrigerador de cosas que se echan a perder.',
        n: 'Arma ocho rollos usando solo diez ingredientes.',
      },
      {
        t: '¿Te conviene el 2×1 en sushi?',
        h: 'Haz la cuenta con el costo real.',
        why: 'Con ingredientes caros, una promoción mal pensada puede venderse mucho y dejarte sin ganancia.',
        n: 'Calcula lo que te queda vendiendo dos rollos al precio de la promoción.',
      },
      ...SUSHI,
    ],
  },
  {
    id: 'pollos',
    col: 'accent-900',
    name: 'Dueño de una Pollería',
    desc: 'Tu certificación para abrir una venta de pollos asados: equipo, compra, tandas, combustible y paquetes.',
    course: true,
    giro: true,
    emoji: '🍗',
    tasks: [
      {
        t: '¿Rostizador, parrilla u horno?',
        h: 'Cuántos pollos por tanda.',
        why: 'El equipo decide cuántos pollos puedes sacar en tu hora más fuerte y cuánto gastas en combustible.',
        n: 'Compara dos equipos: capacidad por tanda, tiempo de cocción y consumo.',
      },
      {
        t: '¿Cómo comprar el pollo?',
        h: 'Tamaño parejo y buen rendimiento.',
        why: 'Si los pollos vienen de tamaños distintos, tu costo y tu porción cambian todos los días.',
        n: 'Cotiza con dos proveedores el precio, el peso promedio y los días de entrega.',
      },
      {
        t: '¿Cuántos pollos preparar por tanda?',
        h: 'Escalona según la hora.',
        why: 'Si cocinas todo al mismo tiempo, te sobra en la tarde; si cocinas poco, se te acaba al mediodía.',
        n: 'Anota cuántos pollos vendes por hora un fin de semana.',
      },
      {
        t: '¿Cuánto te cuesta el gas o el carbón por pollo?',
        h: 'El combustible también es costo.',
        why: 'Muchos olvidan el combustible al poner precio, y es un gasto que crece con cada tanda.',
        n: 'Mide cuánto combustible gastas en un día y divídelo entre los pollos que vendiste.',
      },
      {
        t: '¿Qué paquete familiar te conviene?',
        h: 'Pollo, tortillas, papas y salsa.',
        why: 'El paquete sube lo que gasta cada cliente y facilita la decisión de compra.',
        n: 'Costea en Mis números un paquete y compara su precio con vender cada cosa por separado.',
      },
      ...POLLOS,
    ],
  },
  {
    id: 'torteria',
    col: 'accent-2-500',
    name: 'Dueño de una Tortería',
    desc: 'Tu certificación para abrir una tortería: pan, porciones, menú con pocos ingredientes y servicio rápido.',
    course: true,
    giro: true,
    emoji: '🥪',
    tasks: [
      {
        t: '¿Cómo conseguir buen pan todos los días?',
        h: 'Proveedor, entrega y lo que sobra.',
        why: 'El pan es la base de tu producto: si llega tarde o malo, no vendes, y el que sobra se endurece.',
        n: 'Cotiza con dos panaderías el precio, la hora de entrega y si te cambian lo que sobra.',
      },
      {
        t: '¿Cuánto lleva cada torta?',
        h: 'Jamón, milanesa, queso, aguacate.',
        why: 'Servir a ojo hace que cada torta cueste distinto y que el cliente reciba algo diferente cada vez.',
        n: 'Define las porciones de tus tres tortas más vendidas y pésalas.',
      },
      {
        t: '¿Cómo hacer muchas tortas con pocos ingredientes?',
        h: 'Un menú que se arma por piezas.',
        why: 'Con pocos ingredientes compras mejor, se echa a perder menos y el cliente igual tiene variedad.',
        n: 'Arma diez tortas distintas usando solo ocho ingredientes.',
      },
      {
        t: '¿Cómo atender rápido en la hora pico?',
        h: 'Plancha, armado y entrega en orden.',
        why: 'En la hora de la comida, cada minuto de espera es un cliente que se va a otro lado.',
        n: 'Dibuja cómo acomodarías tu plancha, tu mesa de armado y tu caja.',
      },
      {
        t: '¿A qué hora vendes más?',
        h: 'Desayuno, trabajadores o estudiantes.',
        why: 'Saber tu horario fuerte te dice cuándo abrir, cuánto preparar y cuándo necesitas ayuda.',
        n: 'Observa una tortería cerca de tu zona y anota sus horas con más clientes.',
      },
      ...TORTERIA,
    ],
  },
  {
    id: 'mariscos',
    col: 'accent-2-700',
    name: 'Dueño de una Marisquería',
    desc: 'Tu certificación para abrir una marisquería: compra, rendimiento real, cadena de frío y temporadas.',
    course: true,
    giro: true,
    emoji: '🦐',
    tasks: [
      {
        t: '¿Cómo recibir el producto del proveedor?',
        h: 'Frescura, procedencia y temperatura.',
        why: 'Lo que aceptas en la puerta es lo que sirves. Recibir producto en mal estado pone en riesgo a tus clientes.',
        n: 'Escribe lo que vas a revisar cada vez que te entreguen producto y qué harás si algo no está bien.',
      },
      {
        t: '¿Cuánto rinde realmente un kilo de camarón?',
        h: 'Comprado, limpio y aprovechable.',
        why: 'Lo que pagas es el peso comprado, pero lo que vendes es lo limpio. La diferencia es tu costo real.',
        n: 'Pesa un kilo antes y después de limpiarlo y calcula el costo del kilo aprovechable.',
      },
      {
        t: '¿Cómo mantener la cadena de frío?',
        h: 'Del proveedor a tu refrigerador sin romperla.',
        why: 'Si el producto pierde el frío, aunque lo vuelvas a enfriar, el riesgo para tus clientes ya está ahí.',
        n: 'Revisa la temperatura de tu refrigeración y define dónde se guarda cada producto.',
      },
      {
        t: '¿Qué hacer cuando sube el precio del producto?',
        h: 'Precios que cambian por temporada.',
        why: 'Si tu menú no se ajusta cuando sube el producto, terminas vendiendo con pérdida sin darte cuenta.',
        n: 'Elige tres platillos de tu menú y decide qué harías si su ingrediente principal sube de precio.',
      },
      {
        t: '¿Cómo prepararte para la temporada fuerte?',
        h: 'Fines de semana y Cuaresma.',
        why: 'En temporada alta vendes más, pero también se te puede acabar el producto o el espacio para guardarlo.',
        n: 'Anota qué días o temporadas esperas vender más y cuánto producto y espacio necesitarías.',
      },
      ...MARISCOS,
    ],
  },
];
