// Fondo de estrellas: titilan, giran un poco con el planeta y de vez en cuando pasa una estrella fugaz.
import { spaceColors, hexToInt } from '../art/palette.js';

export class Starfield {
  constructor(scene, count = 140) {
    this.scene = scene;
    this.graphics = scene.add.graphics().setDepth(0);
    this.stars = [];
    for (let i = 0; i < count; i += 1) {
      this.stars.push({
        angle: Math.random() * Math.PI * 2,
        dist: Math.sqrt(Math.random()),
        size: Math.random() < 0.12 ? 2 : 1,
        color: hexToInt(spaceColors.starColors[Math.floor(Math.random() * (Math.random() < 0.7 ? 1 : 4))]),
        phase: Math.random() * 10,
        speed: 0.6 + Math.random() * 2,
      });
    }
    this.blobs = Array.from({ length: 5 }, () => ({ x: Math.random(), y: Math.random(), r: 30 + Math.random() * 50, c: Math.floor(Math.random() * 3) }));
    this.time = 0;
    this.shooting = null;
    this.nextShooting = 4;
  }

  update(dt, width, height, rotation) {
    this.time += dt;
    const g = this.graphics;
    g.clear();
    g.fillStyle(hexToInt(spaceColors.background), 1);
    g.fillRect(0, 0, width, height);
    // nubes de nebulosa en anillos solidos
    this.blobs.forEach((b) => {
      const color = hexToInt(spaceColors.nebula[b.c]);
      for (let ring = 0; ring < 3; ring += 1) {
        g.fillStyle(color, 0.12 + ring * 0.06);
        g.fillCircle(Math.round(b.x * width), Math.round(b.y * height), Math.round(b.r * (1 - ring * 0.3)));
      }
    });
    const cx = width / 2;
    const cy = height / 2;
    const reach = Math.hypot(cx, cy) + 4;
    for (const s of this.stars) {
      const a = s.angle + rotation;
      const x = Math.round(cx + Math.sin(a) * s.dist * reach);
      const y = Math.round(cy - Math.cos(a) * s.dist * reach);
      if (x < 0 || y < 0 || x >= width || y >= height) continue;
      const twinkle = 0.45 + 0.55 * Math.abs(Math.sin(this.time * s.speed + s.phase));
      g.fillStyle(s.color, twinkle);
      g.fillRect(x, y, s.size, s.size);
    }
    this.updateShooting(dt, width, height);
  }

  updateShooting(dt, width, height) {
    const g = this.graphics;
    this.nextShooting -= dt;
    if (!this.shooting && this.nextShooting <= 0) {
      this.shooting = { x: Math.random() * width, y: Math.random() * height * 0.4, life: 0 };
      this.nextShooting = 6 + Math.random() * 10;
    }
    if (!this.shooting) return;
    const s = this.shooting;
    s.life += dt;
    s.x += 160 * dt;
    s.y += 70 * dt;
    for (let i = 0; i < 6; i += 1) {
      g.fillStyle(0xffffff, (1 - i / 6) * (1 - s.life));
      g.fillRect(Math.round(s.x - i * 3), Math.round(s.y - i * 1.3), 1, 1);
    }
    if (s.life >= 1) this.shooting = null;
  }
}
