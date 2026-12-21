import { colorKey } from '../art/textureFactory.js';
// Particulas chiquitas dentro del contenedor del planeta. La "gravedad" apunta al centro del planeta.


export class WorldParticles {
  constructor(scene, container) {
    this.scene = scene;
    this.container = container;
    this.items = [];
    this.pool = [];
  }

  obtain(key) {
    const image = this.pool.pop() || this.scene.make.image({ key }, false);
    image.setTexture(key).setVisible(true).setAlpha(1).setScale(1).setRotation(0);
    this.container.add(image);
    return image;
  }

  // x, y en coordenadas locales del planeta. options: { color, key, count, speed, spread, life, gravity, up }
  burst(x, y, options) {
    const count = options.count ?? 6;
    const dist = Math.hypot(x, y) || 1;
    const nx = x / dist;
    const ny = y / dist;
    for (let i = 0; i < count; i += 1) {
      const color = Array.isArray(options.color) ? options.color[i % options.color.length] : options.color;
      const size = options.key === 'px2' ? 2 : 1;
      const image = this.obtain(colorKey(this.scene, color, size, size));
      image.setPosition(x, y);
      const spread = (Math.random() - 0.5) * (options.spread ?? 1.6);
      const speed = (options.speed ?? 40) * (0.6 + Math.random() * 0.6);
      const up = options.up ?? 1;
      const vx = (nx * Math.cos(spread) - ny * Math.sin(spread)) * speed * up;
      const vy = (ny * Math.cos(spread) + nx * Math.sin(spread)) * speed * up;
      this.items.push({ image, vx, vy, life: options.life ?? 0.6, age: 0, gravity: options.gravity ?? 120 });
    }
  }

  update(dt) {
    for (let i = this.items.length - 1; i >= 0; i -= 1) {
      const p = this.items[i];
      p.age += dt;
      if (p.age >= p.life) {
        this.container.remove(p.image);
        p.image.setVisible(false);
        this.pool.push(p.image);
        this.items.splice(i, 1);
        continue;
      }
      const dist = Math.hypot(p.image.x, p.image.y) || 1;
      p.vx -= (p.image.x / dist) * p.gravity * dt;
      p.vy -= (p.image.y / dist) * p.gravity * dt;
      p.image.x += p.vx * dt;
      p.image.y += p.vy * dt;
      if (p.age > p.life * 0.6) p.image.setAlpha(1 - (p.age - p.life * 0.6) / (p.life * 0.4));
    }
  }
}
