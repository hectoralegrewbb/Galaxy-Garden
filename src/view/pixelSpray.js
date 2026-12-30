// Particulas de 1 a 3 px dentro del planeta. Viven en coordenadas del planeta y la gravedad apunta
// a su centro; se dibujan en un solo Graphics, ya giradas y en pixeles enteros.
export class PixelSpray {
  constructor(scene, container) {
    this.graphics = scene.make.graphics({}, false);
    container.add(this.graphics);
    this.items = [];
  }

  // angle y dist en el planeta. options: { colors, count, speed, spread, life, gravity, size, up }
  burst(angle, dist, { colors, count = 6, speed = 70, spread = 1.6, life = 0.6, gravity = 220, size = 1, up = 1 }) {
    if (this.items.length > 260) return;
    for (let i = 0; i < count; i += 1) {
      const a = angle + (Math.random() - 0.5) * spread + (up < 0 ? Math.PI : 0);
      const v = speed * (0.6 + Math.random() * 0.6);
      this.items.push({
        x: Math.sin(angle) * dist, y: -Math.cos(angle) * dist, vx: Math.sin(a) * v, vy: -Math.cos(a) * v,
        color: colors[i % colors.length], life: life * (0.7 + Math.random() * 0.5), age: 0, gravity, size,
      });
    }
  }

  update(dt, camAngle) {
    const g = this.graphics;
    const cos = Math.cos(-camAngle);
    const sin = Math.sin(-camAngle);
    g.clear();
    this.items = this.items.filter((p) => {
      p.age += dt;
      if (p.age >= p.life) return false;
      const dist = Math.hypot(p.x, p.y) || 1;
      p.vx -= (p.x / dist) * p.gravity * dt;
      p.vy -= (p.y / dist) * p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const left = 1 - p.age / p.life;
      const size = left < 0.35 ? Math.max(1, p.size - 1) : p.size;
      g.fillStyle(p.color, left < 0.2 ? 0.5 : 1);
      g.fillRect(Math.round(p.x * cos - p.y * sin), Math.round(p.x * sin + p.y * cos), size, size);
      return true;
    });
  }
}
