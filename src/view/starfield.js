// Fondo: nebulosa en pixeles, estrellas que titilan y, si se le pasa un cielo, la atmosfera con sus
// franjas de color, el sol y la luna.
import { spaceColors, hexToInt, hexToRgb, mixHex } from '../art/palette.js';

const tileSize = 256;

// Nebulosa: ruido suave que se repite, cortado en cuatro tonos
function nebulaCanvas() {
  const canvas = document.createElement('canvas');
  canvas.width = tileSize;
  canvas.height = tileSize;
  const ctx = canvas.getContext('2d');
  const image = ctx.createImageData(tileSize, tileSize);
  const grids = [4, 8, 16].map((n, k) => ({ n, v: Array.from({ length: n * n }, (_, i) => Math.abs(Math.sin((i + 1) * (127.1 + k * 31.7)) * 43758.5453) % 1) }));
  const at = ({ n, v }, x, y) => {
    const gx = (x / tileSize) * n;
    const gy = (y / tileSize) * n;
    const x0 = Math.floor(gx);
    const y0 = Math.floor(gy);
    const ease = (t) => t * t * (3 - 2 * t);
    const tx = ease(gx - x0);
    const ty = ease(gy - y0);
    const c = (i, j) => v[((y0 + j) % n) * n + ((x0 + i) % n)];
    return (c(0, 0) * (1 - tx) + c(1, 0) * tx) * (1 - ty) + (c(0, 1) * (1 - tx) + c(1, 1) * tx) * ty;
  };
  const tones = [spaceColors.background, '#1a1536', '#211a45', '#2b2257', '#37296a'].map(hexToRgb);
  for (let y = 0; y < tileSize; y += 1) for (let x = 0; x < tileSize; x += 1) {
    const n = at(grids[0], x, y) * 0.55 + at(grids[1], x, y) * 0.3 + at(grids[2], x, y) * 0.15;
    const tone = tones[n < 0.46 ? 0 : n < 0.55 ? 1 : n < 0.63 ? 2 : n < 0.71 ? 3 : 4];
    const i = (y * tileSize + x) * 4;
    [image.data[i], image.data[i + 1], image.data[i + 2]] = tone;
    image.data[i + 3] = 255;
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
}

export class Starfield {
  constructor(scene, count = 150) {
    this.scene = scene;
    if (!scene.textures.exists('nebula')) scene.textures.addCanvas('nebula', nebulaCanvas());
    this.nebula = scene.add.tileSprite(0, 0, 8, 8, 'nebula').setOrigin(0).setDepth(0);
    this.sky = scene.add.graphics().setDepth(1);
    this.graphics = scene.add.graphics().setDepth(2);
    this.stars = Array.from({ length: count }, () => ({
      angle: Math.random() * Math.PI * 2,
      dist: Math.sqrt(Math.random()),
      big: Math.random() < 0.1,
      color: hexToInt(spaceColors.starColors[Math.floor(Math.random() * (Math.random() < 0.7 ? 1 : 4))]),
      phase: Math.random() * 10,
      speed: 0.6 + Math.random() * 2,
    }));
    this.time = 0;
    this.shooting = null;
    this.nextShooting = 4;
  }

  // atmosphere: { sky, strength, horizonY, radius, clock } o null en el espacio
  update(dt, width, height, rotation, atmosphere = null) {
    this.time += dt;
    this.nebula.setSize(width, height);
    this.nebula.tilePositionX = Math.round(-rotation * 60);
    this.nebula.tilePositionY = Math.round(this.time * 1.5);
    this.drawSky(width, height, atmosphere);
    const g = this.graphics;
    g.clear();
    const glow = atmosphere ? atmosphere.sky.stars + (1 - atmosphere.sky.stars) * (1 - atmosphere.strength) : 1;
    const cx = width / 2;
    const cy = height / 2;
    const reach = Math.hypot(cx, cy) + 4;
    for (const s of this.stars) {
      const a = s.angle + rotation;
      const x = Math.round(cx + Math.sin(a) * s.dist * reach);
      const y = Math.round(cy - Math.cos(a) * s.dist * reach);
      if (x < 0 || y < 0 || x >= width || y >= height) continue;
      const twinkle = Math.abs(Math.sin(this.time * s.speed + s.phase));
      const alpha = Math.round((0.4 + 0.6 * twinkle) * glow * 4) / 4;
      if (alpha <= 0) continue;
      g.fillStyle(s.color, alpha);
      g.fillRect(x, y, 1, 1);
      if (s.big && twinkle > 0.55) g.fillRect(x - 1, y, 3, 1).fillRect(x, y - 1, 1, 3);
    }
    this.updateShooting(dt, width, height, glow);
  }

  // Discos solidos de afuera hacia adentro: el cielo se aclara hacia el horizonte, por franjas
  drawSky(width, height, atmosphere) {
    const g = this.sky;
    if (!atmosphere || atmosphere.strength <= 0.02) {
      g.clear();
      this.skyKey = '';
      return;
    }
    const { sky, strength, horizonY, radius, clock } = atmosphere;
    const key = [width, height, Math.round(strength * 24), Math.round(clock * 240), radius].join(':');
    if (key === this.skyKey) return;
    this.skyKey = key;
    g.clear();
    const x = Math.round(width / 2);
    const y = Math.round(horizonY + radius);
    const bands = 9;
    const deep = Math.max(horizonY, 120) * 1.05;
    for (let i = bands - 1; i >= 0; i -= 1) {
      const t = i / (bands - 1);
      const tone = t < 0.5 ? mixHex(sky.sky[0], sky.sky[1], t * 2) : mixHex(sky.sky[1], sky.sky[2], (t - 0.5) * 2);
      const cover = strength * (1 - t * 0.45);
      g.fillStyle(hexToInt(mixHex(spaceColors.background, tone, cover)), i === bands - 1 ? strength * 0.85 : 1);
      g.fillCircle(x, y, Math.round(radius + deep * (0.12 + t ** 1.25 * 0.92)));
    }
    this.drawLight(g, width, horizonY, clock, strength, sky);
  }

  // El sol cruza de izquierda a derecha de dia; la luna, de noche
  drawLight(g, width, horizonY, clock, strength, sky) {
    const night = clock >= 0.66 || clock < 0.02;
    const t = night ? ((clock - 0.66 + 1) % 1) / 0.36 : (clock - 0.02) / 0.64;
    const x = Math.round(width * (0.08 + t * 0.84));
    const y = Math.round(horizonY * (0.72 - Math.sin(Math.PI * Math.min(1, Math.max(0, t))) * 0.34));
    if (night) {
      g.fillStyle(0xd8e0ff, 0.1).fillCircle(x, y, 24).fillStyle(0xd8e0ff, 0.14).fillCircle(x, y, 18);
      g.fillStyle(0xf6f1dc, 1).fillCircle(x, y, 12);
      g.fillStyle(0xd9d2c4, 1).fillCircle(x + 4, y - 3, 3).fillCircle(x - 4, y + 4, 2).fillCircle(x + 2, y + 6, 1.5);
      g.fillStyle(0xffffff, 1).fillRect(x - 6, y - 7, 3, 1).fillRect(x - 8, y - 5, 2, 2);
      return;
    }
    const warm = hexToInt(mixHex('#ffe98a', sky.sky[0], sky.id === 'day' ? 0 : 0.4));
    g.fillStyle(warm, 0.12 + 0.08 * strength).fillCircle(x, y, 30).fillStyle(warm, 0.2).fillCircle(x, y, 22);
    g.fillStyle(warm, 1).fillCircle(x, y, 14);
    g.fillStyle(0xfff8d8, 1).fillCircle(x - 2, y - 2, 9);
  }

  updateShooting(dt, width, height, glow) {
    const g = this.graphics;
    this.nextShooting -= dt;
    if (!this.shooting && this.nextShooting <= 0) {
      this.shooting = { x: Math.random() * width, y: Math.random() * height * 0.4, life: 0 };
      this.nextShooting = 7 + Math.random() * 10;
    }
    if (!this.shooting) return;
    const s = this.shooting;
    s.life += dt;
    s.x += 200 * dt;
    s.y += 90 * dt;
    for (let i = 0; i < 9; i += 1) {
      g.fillStyle(0xffffff, (1 - i / 9) * (1 - s.life) * glow);
      g.fillRect(Math.round(s.x - i * 3), Math.round(s.y - i * 1.35), i < 2 ? 2 : 1, i < 2 ? 2 : 1);
    }
    if (s.life >= 1) this.shooting = null;
  }
}
