// Fondo: nebulosa tramada, estrellas que titilan y, si se le pasa un cielo, la atmosfera (skyPainter).
import { gradient, hexToInt, spaceColors } from '../art/palette.js';
import { pack, pick } from '../art/dither.js';
import { SkyPainter } from './skyPainter.js';

const tileSize = 256;

// Nebulosa: ruido suave que se repite, con trama entre tono y tono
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
  const tones = gradient([spaceColors.background, '#1b1638', '#2a1f58', '#46297a', '#5b3a8c'], 7).map(pack);
  const pixels = new Uint32Array(image.data.buffer);
  for (let y = 0; y < tileSize; y += 1) for (let x = 0; x < tileSize; x += 1) {
    const n = at(grids[0], x, y) * 0.55 + at(grids[1], x, y) * 0.3 + at(grids[2], x, y) * 0.15;
    pixels[y * tileSize + x] = pick(tones, (n - 0.4) * 13, x, y, 1.3);
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
}

export class Starfield {
  constructor(scene, count = 150) {
    this.scene = scene;
    if (!scene.textures.exists('nebula')) scene.textures.addCanvas('nebula', nebulaCanvas());
    this.nebula = scene.add.tileSprite(0, 0, 8, 8, 'nebula').setOrigin(0).setDepth(0);
    this.sky = new SkyPainter(scene, 'sky');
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
    if (atmosphere) this.sky.update(width, height, atmosphere);
    else this.sky.hide();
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
