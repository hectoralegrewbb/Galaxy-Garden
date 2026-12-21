// Pinta el disco del planeta pixel por pixel. Solo usa anillos solidos (sin tramas finas)
// para que al girar no aparezcan parpadeos.
import { planetColors, hexToRgb, mixHex } from './palette.js';

const tau = Math.PI * 2;

function surfaceRamp(life, dryTop) {
  const pick = (i) =>
    life < 0.5
      ? mixHex(dryTop[i], planetColors.midTop[i], life * 2)
      : mixHex(planetColors.midTop[i], planetColors.greenTop[i], (life - 0.5) * 2);
  return [hexToRgb(pick(0)), hexToRgb(pick(1)), hexToRgb(pick(2))];
}

function hash(n) {
  const x = Math.sin(n * 127.1) * 43758.5453;
  return x - Math.floor(x);
}

// lifeAt(angle) -> 0..1. options: { band, atmosphere (0..1), atmosphereThickness, buckets }
export function paintPlanet(radius, lifeAt, options = {}) {
  const band = options.band ?? 7;
  const atmo = options.atmosphere ?? 0;
  const atmoThick = options.atmosphereThickness ?? 10;
  const buckets = options.buckets ?? Math.max(48, Math.round(radius * 1.2));
  const pad = atmoThick + 3;
  const size = Math.ceil((radius + pad) * 2);
  const center = size / 2;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const image = ctx.createImageData(size, size);
  const data = image.data;

  const ramps = [];
  const crackAt = [];
  for (let b = 0; b < buckets; b += 1) {
    const life = lifeAt(((b + 0.5) / buckets) * tau);
    ramps.push(surfaceRamp(life, options.dryTop || planetColors.dryTop));
    crackAt.push(life < 0.25 && hash(b + radius) > 0.55);
  }
  const crust = planetColors.crust.map(hexToRgb);
  const core = hexToRgb(planetColors.core);
  const outline = hexToRgb('#2b2135');
  const crack = hexToRgb(planetColors.crack);
  const sky = hexToRgb('#b8e4ff');
  const crustDepth = Math.max(4, radius * 0.22);

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const dx = x + 0.5 - center;
      const dy = y + 0.5 - center;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const i = (y * size + x) * 4;
      let color = null;
      let alpha = 255;
      if (dist < radius) {
        const depth = radius - dist;
        let angle = Math.atan2(dx, -dy);
        if (angle < 0) angle += tau;
        const bucket = Math.min(buckets - 1, Math.floor((angle / tau) * buckets));
        if (depth < band) {
          const ramp = ramps[bucket];
          color = depth < 2 ? ramp[0] : depth < band - 2 ? ramp[1] : ramp[2];
          if (crackAt[bucket] && depth >= 2 && depth < band - 1) color = crack;
        } else if (depth < band + crustDepth) {
          const k = Math.floor(((depth - band) / crustDepth) * 3);
          color = crust[Math.min(2, k)];
        } else if (dist > radius * 0.35) {
          color = crust[3];
        } else {
          color = core;
        }
      } else if (dist < radius + 1.1) {
        color = outline;
      } else if (atmo > 0 && dist < radius + 1 + atmoThick) {
        const t = (dist - radius - 1) / atmoThick; // 0 cerca del suelo, 1 afuera
        const ring = Math.floor(t * 3);
        alpha = Math.round(atmo * [90, 55, 28][ring]);
        color = sky;
      }
      if (!color) continue;
      data[i] = color[0];
      data[i + 1] = color[1];
      data[i + 2] = color[2];
      data[i + 3] = alpha;
    }
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
}
