// Tienda de la nave (ademas de las semillas, que salen de crops.js, y los robots, de robots.js)
import { robots, robotOrder } from './robots.js';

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
  fuel: {
    id: 'fuel',
    name: 'Combustible',
    detail: 'un viaje a otro planeta',
    price: 180,
    icon: 'fuel',
    unlockLife: 0.5,
  },
};

for (const id of robotOrder) {
  const r = robots[id];
  shopItems[r.shopId] = { id: r.shopId, name: r.name, detail: r.detail, price: r.price, icon: r.icon, unlockLife: r.unlockLife, maxPerPlanet: r.max, robot: id };
}

export const shopOrder = ['bigCan', ...robotOrder.map((id) => robots[id].shopId), 'fuel'];

export const startState = {
  money: 24,
  seeds: { radish: 4 },
  canCapacity: 5,
};
