// Mundo vivo: mariposas y abejas de dia sobre lo que creciste, luciernagas de noche y polen que sube.
import { polarToLocal, angleDelta, wrapAngle } from '../model/planetLayout.js';
import { butterflyKinds } from '../art/folk.js';

const maxCritters = 8;

export class LifeCritters {
  constructor(scene, container, radius, bank, spray) {
    this.scene = scene;
    this.container = container;
    this.radius = radius; // px de arte
    this.bank = bank;
    this.spray = spray;
    this.items = [];
    this.fireflies = Array.from({ length: 14 }, () => ({ offset: Math.random() * 2 - 1, lift: 8 + Math.random() * 60, phase: Math.random() * 9, speed: 0.5 + Math.random() }));
    this.pollenTimer = 0;
    this.time = 0;
  }

  // view: { dt, plots, layout, planetLife, camAngle, arc, night, stormy }
  update(view) {
    this.time += view.dt;
    const lively = view.layout.plots.filter((plot) => {
      const p = view.plots[plot.index];
      return p.crop && p.life > 0.3 && !p.wilted && Math.abs(angleDelta(view.camAngle, plot.angle)) < view.arc * 1.6;
    });
    const awake = lively.length && !view.night && !view.stormy;
    const wanted = awake ? Math.min(maxCritters, Math.round(lively.length * 0.5 + view.planetLife * 4)) : 0;
    while (this.items.length < wanted) this.spawn(lively, view);
    this.items = this.items.filter((c, i) => {
      if (i >= wanted) c.leaving = true;
      return this.move(c, view, lively);
    });
    this.pollen(view, lively);
  }

  spawn(lively, view) {
    const home = lively[Math.floor(Math.random() * lively.length)];
    const bee = Math.random() < 0.35;
    const image = this.scene.make.image({ key: '__DEFAULT' }, false);
    this.container.add(image);
    const side = Math.random() < 0.5 ? -1 : 1;
    this.items.push({
      image,
      key: bee ? 'bee' : 'fly_' + butterflyKinds[Math.floor(Math.random() * butterflyKinds.length)],
      quick: bee ? 1.7 : 1,
      angle: wrapAngle(home.angle + side * view.arc * 1.3),
      target: home.angle,
      height: 26 + Math.random() * 34,
      time: Math.random() * 10,
      retarget: 2 + Math.random() * 3,
      leaving: false,
    });
  }

  move(c, view, lively) {
    const { dt } = view;
    c.time += dt;
    c.retarget -= dt;
    if (c.leaving) c.height += 46 * dt;
    if (c.height > 230) {
      c.image.destroy();
      return false;
    }
    if (c.retarget <= 0 && lively.length) {
      c.target = lively[Math.floor(Math.random() * lively.length)].angle + (Math.random() - 0.5) * 0.08;
      c.retarget = 2.5 + Math.random() * 3.5;
    }
    const delta = angleDelta(c.angle, c.target);
    c.angle = wrapAngle(c.angle + Math.sign(delta) * Math.min(Math.abs(delta), ((28 * c.quick) / this.radius) * dt) + Math.sin(c.time * 2.3) * 0.0016);
    const rel = angleDelta(view.camAngle, c.angle);
    const p = polarToLocal(rel, this.radius + c.height + Math.sin(c.time * 3.1 * c.quick) * 7 + Math.sin(c.time * 7.7) * 2);
    c.image.setVisible(Math.abs(rel) < view.arc * 1.2);
    this.bank.apply(c.image, c.key + (Math.floor(c.time * (c.key === 'bee' ? 18 : 9)) % 2), { flip: delta < 0 });
    c.image.setPosition(Math.round(p.x), Math.round(p.y));
    return true;
  }

  pollen(view, lively) {
    if (!lively.length) return;
    this.pollenTimer -= view.dt;
    if (this.pollenTimer > 0) return;
    this.pollenTimer = 0.3 + Math.random() * 0.4;
    const plot = lively[Math.floor(Math.random() * lively.length)];
    const { life } = view.plots[plot.index];
    this.spray.burst(plot.angle + (Math.random() - 0.5) * 0.05, this.radius + 14 + Math.random() * 20, { colors: life > 0.7 ? [0xffe98a, 0xffa8c2] : [0xb5e36a], count: 1, speed: 12, gravity: -14, life: 1.8, spread: 1 });
  }

  // Se dibujan en la capa de luces, por encima del tinte de la noche
  drawFireflies(g, view) {
    if (!view.night || view.stormy || view.planetLife < 0.12) return;
    const count = Math.round(this.fireflies.length * Math.min(1, view.planetLife * 1.4));
    for (let i = 0; i < count; i += 1) {
      const f = this.fireflies[i];
      const blink = Math.sin(this.time * f.speed * 2 + f.phase);
      if (blink < -0.1) continue;
      const rel = f.offset * view.arc + Math.sin(this.time * 0.4 * f.speed + f.phase) * 0.05;
      const p = polarToLocal(rel, this.radius + f.lift + Math.sin(this.time * f.speed + f.phase) * 7);
      const x = Math.round(p.x);
      const y = Math.round(p.y);
      if (blink > 0.4) g.fillStyle(0xeaf28a, 0.22).fillRect(x - 2, y - 1, 5, 3).fillRect(x - 1, y - 2, 3, 5);
      g.fillStyle(0xfff8c4, 1).fillRect(x, y, 1, 1);
    }
  }

  destroy() {
    this.items.forEach((c) => c.image.destroy());
    this.items = [];
  }
}
