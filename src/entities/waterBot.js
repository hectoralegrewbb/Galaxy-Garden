// Robot regador: orbita despacio sobre el planeta y riega las parcelas secas que va pasando.
import { wrapAngle, angleDelta } from '../model/planetLayout.js';
import { needsWater, waterPlot } from '../model/plotModel.js';
import { care } from '../config/crops.js';

export class WaterBot {
  constructor(index, radius) {
    this.angle = wrapAngle(Math.PI * 0.7 * (index + 1));
    this.speed = 22 / radius; // rad/s
    this.direction = index % 2 === 0 ? 1 : -1;
    this.hover = 26 + index * 6;
    this.time = index * 1.3;
    this.cooldown = 0;
    this.spraying = 0;
  }

  // Devuelve el indice de la parcela que rego en este paso, o -1
  update(dt, layout, plots) {
    this.time += dt;
    this.angle = wrapAngle(this.angle + this.speed * this.direction * dt);
    if (this.spraying > 0) this.spraying -= dt;
    if (this.cooldown > 0) {
      this.cooldown -= dt;
      return -1;
    }
    const reach = 6 / layout.radius;
    for (const plot of layout.plots) {
      if (Math.abs(angleDelta(this.angle, plot.angle)) > reach) continue;
      const state = plots[plot.index];
      if (needsWater(state) && state.moisture < care.thirstyBelow + 0.1) {
        waterPlot(state);
        this.cooldown = 0.8;
        this.spraying = 0.5;
        return plot.index;
      }
    }
    return -1;
  }

  bob() {
    return Math.sin(this.time * 3) * 2;
  }
}
