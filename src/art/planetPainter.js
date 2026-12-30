// Pinta el planeta pixel por pixel: la cara (cambia poco), el borde con pasto o arena (cambia con cada
// parcela), las sierras del fondo y la version chica para las otras vistas.
import { planetColors, ramps, hexToRgb } from './palette.js';
import { noise } from './pixelArt.js';

const tau = Math.PI * 2;
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const shade = (c, k) => [Math.min(255, c[0] * k), Math.min(255, c[1] * k), Math.min(255, c[2] * k)];
const mid = planetColors.midTop.map(hexToRgb);
const green = planetColors.greenTop.map(hexToRgb);
const ink = hexToRgb('#2b2135');
const snowTones = [hexToRgb('#ffffff'), hexToRgb('#cfe0f5')];
const dirtTones = ramps.dirt.map(hexToRgb);

// Color del suelo segun la vida: arena -> pasto seco -> pasto verde. [claro, medio, oscuro]
function groundRamp(life, dry) {
  return [0, 1, 2].map((i) => (life < 0.5 ? mix(dry[i], mid[i], life * 2) : mix(mid[i], green[i], (life - 0.5) * 2)));
}

function makeCanvas(size) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  return canvas;
}

const put = (data, i, c, alpha = 255) => {
  data[i] = c[0];
  data[i + 1] = c[1];
  data[i + 2] = c[2];
  data[i + 3] = alpha;
};

// Crateres y manchas verdes de la cara
function makeSpots(radius, seed) {
  const rnd = noise(seed + 1);
  const spots = [];
  const craterCount = Math.max(4, Math.round(radius / 26));
  for (let i = 0; i < craterCount; i += 1) {
    const r = Math.max(2, radius * (0.05 + rnd() * 0.09));
    const dist = rnd() * (radius * 0.86 - r);
    const a = rnd() * tau;
    spots.push({ kind: 'crater', x: Math.sin(a) * dist, y: -Math.cos(a) * dist, r });
  }
  const patchCount = Math.max(6, Math.round(radius / 15));
  for (let i = 0; i < patchCount; i += 1) {
    const r = Math.max(2, radius * (0.07 + rnd() * 0.15));
    const dist = Math.sqrt(rnd()) * radius * 0.88;
    const a = rnd() * tau;
    spots.push({ kind: 'patch', x: Math.sin(a) * dist, y: -Math.cos(a) * dist, r, threshold: 0.04 + (i / patchCount) * 0.8 });
  }
  return spots;
}

// La cara, sin el borde. planetLife decide el color de base y cuantas manchas brotaron.
export function paintFace(radius, { dryTop, planetLife, seed }) {
  const size = Math.ceil(radius * 2) + 2;
  const c = size / 2;
  const canvas = makeCanvas(size);
  const ctx = canvas.getContext('2d');
  const image = ctx.createImageData(size, size);
  const { data } = image;
  const dry = dryTop.map(hexToRgb);
  const base = groundRamp(Math.min(1, planetLife * 0.55), dry);
  const face = mix(base[1], base[2], 0.35);
  const rings = [face, shade(face, 0.94), shade(face, 0.87)];
  const at = (x, y) => (y * size + x) * 4;
  for (let y = 0; y < size; y += 1) {
    const dy = y + 0.5 - c;
    const span = radius * radius - dy * dy;
    if (span <= 0) continue;
    const half = Math.sqrt(span);
    for (let x = Math.max(0, Math.ceil(c - half)); x < Math.min(size, c + half); x += 1) {
      const dx = x + 0.5 - c;
      const depth = radius - Math.sqrt(dx * dx + dy * dy);
      put(data, at(x, y), depth < radius * 0.12 ? rings[2] : depth < radius * 0.24 ? rings[1] : rings[0]);
    }
  }
  const spot = (cx, cy, r, color) => {
    for (let y = Math.floor(cy - r); y <= cy + r; y += 1) for (let x = Math.floor(cx - r); x <= cx + r; x += 1) {
      if ((x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2 > r * r || x < 0 || y < 0 || x >= size || y >= size) continue;
      const i = at(x, y);
      if (data[i + 3]) put(data, i, color);
    }
  };
  for (const s of makeSpots(radius, seed)) {
    const x = c + s.x;
    const y = c + s.y;
    if (s.kind === 'crater') {
      spot(x, y, s.r, shade(face, 1.12));
      spot(x - s.r * 0.06, y - s.r * 0.08, s.r * 0.86, shade(face, 0.8));
      spot(x + s.r * 0.08, y + s.r * 0.1, s.r * 0.66, shade(face, 0.88));
    } else if (planetLife >= s.threshold) {
      const lush = groundRamp(0.6 + planetLife * 0.4, dry);
      spot(x, y, s.r, lush[2]);
      spot(x - s.r * 0.08, y - s.r * 0.1, s.r * 0.82, lush[1]);
      spot(x - s.r * 0.24, y - s.r * 0.28, s.r * 0.4, lush[0]);
    }
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
}

// Borde vivo: calcula una sola vez que pixeles tiene y despues solo cambia colores.
export class PlanetRim {
  // detail: grosor de las capas (1 = cerca, 0.3 = planeta chico)
  constructor(radius, detail = 1) {
    this.radius = radius;
    this.detail = detail;
    this.thick = Math.max(4, Math.round(24 * detail));
    this.size = Math.ceil((radius + 3) * 2);
    this.buckets = Math.max(48, Math.round((tau * radius) / (3 * Math.max(0.6, detail))));
    const c = this.size / 2;
    const cells = [];
    for (let y = 0; y < this.size; y += 1) {
      for (let x = 0; x < this.size; x += 1) {
        const dx = x + 0.5 - c;
        const dy = y + 0.5 - c;
        const depth = radius - Math.sqrt(dx * dx + dy * dy);
        if (depth < -1.2 || depth > this.thick) continue;
        let angle = Math.atan2(dx, -dy);
        if (angle < 0) angle += tau;
        cells.push(y * this.size + x, depth, angle);
      }
    }
    this.cells = new Float32Array(cells);
    this.canvas = makeCanvas(this.size);
    this.ctx = this.canvas.getContext('2d');
    this.image = this.ctx.createImageData(this.size, this.size);
  }

  // lifeAt(angulo) -> 0..1. snow: 0..1
  paint(lifeAt, dryTop, snow = 0) {
    const { cells, buckets, radius, detail, thick } = this;
    const { data } = this.image;
    const dry = dryTop.map(hexToRgb);
    const zones = [];
    for (let b = 0; b < buckets; b += 1) {
      const life = lifeAt(((b + 0.5) / buckets) * tau);
      const drip = Math.abs(Math.sin(b * 0.95)) * 5 * life + Math.abs(Math.sin(b * 12.9898) * 43758.5453) % 1 * 2;
      zones.push({ ramp: groundRamp(life, dry), edge: (6 + drip) * detail, life, crack: life < 0.25 && Math.abs(Math.sin(b * 78.233) * 43758.5) % 1 > 0.8 });
    }
    const soil = [mix(dirtTones[2], dry[2], 0.35), mix(dirtTones[3], dry[2], 0.2)];
    for (let n = 0; n < cells.length; n += 3) {
      const depth = cells[n + 1];
      const zone = zones[Math.min(buckets - 1, Math.floor((cells[n + 2] / tau) * buckets))];
      const wave = snow > 0 ? (1.5 + 5 * snow * (0.7 + 0.3 * Math.sin(cells[n + 2] * radius * 0.16))) * detail : 0;
      let color;
      if (depth < 0) color = ink;
      else if (depth < wave) color = depth > wave - 1.6 * detail ? snowTones[1] : snowTones[0];
      else if (depth < Math.max(1, 2.6 * detail)) color = zone.ramp[0];
      else if (depth < zone.edge) color = zone.crack && depth > 3 * detail ? zone.ramp[2] : zone.ramp[1];
      else if (depth < zone.edge + 1.8 * detail) color = zone.ramp[2];
      else if (depth < thick * 0.82) color = soil[0];
      else color = soil[1];
      put(data, cells[n] * 4, color);
    }
    this.ctx.putImageData(this.image, 0, 0);
    return this.canvas;
  }
}

// Sierras del fondo: un disco apenas mas grande con el borde ondulado. Se pinta claro y se tiñe despues.
export function paintRidge(radius, height, waves, seed) {
  const rnd = noise(seed);
  const parts = Array.from({ length: 4 }, (_, i) => ({ n: Math.round(waves * (1 + i * 1.3)), p: rnd() * tau, k: 1 / (1 + i * 0.9) }));
  const total = parts.reduce((sum, part) => sum + part.k, 0);
  const top = (a) => radius + height * (0.5 + 0.5 * (parts.reduce((sum, part) => sum + Math.sin(a * part.n + part.p) * part.k, 0) / total));
  const size = Math.ceil((radius + height + 2) * 2);
  const c = size / 2;
  const canvas = makeCanvas(size);
  const ctx = canvas.getContext('2d');
  const image = ctx.createImageData(size, size);
  const steps = 1440;
  const edge = Array.from({ length: steps }, (_, i) => top((i / steps) * tau));
  for (let y = 0; y < size; y += 1) for (let x = 0; x < size; x += 1) {
    const dx = x + 0.5 - c;
    const dy = y + 0.5 - c;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < radius - 16 || dist > radius + height) continue;
    let a = Math.atan2(dx, -dy);
    if (a < 0) a += tau;
    const limit = edge[Math.min(steps - 1, Math.floor((a / tau) * steps))];
    if (dist > limit) continue;
    const v = limit - dist < 2 ? 255 : limit - dist < 9 ? 222 : 200;
    put(image.data, (y * size + x) * 4, [v, v, v]);
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
}

// Planeta entero en un solo dibujo (vista de planeta, galaxia y titulo)
export function paintSmallPlanet(radius, lifeAt, { dryTop, planetLife, seed, rim, snow = 0 }) {
  const border = rim || new PlanetRim(radius, Math.max(0.16, Math.min(0.5, radius / 160)));
  const canvas = makeCanvas(border.size);
  const ctx = canvas.getContext('2d');
  const face = paintFace(radius, { dryTop, planetLife, seed });
  ctx.drawImage(face, Math.round((border.size - face.width) / 2), Math.round((border.size - face.height) / 2));
  ctx.drawImage(border.paint(lifeAt, dryTop, snow), 0, 0);
  return canvas;
}
