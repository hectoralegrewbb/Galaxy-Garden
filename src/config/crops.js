// Cultivos. stageTimes: segundos regados para pasar de etapa 0->1, 1->2 y 2->3 (3 = listo).
// regrow: los que vuelven a dar fruto despues de cosechar.
export const crops = {
  radish: {
    id: 'radish',
    name: 'Rábano',
    kind: 'verdura',
    cost: 4,
    price: 10,
    yield: 1,
    stageTimes: [7, 9, 11],
    regrow: null,
    lifeGain: 0.25,
    unlockLife: 0,
    sprites: ['sprout', 'radish1', 'radish2', 'radish3'],
    mini: ['miniSprout', 'miniGrow', 'miniGrow', 'miniRadish'],
    icon: 'radish',
    bigIcon: 'radish3',
  },
  carrot: {
    id: 'carrot',
    name: 'Zanahoria',
    kind: 'verdura',
    cost: 8,
    price: 21,
    yield: 1,
    stageTimes: [9, 14, 18],
    regrow: null,
    lifeGain: 0.3,
    unlockLife: 0,
    sprites: ['sprout', 'carrot1', 'carrot2', 'carrot3'],
    mini: ['miniSprout', 'miniGrow', 'miniGrow', 'miniCarrot'],
    icon: 'carrot',
    bigIcon: 'carrot3',
  },
  tomato: {
    id: 'tomato',
    name: 'Tomate',
    kind: 'planta',
    cost: 15,
    price: 9,
    yield: 2,
    stageTimes: [10, 16, 22],
    regrow: { toStage: 2, harvests: 3 },
    lifeGain: 0.2,
    unlockLife: 0.15,
    sprites: ['sprout', 'tomato1', 'tomato2', 'tomato3'],
    mini: ['miniSprout', 'miniGrow', 'miniGrow', 'miniTomato'],
    icon: 'tomato',
    bigIcon: 'tomato3',
  },
  sunflower: {
    id: 'sunflower',
    name: 'Girasol',
    kind: 'flor',
    cost: 20,
    price: 46,
    yield: 1,
    stageTimes: [12, 16, 24],
    regrow: null,
    lifeGain: 0.5,
    unlockLife: 0.3,
    sprites: ['sprout', 'sunflower1', 'sunflower2', 'sunflower3'],
    mini: ['miniSprout', 'miniGrow', 'miniGrow', 'miniSunflower'],
    icon: 'sunflower',
    bigIcon: 'sunflower3',
  },
  apple: {
    id: 'apple',
    name: 'Manzano',
    kind: 'frutal',
    cost: 70,
    price: 8,
    yield: 3,
    stageTimes: [18, 34, 40],
    regrow: { toStage: 2, harvests: Infinity },
    lifeGain: 0.3,
    unlockLife: 0.45,
    sprites: ['sprout', 'appleTree1', 'appleTree2', 'appleTree3'],
    mini: ['miniSprout', 'miniApple1', 'miniApple2', 'miniApple3'],
    icon: 'apple',
    bigIcon: 'bigApple',
  },
};

export const cropOrder = ['radish', 'carrot', 'tomato', 'sunflower', 'apple'];

export const care = {
  dryPerSecond: 1 / 38, // humedad que pierde una parcela por segundo
  wiltAfter: 12, // segundos seca antes de marchitarse
  thirstyBelow: 0.3, // muestra el aviso de sed
  waterBelow: 0.75, // la accion riega si la humedad esta por debajo de esto
  lifeWhileGrowing: 0.01, // vida que gana la parcela por segundo creciendo regada
};
