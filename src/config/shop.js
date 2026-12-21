// Tienda de la nave (ademas de las semillas, que salen de crops.js)
export const shopItems = {
  bigCan: {
    id: 'bigCan',
    name: 'Regadera XL',
    detail: '10 riegos por carga',
    price: 60,
    icon: 'wateringCan',
    unlockLife: 0.05,
    once: true,
  },
  waterBot: {
    id: 'waterBot',
    name: 'Robot regador',
    detail: 'riega solo las secas',
    price: 140,
    icon: 'robot',
    unlockLife: 0.2,
    maxPerPlanet: 3,
  },
  fuel: {
    id: 'fuel',
    name: 'Combustible',
    detail: 'un viaje a otro planeta',
    price: 180,
    icon: 'fuel',
    unlockLife: 0.5,
  },
};

export const shopOrder = ['bigCan', 'waterBot', 'fuel'];

export const startState = {
  money: 24,
  seeds: { radish: 4 },
  canCapacity: 5,
};
