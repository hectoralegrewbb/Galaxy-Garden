// Cosas que trae el clima y se juntan caminando: estrellas caidas y semillas que vuelan con el viento.
// Viven mientras se juega (no se guardan). Sin Phaser.
import { cropOrder } from '../config/crops.js';
import { isCropUnlocked } from './gameState.js';
import { angleDelta, wrapAngle } from './planetLayout.js';

const maxDrops = 6;
const every = { stars: 3.4, wind: 3.2 };
const lifetime = { star: 40, seed: 14 };

export class Drops {
  constructor(radius) {
    this.radius = radius;
    this.items = [];
    this.timer = 1.5;
    this.serial = 0;
  }

  // Devuelve los que aparecieron en este paso
  update(dt, weather, farmerAngle, random = Math.random) {
    const born = [];
    this.items = this.items.filter((item) => {
      item.age += dt;
      if (item.kind === 'seed') {
        item.angle = wrapAngle(item.angle + (item.speed / this.radius) * dt);
        item.lift = item.height + Math.sin(item.age * 2.2) * 3;
      }
      return item.age < lifetime[item.kind];
    });
    if (!every[weather.kind]) return born;
    this.timer -= dt;
    if (this.timer > 0 || this.items.length >= maxDrops) return born;
    this.timer = every[weather.kind] * (0.7 + random() * 0.6);
    this.serial += 1;
    const item =
      weather.kind === 'stars'
        ? { kind: 'star', angle: wrapAngle(farmerAngle + ((random() < 0.5 ? -1 : 1) * (22 + random() * 70)) / this.radius), lift: 0, fall: 1.1 }
        : { kind: 'seed', angle: wrapAngle(farmerAngle - 95 / this.radius), height: 12 + random() * 16, lift: 16, speed: 24 + random() * 12, fall: 0 };
    Object.assign(item, { id: this.serial, age: 0 });
    this.items.push(item);
    born.push(item);
    return born;
  }

  // Lo que el granjero toca ahora (las semillas altas piden un salto)
  collect(farmerAngle, farmerHeight) {
    const taken = this.items.filter((item) => {
      if (item.age < item.fall) return false;
      const near = Math.abs(angleDelta(farmerAngle, item.angle)) < 9 / this.radius;
      return near && (item.kind === 'star' ? farmerHeight < 10 : item.lift < farmerHeight + 21 && item.lift > farmerHeight - 4);
    });
    if (taken.length) this.items = this.items.filter((item) => !taken.includes(item));
    return taken;
  }
}

// Que semilla trae el viento: cualquiera de cantero que ya conozcas
export function windSeed(state, random = Math.random) {
  const known = cropOrder.filter((id) => isCropUnlocked(state, id));
  return known[Math.floor(random() * random() * known.length)] || 'radish';
}
