// Pinta la cara del planeta pixel por pixel. Solo usa manchas y anillos solidos (sin tramas finas)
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

function makeRng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shade(rgb, k) {
  return rgb.map((v) => Math.min(255, Math.round(v * k)));
}

// Manchas de la cara: crateres y parches que reverdecen con la vida del planeta
function makeSpots(radius, band, seed) {
  const rng = makeRng(seed);
  const spots = [];
  const inner = radius - band - 3;
  const craterCount = Math.max(3, Math.round(radius / 14));
  for (let i = 0; i < craterCount; i += 1) {
    const r = Math.max(2, Math.round(inner * (0.07 + rng() * 0.12)));
    const dist = rng() * (inner - r - 2);
    const angle = rng() * tau;
    spots.push({ kind: 'crater', x: Math.sin(angle) * dist, y: -Math.cos(angle) * dist, r });
  }
  const patchCount = Math.max(4, Math.round(radius / 9));
  for (let i = 0; i < patchCount; i += 1) {
    const r = Math.max(2, Math.round(inner * (0.1 + rng() * 0.2)));
    const dist = rng() * (inner - r * 0.5);
    const angle = rng() * tau;
    spots.push({ kind: 'patch', x: Math.sin(angle) * dist, y: -Math.cos(angle) * dist, r, threshold: 0.05 + (i / patchCount) * 0.8 });
  }
  return spots;
}

// lifeAt(angle) -> 0..1. options: { band, atmosphere, atmosphereThickness, buckets, dryTop, planetLife, seed }
export function paintPlanet(radius, lifeAt, options = {}) {
  const band = options.band ?? 7;
  const atmo = options.atmosphere ?? 0;
  const atmoThick = options.atmosphereThickness ?? 10;
  const buckets = options.buckets ?? Math.max(48, Math.round(radius * 1.2));
  const dryTop = options.dryTop || planetColors.dryTop;
  const planetLife = options.planetLife ?? 0;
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
    ramps.push(surfaceRamp(life, dryTop));
    crackAt.push(life < 0.25 && Math.abs(Math.sin(b * 12.9898 + radius) * 43758.5) % 1 > 0.6);
  }
  const faceDry = hexToRgb(dryTop[1]);
  const faceLife = Math.min(1, planetLife * 0.8);
  const face = hexToRgb(
    faceLife < 0.5 ? mixHex(dryTop[1], planetColors.midTop[1], faceLife * 2) : mixHex(planetColors.midTop[1], planetColors.greenTop[1], (faceLife - 0.5) * 2),
  );
  const patchGreen = hexToRgb(planetColors.greenTop[1]);
  const patchGreenLight = hexToRgb(planetColors.greenTop[0]);
  const crater = shade(faceDry, 0.8);
  const craterLip = shade(faceDry, 1.12);
  const outline = hexToRgb('#2b2135');
  const crack = hexToRgb(planetColors.crack);
  const sky = hexToRgb('#b8e4ff');
  const spots = makeSpots(radius, band, options.seed ?? Math.round(radius * 7));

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
        if (depth < band) {
          let angle = Math.atan2(dx, -dy);
          if (angle < 0) angle += tau;
          const bucket = Math.min(buckets - 1, Math.floor((angle / tau) * buckets));
          const ramp = ramps[bucket];
          color = depth < 2 ? ramp[0] : depth < band - 2 ? ramp[1] : ramp[2];
          if (crackAt[bucket] && depth >= 2 && depth < band - 1) color = crack;
        } else {
          color = face;
          for (const s of spots) {
            const sd = Math.hypot(dx - s.x, dy - s.y);
            if (sd > s.r) continue;
            if (s.kind === 'crater') color = sd > s.r - 1.2 ? craterLip : crater;
            else if (planetLife >= s.threshold) color = sd < s.r * 0.45 ? patchGreenLight : patchGreen;
          }
          const inner = depth - band;
          if (inner < 2) color = shade(color, 0.72);
          else if (inner < 5) color = shade(color, 0.86);
        }
      } else if (dist < radius + 1.1) {
        color = outline;
      } else if (atmo > 0 && dist < radius + 1 + atmoThick) {
        const t = (dist - radius - 1) / atmoThick;
        alpha = Math.round(atmo * [90, 55, 28][Math.min(2, Math.floor(t * 3))]);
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
