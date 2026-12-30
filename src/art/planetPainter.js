// Pinta el planeta pixel por pixel en la grilla de la pantalla: cara, manchas, borde con pasto o arena,
// nieve, halo y sierras. Nunca se gira la imagen: al caminar cambia que parte del planeta cae en cada
// pixel. Asi la luz queda siempre arriba a la izquierda y la trama no se rompe.
import { gradient, mixHue, palette, planetColors, ramps, relight } from './palette.js';
import { noise } from './pixelArt.js';
import { bayer4, pack, pick } from './dither.js';

const tau = Math.PI * 2;
const ink = pack(palette.k);
const snowTones = ['#ffffff', '#e2ecff', '#b9c8ee'].map(pack);
const lifeSteps = 32;
const lightX = 0.55;
const lightY = 0.83;
const packAll = (list) => list.map(pack);

// Suelo segun la vida: arena -> pasto seco -> pasto verde. Para cada paso, [brillo, claro, medio, oscuro]
const groundCache = new Map();
function groundTones(dryTop) {
  const key = dryTop.join();
  if (!groundCache.has(key)) {
    const paths = [0, 1, 2].map((i) => gradient([dryTop[i], planetColors.midTop[i], planetColors.greenTop[i]], lifeSteps + 1));
    groundCache.set(key, paths[0].map((_, n) => {
      const [light, mid, dark] = paths.map((path) => path[n]);
      return { hex: [light, mid, dark], tones: packAll([relight(light, 0.05), light, mid, dark, relight(dark, -0.07)]) };
    }));
  }
  return groundCache.get(key);
}

// Crateres y prados de la cara, en coordenadas del planeta (angulo y distancia al centro)
function makeSpots(radius, seed) {
  const rnd = noise(seed + 1);
  const spots = [];
  const craters = Math.max(4, Math.round(radius / 30));
  for (let i = 0; i < craters; i += 1) {
    const r = Math.max(2, radius * (0.045 + rnd() * 0.07));
    spots.push({ kind: 'crater', r, dist: Math.sqrt(rnd()) * (radius * 0.84 - r), angle: rnd() * tau });
  }
  const patches = Math.max(6, Math.round(radius / 16));
  for (let i = 0; i < patches; i += 1) {
    const r = Math.max(2, radius * (0.065 + rnd() * 0.09));
    const lobes = Array.from({ length: 4 }, (_, n) => ({ angle: (n / 4) * tau + rnd(), dist: n ? r * (0.6 + rnd() * 0.5) : 0, r: r * (n ? 0.5 + rnd() * 0.4 : 1) }));
    spots.push({ kind: 'patch', r: r * 1.8, lobes, dist: Math.sqrt(rnd()) * radius * 0.82, angle: rnd() * tau, threshold: 0.04 + (i / patches) * 0.8 });
  }
  return spots;
}

// Silueta ondulada de una sierra, por angulo
function ridgeEdge({ height, waves, seed }) {
  const rnd = noise(seed);
  const parts = Array.from({ length: 4 }, (_, i) => ({ n: Math.round(waves * (1 + i * 1.3)), p: rnd() * tau, k: 1 / (1 + i * 0.9) }));
  const total = parts.reduce((sum, part) => sum + part.k, 0);
  const steps = 1440;
  return Float32Array.from({ length: steps }, (_, i) => height * (0.5 + 0.5 * (parts.reduce((sum, part) => sum + Math.sin((i / steps) * tau * part.n + part.p) * part.k, 0) / total)));
}

export class PlanetPainter {
  // region: { x0, y0, x1, y1 } desde el centro (lo que se ve). ridges: [{ height, waves, drift, seed }]
  constructor(radius, { seed, detail = 1, ridges = [], halo = 0, region = null }) {
    this.radius = radius;
    this.detail = detail;
    this.thick = Math.max(4, Math.round(24 * detail));
    this.spots = makeSpots(radius, seed);
    this.ridges = ridges.map((ridge) => ({ ...ridge, edge: ridgeEdge(ridge), tones: null }));
    const reach = Math.ceil(radius + 3 + Math.max(halo, ...ridges.map((r) => r.height), 0));
    const full = { x0: -reach, y0: -reach, x1: reach, y1: reach };
    this.area = region ? { x0: Math.max(-reach, region.x0), y0: Math.max(-reach, region.y0), x1: Math.min(reach, region.x1), y1: Math.min(reach, region.y1) } : full;
    this.width = this.area.x1 - this.area.x0;
    this.height = this.area.y1 - this.area.y0;
    this.canvas = document.createElement('canvas');
    this.canvas.width = this.width;
    this.canvas.height = this.height;
    this.ctx = this.canvas.getContext('2d');
    this.image = this.ctx.createImageData(this.width, this.height);
    this.pixels = new Uint32Array(this.image.data.buffer);
    this.base = new Uint32Array(this.pixels.length); // cara y halo: no dependen de donde mires
    this.sortCells(halo);
    this.buckets = Math.max(48, Math.round((tau * radius) / (3 * Math.max(0.6, detail))));
  }

  // Reparte los pixeles una sola vez: cara, borde, sierras y halo
  sortCells(halo) {
    const { x0, y0 } = this.area;
    const { radius: r, thick } = this;
    const highest = Math.max(0, ...this.ridges.map((ridge) => ridge.height));
    const face = [];
    const rim = [];
    const back = [];
    const air = [];
    for (let y = 0; y < this.height; y += 1) for (let x = 0; x < this.width; x += 1) {
      const dx = x + x0 + 0.5;
      const dy = y + y0 + 0.5;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const i = y * this.width + x;
      const depth = r - dist;
      const angle = (Math.atan2(dx, -dy) + tau) % tau;
      const light = (dx * lightX + dy * lightY) / r;
      if (depth > thick - 1) face.push(i, Math.hypot(dx / r + 0.38, dy / r + 0.5) * 1.75 + Math.max(0, 1 - (depth - thick) / (r * 0.16)) * 0.9);
      if (depth >= -1.2 && depth <= thick) rim.push(i, depth, angle, light);
      else if (depth < -1.2 && dist < r + highest) back.push(i, -depth, angle);
      else if (depth < -1.2 && -depth < halo) air.push(i, 1 + (depth + 1.2) / halo);
    }
    this.face = Float32Array.from(face);
    this.rim = Float32Array.from(rim);
    this.back = Float32Array.from(back);
    this.air = Float32Array.from(air);
  }

  // Lo que cambia de a poco: vida de cada zona, color de la cara, nieve
  setGround({ lifeAt, dryTop, planetLife, snow = 0 }) {
    const ground = groundTones(dryTop);
    const at = (life) => ground[Math.max(0, Math.min(lifeSteps, Math.round(life * lifeSteps)))];
    this.snow = snow;
    this.life = planetLife;
    this.zones = Array.from({ length: this.buckets }, (_, b) => {
      const life = lifeAt(((b + 0.5) / this.buckets) * tau);
      const jitter = Math.abs(Math.sin(b * 12.9898) * 43758.5453) % 1;
      return {
        tones: at(life).tones,
        edge: (7 + Math.abs(Math.sin(b * 0.95)) * 5 * life + jitter * 2) * this.detail,
        crack: life < 0.25 && Math.abs(Math.sin(b * 78.233) * 43758.5) % 1 > 0.8,
      };
    });
    const [, mid, dark] = at(Math.min(1, planetLife * 0.55)).hex;
    const body = mixHue(mid, dark, 0.35);
    this.faceTones = packAll([relight(body, 0.07), relight(body, 0.035), body, relight(body, -0.05), relight(body, -0.1), relight(body, -0.15)]);
    const lush = at(0.6 + planetLife * 0.4).hex;
    this.lushTones = packAll([lush[0], lush[1], lush[2], relight(lush[2], -0.07)]);
    this.soilTones = packAll([mixHue(ramps.dirt[1], dryTop[2], 0.45), mixHue(ramps.dirt[2], dryTop[2], 0.3), ramps.dirt[3], relight(ramps.dirt[3], -0.06)]);
    this.base.fill(0);
    const { face, air, base, width } = this;
    for (let n = 0; n < face.length; n += 2) base[face[n]] = pick(this.faceTones, face[n + 1], face[n] % width, Math.floor(face[n] / width));
    const strength = Math.min(1, planetLife * 1.6);
    const haze = (pack('#b8e4ff') & 0xffffff) + 0x70000000;
    for (let n = 0; n < air.length; n += 2) {
      const i = air[n];
      if (air[n + 1] * strength > bayer4[(Math.floor(i / width) & 3) * 4 + ((i % width) & 3)]) base[i] = haze >>> 0;
    }
    this.last = null;
  }

  // Cuatro tonos por sierra: [filo, claro, sombra, bruma]
  setRidgeColors(list) {
    const key = list.join();
    if (key === this.ridgeKey) return;
    this.ridgeKey = key;
    this.ridges.forEach((ridge, i) => (ridge.tones = packAll(list[i])));
    this.last = null;
  }

  // Devuelve true si hubo que volver a pintar
  draw(cam) {
    if (cam === this.last || !this.zones) return false;
    this.last = cam;
    this.pixels.set(this.base);
    this.drawRidges(cam);
    this.drawSpots(cam);
    this.drawRim(cam);
    this.ctx.putImageData(this.image, 0, 0);
    return true;
  }

  drawRidges(cam) {
    const { back, pixels, width } = this;
    for (const ridge of this.ridges) {
      if (!ridge.tones) continue;
      const steps = ridge.edge.length;
      const turn = (((cam * ridge.drift) % tau) + tau) % tau;
      for (let n = 0; n < back.length; n += 3) {
        const top = ridge.edge[Math.floor(((back[n + 2] + turn) / tau) * steps) % steps];
        const under = top - back[n + 1];
        if (under < 0) continue;
        const i = back[n];
        const low = 1 - back[n + 1] / ridge.height; // la bruma se junta abajo
        pixels[i] = under < 1.5 ? ridge.tones[0] : pick(ridge.tones, 0.9 + under / 13 + low * low * 1.1, i % width, Math.floor(i / width));
      }
    }
  }

  drawSpots(cam) {
    const { x0, y0, x1, y1 } = this.area;
    const { pixels, width } = this;
    const inner = (this.radius - this.thick + 1) ** 2;
    const each = (cx, cy, r, paint) => {
      const left = Math.max(x0, Math.floor(cx - r));
      const right = Math.min(x1 - 1, Math.ceil(cx + r));
      const bottom = Math.min(y1 - 1, Math.ceil(cy + r));
      for (let y = Math.max(y0, Math.floor(cy - r)); y <= bottom; y += 1) for (let x = left; x <= right; x += 1) {
        const dx = x + 0.5 - cx;
        const dy = y + 0.5 - cy;
        const d = (dx * dx + dy * dy) / (r * r);
        if (d > 1 || (x + 0.5) ** 2 + (y + 0.5) ** 2 > inner) continue;
        const px = x - x0;
        const py = y - y0;
        const color = paint(dx, dy, Math.sqrt(d), px, py);
        if (color) pixels[py * width + px] = color;
      }
    };
    for (const s of this.spots) {
      if (s.kind === 'patch' && this.life < s.threshold) continue;
      const a = s.angle - cam;
      const cx = Math.round(Math.sin(a) * s.dist);
      const cy = Math.round(-Math.cos(a) * s.dist);
      if (cx + s.r * 1.6 < x0 || cx - s.r * 1.6 > x1 || cy - s.r * 1.6 > y1) continue;
      if (s.kind === 'crater') {
        // la pared de enfrente a la luz brilla; la de arriba a la izquierda queda en sombra
        each(cx, cy, s.r, (dx, dy, d, x, y) => {
          const lit = (dx * lightX + dy * lightY) / s.r;
          return pick(this.faceTones, d > 0.84 ? 2 - lit * 2.4 : 4.1 - lit * 2.2, x, y);
        });
      } else {
        for (const lobe of s.lobes) {
          const la = lobe.angle - cam;
          const ox = Math.round(Math.sin(la) * lobe.dist);
          const oy = Math.round(-Math.cos(la) * lobe.dist);
          each(cx + ox, cy + oy, lobe.r, (dx, dy, d, x, y) => {
            const edge = (1 - d) * lobe.r; // el prado se deshace en el borde
            if (edge < 4 && edge / 4 < bayer4[(y & 3) * 4 + (x & 3)]) return 0;
            return pick(this.lushTones, 1.35 + (((dx + ox) * lightX + (dy + oy) * lightY) / s.r) * 1.3, x, y);
          });
        }
      }
    }
  }

  drawRim(cam) {
    const { rim, pixels, buckets, zones, detail, thick, radius, snow, width, soilTones } = this;
    const turn = ((cam % tau) + tau) % tau;
    const lip = Math.max(1, 1.6 * detail);
    for (let n = 0; n < rim.length; n += 4) {
      const i = rim[n];
      const depth = rim[n + 1];
      if (depth < 0) {
        pixels[i] = ink;
        continue;
      }
      const x = i % width;
      const y = Math.floor(i / width);
      const grain = bayer4[(y & 3) * 4 + (x & 3)] - 0.5;
      const angle = (rim[n + 2] + turn) % tau;
      // la trama tambien une las zonas vecinas con distinta vida
      const zone = zones[Math.floor((angle / tau) * buckets) % buckets];
      const color = zones[(Math.floor((angle / tau) * buckets + grain * 3) + buckets) % buckets].tones;
      const light = rim[n + 3] * 0.5;
      const cover = snow > 0 ? (1.5 + 5 * snow * (0.7 + 0.3 * Math.sin(angle * radius * 0.16))) * detail : 0;
      if (depth + grain * 2 * detail < cover) pixels[i] = pick(snowTones, (depth / cover) * 1.7 + light, x, y);
      else if (depth < lip) pixels[i] = pick(color, 0.75 + light, x, y);
      else if (depth < zone.edge) pixels[i] = zone.crack && depth > 3 * detail ? color[4] : pick(color, 1 + (depth / zone.edge) * 1.9 + light, x, y);
      else if (depth < zone.edge + 1.4 * detail) pixels[i] = color[4];
      else pixels[i] = pick(soilTones, 0.3 + ((depth - zone.edge) / (thick - zone.edge)) * 2.4 + light, x, y);
    }
  }
}

// Planeta entero en un solo dibujo (galaxia)
export function paintSmallPlanet(radius, lifeAt, { dryTop, planetLife, seed }) {
  const painter = new PlanetPainter(radius, { seed, detail: Math.max(0.16, Math.min(0.5, radius / 160)) });
  painter.setGround({ lifeAt, dryTop, planetLife });
  painter.draw(0);
  return painter.canvas;
}
