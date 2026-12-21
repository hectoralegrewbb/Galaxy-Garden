// Robots ayudantes. Cada uno orbita el planeta y hace su trabajo en las parcelas que va pasando.
export const robots = {
  water: {
    id: 'water',
    shopId: 'waterBot',
    name: 'Regador',
    detail: 'riega las que tienen sed',
    price: 140,
    unlockLife: 0.2,
    max: 3,
    frames: ['waterBot0', 'waterBot1'],
    mini: 'miniBot',
    icon: 'robot',
    toast: '¡Robot regador en órbita!',
    speed: 22,
  },
  plant: {
    id: 'plant',
    shopId: 'plantBot',
    name: 'Ayudante',
    detail: 'siembra tus semillas',
    price: 160,
    unlockLife: 0.15,
    max: 2,
    frames: ['plantBot0', 'plantBot1'],
    mini: 'miniBotPlant',
    icon: 'robotPlant',
    toast: '¡Robot ayudante en órbita! Siembra en canteros vacíos con tus semillas',
    speed: 18,
  },
  care: {
    id: 'care',
    shopId: 'careBot',
    name: 'Cuidador',
    detail: 'revive y acelera',
    price: 180,
    unlockLife: 0.25,
    max: 2,
    frames: ['careBot0', 'careBot1'],
    mini: 'miniBotCare',
    icon: 'robotCare',
    toast: '¡Robot cuidador en órbita! Revive marchitas y abona',
    speed: 16,
  },
  harvest: {
    id: 'harvest',
    shopId: 'harvestBot',
    name: 'Recolector',
    detail: 'cosecha a la canasta',
    price: 240,
    unlockLife: 0.35,
    max: 2,
    frames: ['harvestBot0', 'harvestBot1'],
    mini: 'miniBotHarvest',
    icon: 'robotHarvest',
    toast: '¡Robot recolector en órbita! Lo que cosecha va a tu canasta',
    speed: 20,
  },
};

export const robotOrder = ['water', 'plant', 'care', 'harvest'];

// Cuanto dura y cuanto acelera el abono del cuidador
export const careBoost = { seconds: 30, growth: 1.35 };

export function robotByShopId(shopId) {
  return Object.values(robots).find((r) => r.shopId === shopId) || null;
}
