// Los vecinos de la Cooperativa Galactica: mandan cartas y pedidos. gifts: regalo al llegar a esos corazones.
export const neighbors = {
  abuela: {
    name: 'Abuela Nebulosa',
    short: 'Abuela',
    lines: ['Es para la torta del domingo.', 'Vienen los nietos y comen como cometas.', 'Me encargaron una sopa para toda la cuadra.'],
    gifts: { 3: { seeds: { cherry: 1 }, text: 'Un cerezo de su patio' }, 6: { seeds: { peach: 1 }, text: 'Un duraznero' }, 10: { stardust: 8, text: 'Polvo de estrellas de su cajita' } },
  },
  capitan: {
    name: 'Capitán Tuerca',
    short: 'Capitán',
    lines: ['Provisiones para el viaje largo.', 'La tripulación pide algo que no sea lata.', 'Mi manual dice: coma sano. Yo cumplo.'],
    gifts: { 3: { fuel: 1, text: 'Un bidón de combustible' }, 6: { money: 200, text: 'Una propina de capitán' }, 10: { fuel: 3, text: 'Tres bidones de combustible' } },
  },
  maestra: {
    name: 'Maestra Cometa',
    short: 'Maestra',
    lines: ['Mañana dibujamos naturaleza muerta.', 'Los chicos nunca vieron una de verdad.', 'Es para la feria de ciencias.'],
    gifts: { 3: { seeds: { sunflower: 4 }, text: 'Semillas de girasol del aula' }, 6: { seeds: { blueberry: 4 }, text: 'Semillas de arándano' }, 10: { seeds: { starflower: 4 }, text: 'Semillas de flor estelar' } },
  },
  chef: {
    name: 'Chef Saturno',
    short: 'Chef',
    lines: ['El plato del día depende de vos.', 'Hoy viene un crítico. Uno bueno, espero.', 'Lo quiero fresco, no apurado.'],
    gifts: { 3: { money: 120, text: 'Su parte de las propinas' }, 6: { seeds: { pineapple: 3 }, text: 'Semillas de ananá' }, 10: { seeds: { avocado: 1 }, text: 'Un palto' } },
  },
  pibe: {
    name: 'Pibe Órbita',
    short: 'Pibe',
    lines: ['Es para la merienda. Bueno, y para la cena.', 'Mi hámster espacial tiene hambre.', 'Le aposté a mi hermana que podías.'],
    gifts: { 3: { stardust: 3, text: 'Su colección de polvo de estrellas' }, 6: { seeds: { coconut: 1 }, text: 'Un coco que encontró' }, 10: { seeds: { moon: 1 }, text: 'Un plantín lunar' } },
  },
};
export const neighborOrder = Object.keys(neighbors);
