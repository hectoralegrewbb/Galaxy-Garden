// Cultivos y arboles. stageTimes: segundos regados para pasar de etapa 0->1, 1->2 y 2->3 (3 = listo).
// regrow: los que vuelven a dar fruto despues de cosechar. thirst: cuanto se secan (1 = normal).
// friends: con quien se llevan bien al lado (crecen mas rapido y dan mas doradas).
// El dibujo sale del id: canteros en art/flora/beds.js, arboles en art/flora/trees.js.
const bed = (id, name, kind, data) => ({ id, name, kind, slot: 'bed', yield: 1, regrow: null, friends: [], ...data });
// Frutales: van en la capa de atras. Caros, pero dan mucha fruta para siempre y se secan mas despacio.
const tree = (id, name, data) => ({ id, name, kind: 'frutal', slot: 'tree', thirst: 0.5, friends: [], regrow: { toStage: 2, harvests: Infinity }, ...data });

const list = [
  bed('radish', 'Rábano', 'verdura', { cost: 4, price: 10, stageTimes: [7, 9, 11], lifeGain: 0.25, unlockLife: 0, friends: ['lettuce'] }),
  bed('lettuce', 'Lechuga', 'verdura', { cost: 6, price: 14, stageTimes: [6, 8, 10], lifeGain: 0.25, unlockLife: 0.05, friends: ['radish', 'strawberry'] }),
  bed('carrot', 'Zanahoria', 'verdura', { cost: 8, price: 21, stageTimes: [9, 14, 18], lifeGain: 0.3, unlockLife: 0, friends: ['tomato'] }),
  bed('tomato', 'Tomate', 'planta', { cost: 15, price: 9, yield: 2, stageTimes: [10, 16, 22], regrow: { toStage: 2, harvests: 3 }, lifeGain: 0.2, unlockLife: 0.15, friends: ['carrot'] }),
  bed('strawberry', 'Frutilla', 'fruta', { cost: 12, price: 7, yield: 2, stageTimes: [9, 12, 16], regrow: { toStage: 2, harvests: 4 }, lifeGain: 0.2, unlockLife: 0.2, friends: ['lettuce', 'blueberry'] }),
  bed('corn', 'Maíz', 'cereal', { cost: 18, price: 40, stageTimes: [11, 16, 22], lifeGain: 0.35, unlockLife: 0.25, friends: ['pumpkin', 'watermelon'] }),
  bed('blueberry', 'Arándano', 'fruta', { cost: 26, price: 9, yield: 3, stageTimes: [12, 18, 20], regrow: { toStage: 2, harvests: 5 }, lifeGain: 0.2, unlockLife: 0.3, friends: ['strawberry'] }),
  bed('sunflower', 'Girasol', 'flor', { cost: 20, price: 46, stageTimes: [12, 16, 24], lifeGain: 0.5, unlockLife: 0.3, friends: ['grape', 'pineapple'] }),
  bed('watermelon', 'Sandía', 'fruta', { cost: 34, price: 88, stageTimes: [16, 26, 34], lifeGain: 0.45, unlockLife: 0.35, friends: ['corn'] }),
  bed('pumpkin', 'Calabaza', 'verdura', { cost: 30, price: 85, stageTimes: [16, 24, 32], lifeGain: 0.45, unlockLife: 0.4, friends: ['corn'] }),
  bed('grape', 'Uva', 'fruta', { cost: 40, price: 10, yield: 4, stageTimes: [14, 22, 24], regrow: { toStage: 2, harvests: 6 }, lifeGain: 0.25, unlockLife: 0.45, friends: ['sunflower'] }),
  bed('pineapple', 'Ananá', 'fruta', { cost: 45, price: 112, stageTimes: [18, 28, 38], lifeGain: 0.5, unlockLife: 0.55, friends: ['sunflower'] }),
  bed('starflower', 'Flor estelar', 'flor', { cost: 60, price: 150, stageTimes: [20, 30, 40], lifeGain: 0.6, unlockLife: 0.65, nightGrowth: 2, friends: ['pineapple'] }),

  tree('apple', 'Manzano', { cost: 70, price: 8, yield: 4, stageTimes: [18, 34, 40], lifeGain: 0.4, unlockLife: 0.1 }),
  tree('lemon', 'Limonero', { cost: 90, price: 9, yield: 4, stageTimes: [20, 34, 38], lifeGain: 0.4, unlockLife: 0.2 }),
  tree('orange', 'Naranjo', { cost: 120, price: 10, yield: 5, stageTimes: [22, 40, 45], lifeGain: 0.45, unlockLife: 0.3 }),
  tree('cherry', 'Cerezo', { cost: 150, price: 6, yield: 10, stageTimes: [24, 40, 46], lifeGain: 0.45, unlockLife: 0.4 }),
  tree('peach', 'Duraznero', { cost: 170, price: 12, yield: 5, stageTimes: [24, 44, 48], lifeGain: 0.45, unlockLife: 0.45 }),
  tree('banana', 'Bananero', { cost: 200, price: 13, yield: 6, stageTimes: [26, 48, 50], thirst: 0.45, lifeGain: 0.5, unlockLife: 0.5 }),
  tree('avocado', 'Palto', { cost: 230, price: 14, yield: 5, stageTimes: [28, 50, 54], lifeGain: 0.5, unlockLife: 0.55 }),
  tree('coconut', 'Cocotero', { cost: 260, price: 18, yield: 4, stageTimes: [30, 52, 56], thirst: 0.35, lifeGain: 0.5, unlockLife: 0.6 }),
  // Se paga con polvo de estrellas, no con monedas
  tree('moon', 'Árbol lunar', { cost: 0, stardust: 5, price: 45, yield: 3, stageTimes: [30, 50, 60], lifeGain: 0.6, unlockLife: 0.2, nightGrowth: 2 }),
];

export const crops = Object.fromEntries(list.map((crop) => [crop.id, crop]));
export const cropOrder = list.filter((crop) => crop.slot === 'bed').map((crop) => crop.id);
export const treeOrder = list.filter((crop) => crop.slot === 'tree').map((crop) => crop.id);
export const seedOrder = [...cropOrder, ...treeOrder];

export function slotOf(cropId) {
  return crops[cropId] && crops[cropId].slot === 'tree' ? 'tree' : 'bed';
}

export const areFriends = (a, b) => Boolean(crops[a] && crops[b]) && (crops[a].friends.includes(b) || crops[b].friends.includes(a));

export const care = {
  dryPerSecond: 1 / 38, // humedad que pierde una parcela por segundo
  wiltAfter: 12, // segundos seca antes de marchitarse
  thirstyBelow: 0.3, // muestra el aviso de sed
  waterBelow: 0.75, // la accion riega si la humedad esta por debajo de esto
  lifeWhileGrowing: 0.01, // vida que gana la parcela por segundo creciendo regada
};

// Buenos vecinos y cosecha dorada
export const friendGrowth = 1.2;
export const golden = {
  base: 0.03, // siempre puede salir una
  cared: 0.04, // nunca se marchito
  friend: 0.06, // tiene un amigo al lado
  rainbow: 0.15, // maduro bajo el arcoiris
  worth: 3, // cuanto vale contra una comun
};
