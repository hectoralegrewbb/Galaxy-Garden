// Robot ayudante: orbita despacio sobre el planeta y trabaja en las parcelas que va pasando.
// Cuatro oficios (config/robots.js): regar, sembrar, cuidar y cosechar.
import { wrapAngle, angleDelta } from '../model/planetLayout.js';
import { needsWater, waterPlot, plantPlot, isRipe, harvestPlot } from '../model/plotModel.js';
import { addToBasket } from '../model/gameState.js';
import { pickSeed } from '../model/actionResolver.js';
import { care } from '../config/crops.js';
import { robots, robotOrder, careBoost } from '../config/robots.js';

export class Robot {
  // slot: posicion entre todos los robots del planeta, para repartirlos alrededor
  constructor(type, slot, radius) {
    this.type = type;
    this.def = robots[type];
    this.angle = wrapAngle(Math.PI * 0.7 * (slot + 1) + robotOrder.indexOf(type) * 0.9);
    this.speed = this.def.speed / radius; // rad/s
    this.direction = slot % 2 === 0 ? 1 : -1;
    this.hover = 40 + (slot % 3) * 8; // px de mundo, por encima de las copas bajas
    this.time = slot * 1.3;
    this.cooldown = 0;
    this.spraying = 0;
  }

  frameKey() {
    if (this.spraying > 0) return this.type + 'BotWork';
    return this.type + 'Bot' + (Math.floor(this.time * 14) % 2);
  }

  // Devuelve lo que hizo en este paso ({ kind, index, ... }) o null
  update(dt, layout, plots, state) {
    this.time += dt;
    this.angle = wrapAngle(this.angle + this.speed * this.direction * dt);
    if (this.spraying > 0) this.spraying -= dt;
    if (this.cooldown > 0) {
      this.cooldown -= dt;
      return null;
    }
    const reach = 6 / layout.radius;
    for (const plot of layout.plots) {
      if (Math.abs(angleDelta(this.angle, plot.angle)) > reach) continue;
      const done = this.work(plot, plots[plot.index], state);
      if (done) {
        this.cooldown = 0.8;
        this.spraying = 0.5;
        return { ...done, index: plot.index };
      }
    }
    return null;
  }

  work(plot, p, state) {
    if (this.type === 'water' && needsWater(p) && p.moisture < care.thirstyBelow + 0.1) {
      waterPlot(p);
      return { kind: 'water' };
    }
    if (this.type === 'plant' && !p.crop && plot.slot === 'bed') {
      const seed = pickSeed(state, 'bed');
      if (seed && plantPlot(p, seed, 'bed')) {
        state.seeds[seed] -= 1;
        return { kind: 'plant', cropId: seed };
      }
    }
    if (this.type === 'care' && p.crop && !isRipe(p)) {
      if (p.wilted) {
        waterPlot(p);
        p.tended = careBoost.seconds;
        return { kind: 'revive' };
      }
      if (!(p.tended > 0)) {
        p.tended = careBoost.seconds;
        return { kind: 'tend' };
      }
    }
    if (this.type === 'harvest' && isRipe(p)) {
      const result = harvestPlot(p);
      addToBasket(state, result.cropId, result.amount, result.golden);
      return { kind: 'harvest', cropId: result.cropId, amount: result.amount, golden: result.golden };
    }
    return null;
  }

  bob() {
    return Math.sin(this.time * 3) * 2;
  }
}

// Lista de robots que tiene que haber en un planeta segun lo comprado
export function buildRobots(planetState, radius, existing = []) {
  const list = [];
  let slot = 0;
  for (const type of robotOrder) {
    const count = planetState.robots[type] || 0;
    const mine = existing.filter((r) => r.type === type);
    for (let i = 0; i < count; i += 1) {
      list.push(mine[i] || new Robot(type, slot, radius));
      slot += 1;
    }
  }
  return list;
}
