// Cartas: la historia corta que lleva de la mano. Una por vez, sin apuro y sin forma de perder.
// goal.type se mide en model/book.js. gift: llega al abrir la carta. reward: al cumplirla.
export const letters = [
  {
    id: 'welcome', from: 'abuela', title: 'Tierra nueva',
    text: '¡Vecino! Este planeta no da ni una lechuga desde que yo era chica. Empezá con poco: cuatro semillas.',
    goal: { type: 'plant', target: 4, text: 'Sembrá 4 veces' },
    reward: { money: 15, seeds: { lettuce: 3 } }, thanks: 'Ya huele distinto. Te mando lechugas.',
  },
  {
    id: 'soup', from: 'abuela', title: 'Sopa de la tarde',
    text: 'Con tres rábanos hago una sopa para toda la cooperativa. Regalos no: te la pago.',
    goal: { type: 'harvest', crop: 'radish', target: 3, text: 'Cosechá 3 rábanos' },
    reward: { money: 20, seeds: { carrot: 3 } }, thanks: 'Quedó picante. Repitieron todos.',
  },
  {
    id: 'friends', from: 'maestra', title: 'Buenos vecinos',
    text: 'Dato de la clase de hoy: algunas plantas se llevan bien. Poné un rábano al lado de una lechuga y mirá cómo crecen.',
    gift: { seeds: { radish: 2, lettuce: 2 } },
    goal: { type: 'friends', target: 1, text: 'Juntá dos plantas amigas' },
    reward: { money: 25, seeds: { tomato: 3 } }, thanks: 'Sobresaliente. En la nave dice quién es amigo de quién.',
  },
  {
    id: 'firstTree', from: 'pibe', title: 'Un árbol con nombre',
    text: 'Te mando un manzano. Yo le puse Ramiro. Va detrás de los cultivos, que tiene vértigo.',
    gift: { seeds: { apple: 1 } },
    goal: { type: 'plantTree', target: 1, text: 'Plantá un árbol' },
    reward: { money: 40 }, thanks: '¿Ramiro está bien? Decile que le mando saludos.',
  },
  {
    id: 'firstOrder', from: 'chef', title: 'El primer pedido',
    text: 'Abrí restaurante en un anillo de Saturno y me falta lo principal: la comida. Mirá los pedidos del cuaderno.',
    goal: { type: 'orders', target: 1, text: 'Entregá un pedido' },
    reward: { money: 40, seeds: { strawberry: 3 } }, thanks: 'Los clientes aplaudieron. Uno lloró, pero era alérgico al ajo.',
  },
  {
    id: 'rain', from: 'maestra', title: 'Cuaderno del clima',
    text: 'Estamos anotando el clima de cada planeta. ¿Me avisás cuando llueva en el tuyo?',
    goal: { type: 'weather', kind: 'rain', target: 1, absolute: true, text: 'Viví una lluvia' },
    reward: { money: 30, seeds: { corn: 3 } }, thanks: 'Anotado. ¿Viste el arcoíris? Con eso crece todo más rápido.',
  },
  {
    id: 'life25', from: 'abuela', title: 'Se ve verde',
    text: 'Desde mi ventana ya se ve una manchita verde. Quiero verla más grande.',
    goal: { type: 'life', target: 25, absolute: true, text: 'Llevá el planeta al 25% de vida' },
    reward: { money: 60, seeds: { lemon: 1 } }, thanks: 'Le saqué una foto. Va a la heladera.',
  },
  {
    id: 'robot', from: 'capitan', title: 'Personal de apoyo',
    text: 'Un capitán no riega solo. Conseguí un robot en la nave. No comen y casi no se quejan.',
    goal: { type: 'robots', target: 1, absolute: true, text: 'Comprá un robot' },
    reward: { money: 90 }, thanks: 'Trátelo bien. Yo empecé de regador.',
  },
  {
    id: 'stars', from: 'pibe', title: 'Estrellas caídas',
    text: '¡Vi en el pronóstico que se viene una lluvia de estrellas! Las que caen se pueden juntar. Caminá hasta ellas.',
    nextWeather: 'stars',
    goal: { type: 'stardust', target: 3, text: 'Juntá 3 estrellas caídas' },
    reward: { seeds: { moon: 1 } }, thanks: 'Con eso y un poco de tierra sale un árbol lunar. En serio.',
  },
  {
    id: 'golden', from: 'chef', title: 'Edición dorada',
    text: 'A veces una planta sale dorada. Pasa más si nunca se marchita y tiene una amiga al lado. Necesito verla.',
    goal: { type: 'golden', target: 1, text: 'Cosechá una planta dorada' },
    reward: { money: 120 }, thanks: 'La puse en la vidriera. Nadie la puede tocar. Ni yo.',
  },
  {
    id: 'variety', from: 'maestra', title: 'Herbario del aula',
    text: 'Estamos armando un herbario. Nos sirve una cosecha de cada cosa: con seis distintas llenamos la pared.',
    goal: { type: 'kinds', target: 6, absolute: true, text: 'Cosechá 6 cosas distintas' },
    reward: { money: 90, seeds: { blueberry: 3 } }, thanks: 'La pared quedó preciosa. Y huele a ensalada.',
  },
  {
    id: 'orders5', from: 'chef', title: 'Cliente fijo',
    text: 'Ya no imagino la carta sin tus verduras. ¿Seguimos?',
    goal: { type: 'orders', target: 4, text: 'Entregá 4 pedidos más' },
    reward: { money: 100, seeds: { grape: 3 } }, thanks: 'Te puse una mesa con tu nombre.',
  },
  {
    id: 'travel', from: 'capitan', title: 'Otro cielo',
    text: 'Hay planetas secos por todos lados. Te cargo un bidón: elegí uno en la vista galaxia.',
    gift: { fuel: 1 },
    goal: { type: 'planets', target: 2, absolute: true, text: 'Visitá otro planeta' },
    reward: { money: 150 }, thanks: 'Buen aterrizaje. Bueno, aterrizaje.',
  },
  {
    id: 'life75', from: 'abuela', title: 'Casi un jardín',
    text: 'Ya no hace falta el telescopio. Falta poquito para que sea un jardín de verdad.',
    goal: { type: 'life', target: 75, absolute: true, text: 'Llevá un planeta al 75% de vida' },
    reward: { money: 250, seeds: { cherry: 1 } }, thanks: 'Cuando florezca el cerezo, avisame. Voy con mate.',
  },
  {
    id: 'garden', from: 'abuela', title: 'El jardín de todos',
    text: 'La cooperativa entera quiere venir de visita. Que encuentren el planeta como lo soñamos.',
    goal: { type: 'life', target: 100, absolute: true, text: 'Llevá un planeta al 100% de vida' },
    reward: { money: 500, seeds: { starflower: 5 } }, thanks: 'Vinieron todos. Hasta Ramiro parecía más alto.',
  },
];
