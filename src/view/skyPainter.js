// El cielo con atmosfera: degrade de tono por trama, sol y luna con halo tramado. Se pinta en una textura
// del tamaño de la pantalla y solo se rehace cuando avanza la hora o cambia la atmosfera.
import { gradient, mixHex, mixHue, relight, spaceColors } from '../art/palette.js';
import { bayer4, pack, pick, repack, unpack } from '../art/dither.js';

const steps = 14;
const suns = { core: ['#fffbe0', '#ffefa0', '#ffd45e', '#ffb03c'], size: 14, halo: 36 };
const moons = { core: ['#fffdf0', '#f3ecd6', '#d3cbe0', '#a99fcb'], size: 12, halo: 28 };

export class SkyPainter {
  constructor(scene, key) {
    this.scene = scene;
    this.key = key;
    this.image = scene.add.image(0, 0, '__DEFAULT').setOrigin(0).setDepth(1).setVisible(false);
  }

  resize(width, height, horizonY, radius) {
    const id = [width, height, horizonY, radius].join();
    if (id === this.id) return;
    this.id = id;
    this.width = width;
    this.height = Math.min(height, Math.ceil(horizonY + 90)); // abajo tapa el planeta
    const { textures } = this.scene;
    this.image.setTexture('__DEFAULT');
    if (textures.exists(this.key)) textures.remove(this.key);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = this.height;
    this.ctx = canvas.getContext('2d');
    this.data = this.ctx.createImageData(width, this.height);
    this.pixels = new Uint32Array(this.data.data.buffer);
    this.texture = textures.addCanvas(this.key, canvas);
    this.image.setTexture(this.key).setOrigin(0);
    // altura de cada pixel sobre el horizonte curvo, de 0 (piso) a 1 (espacio)
    const deep = Math.max(horizonY, 120) * 1.12;
    const cx = Math.round(width / 2);
    const cy = Math.round(horizonY + radius);
    this.lift = new Float32Array(width * this.height);
    for (let y = 0; y < this.height; y += 1) for (let x = 0; x < width; x += 1) {
      this.lift[y * width + x] = Math.max(0, (Math.hypot(x + 0.5 - cx, y + 0.5 - cy) - radius) / deep) ** 0.82;
    }
    this.drawn = '';
  }

  // atmosphere: { sky, strength, horizonY, radius, clock }
  update(width, height, { sky, strength, horizonY, radius, clock }) {
    this.resize(width, height, horizonY, radius);
    this.image.setVisible(strength > 0.02);
    if (strength <= 0.02) return;
    // la hora avanza todo el tiempo: alcanza con repintar un par de veces por segundo si algo cambio
    const state = [Math.round(strength * 24), Math.round(clock * 240), ...sky.sky].join(':');
    const now = this.scene.time.now;
    if (state === this.drawn || (this.drawn && now < this.next)) return;
    this.drawn = state;
    this.next = now + 600;
    const tones = gradient(sky.sky, steps).map((color, i) => pack(mixHex(spaceColors.background, color, strength * (1 - (i / (steps - 1)) ** 2 * 0.78))));
    const { pixels, lift } = this;
    const top = steps - 1;
    for (let y = 0; y < this.height; y += 1) for (let x = 0; x < width; x += 1) {
      const i = y * width + x;
      const t = lift[i];
      // el aire se deshace en el espacio: arriba y mientras el planeta revive
      const air = strength * 2.3 - t * 1.05;
      pixels[i] = air > bayer4[(y & 3) * 4 + (x & 3)] ? pick(tones, t * top, x, y, 1) : 0;
    }
    this.drawLight(clock, horizonY, strength, sky);
    this.ctx.putImageData(this.data, 0, 0);
    this.texture.refresh();
  }

  // El sol cruza de izquierda a derecha de dia; la luna, de noche
  drawLight(clock, horizonY, strength, sky) {
    const night = clock >= 0.66 || clock < 0.02;
    const t = night ? ((clock - 0.66 + 1) % 1) / 0.36 : (clock - 0.02) / 0.64;
    const { core, size, halo } = night ? moons : suns;
    const cx = Math.round(this.width * (0.08 + t * 0.84));
    const cy = Math.round(horizonY * (0.72 - Math.sin(Math.PI * Math.min(1, Math.max(0, t))) * 0.34));
    const warm = night ? '#cdd6ff' : mixHue('#ffe98a', sky.sky[0], sky.id === 'day' ? 0 : 0.35);
    const tint = [warm, relight(warm, -0.05)].map((hex) => unpack(pack(hex)));
    const disc = core.map(pack);
    const craters = night ? [[4, -3, 3], [-4, 4, 2.2], [3, 6, 1.6]] : [];
    for (let y = Math.max(0, cy - halo); y < Math.min(this.height, cy + halo); y += 1) for (let x = Math.max(0, cx - halo); x < Math.min(this.width, cx + halo); x += 1) {
      const dx = x + 0.5 - cx;
      const dy = y + 0.5 - cy;
      const d = Math.hypot(dx, dy);
      const i = y * this.width + x;
      if (d <= size) {
        const dent = craters.some(([a, b, r]) => Math.hypot(dx - a, dy - b) < r) ? 1.1 : 0;
        this.pixels[i] = pick(disc, Math.hypot(dx / size + 0.35, dy / size + 0.42) * 1.7 - 0.1 + dent, x, y);
        continue;
      }
      const glow = ((halo - d) / (halo - size)) ** 1.5 * (0.45 + 0.4 * strength);
      const grain = bayer4[(y & 3) * 4 + (x & 3)];
      if (d > halo || glow < grain) continue;
      const under = this.pixels[i] ? unpack(this.pixels[i]) : unpack(pack(spaceColors.background));
      const color = tint[glow > 0.5 ? 0 : 1];
      this.pixels[i] = repack(...under.map((v, n) => v + (color[n] - v) * (glow > 0.5 ? 0.5 : 0.3)));
    }
  }

  hide() {
    this.image.setVisible(false);
  }
}
