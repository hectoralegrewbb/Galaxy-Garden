// Mundo vivo en la superficie: mariposas que revolotean sobre lo que creciste y polen que sube
// de las plantas con vida. Mas vida en el planeta = mas bichitos.
import { polarToLocal, angleDelta, wrapAngle } from '../model/planetLayout.js';
import { butterflyKinds } from '../art/lifeDefs.js';

const maxCritters = 7;

export class LifeCritters {
  constructor(scene, container, radius, particles) {
    this.scene = scene;
    this.container = container;
    this.radius = radius;
    this.particles = particles;
    this.items = [];
    this.pollenTimer = 0;
  }

  // view: { dt, plots, layout, planetLife, camAngle, arc }
  update(view) {
    const lively = view.layout.plots.filter((plot) => {
      const p = view.plots[plot.index];
      return p.crop && p.life > 0.3 && !p.wilted && Math.abs(angleDelta(view.camAngle, plot.angle)) < view.arc * 1.6;
    });
    const wanted = lively.length ? Math.min(maxCritters, Math.round(lively.length * 0.5 + view.planetLife * 4)) : 0;
    while (this.items.length < wanted) this.spawn(lively, view);
    this.items.forEach((c, i) => {
      if (i >= wanted && !c.leaving) c.leaving = true;
      this.move(c, view.dt, lively);
    });
    this.items = this.items.filter((c) => {
      if (c.alpha > 0) return true;
      c.image.destroy();
      return false;
    });
    this.pollen(view.dt, lively, view.plots);
  }

  spawn(lively, view) {
    const home = lively[Math.floor(Math.random() * lively.length)];
    const kind = butterflyKinds[Math.floor(Math.random() * butterflyKinds.length)];
    const image = this.scene.make.image({ key: 'fly_' + kind + '0' }, false).setAlpha(0);
    this.container.add(image);
    const side = Math.random() < 0.5 ? -1 : 1;
    this.items.push({
      image,
      kind,
      angle: wrapAngle(home.angle + side * (view.arc * 0.9)),
      target: home.angle,
      height: 18 + Math.random() * 14,
      time: Math.random() * 10,
      retarget: 2 + Math.random() * 3,
      alpha: 0,
      leaving: false,
    });
  }

  move(c, dt, lively) {
    c.time += dt;
    c.retarget -= dt;
    if (c.retarget <= 0 && lively.length) {
      c.target = lively[Math.floor(Math.random() * lively.length)].angle + (Math.random() - 0.5) * 0.08;
      c.retarget = 2.5 + Math.random() * 3.5;
    }
    const delta = angleDelta(c.angle, c.target);
    const step = Math.sign(delta) * Math.min(Math.abs(delta), (14 / this.radius) * dt);
    c.angle = wrapAngle(c.angle + step + Math.sin(c.time * 2.3) * 0.002);
    c.alpha = Math.max(0, Math.min(1, c.alpha + (c.leaving ? -dt : dt * 1.5)));
    const h = c.height + Math.sin(c.time * 3.1) * 4 + Math.sin(c.time * 7.7) * 1.2;
    const p = polarToLocal(c.angle, this.radius + h);
    const flap = Math.floor(c.time * 9) % 2;
    c.image
      .setTexture('fly_' + c.kind + flap)
      .setPosition(Math.round(p.x), Math.round(p.y))
      .setRotation(c.angle)
      .setFlipX(delta < 0)
      .setAlpha(c.alpha);
    this.container.bringToTop(c.image);
  }

  // Motitas de polen que suben de las plantas vivas
  pollen(dt, lively, plots) {
    if (!lively.length) return;
    this.pollenTimer -= dt;
    if (this.pollenTimer > 0) return;
    this.pollenTimer = 0.35 + Math.random() * 0.4;
    const plot = lively[Math.floor(Math.random() * lively.length)];
    const life = plots[plot.index].life;
    const p = polarToLocal(plot.angle + (Math.random() - 0.5) * 0.05, this.radius + 6 + Math.random() * 10);
    this.particles.burst(p.x, p.y, { color: life > 0.7 ? [0xffe98a, 0xff9ab8] : [0xb5e36a], count: 1, speed: 6, gravity: -8, life: 1.6, spread: 1 });
  }

  destroy() {
    this.items.forEach((c) => c.image.destroy());
    this.items = [];
  }
}
