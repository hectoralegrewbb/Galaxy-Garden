// Banco de sprites. Guarda cada dibujo sin contorno y arma las variantes a pedido:
//   angle  -> gira con el planeta en pasos fijos y pone el contorno DESPUES, asi nunca se rompe
//   sway   -> mece la punta de a pixel entero (viento)
//   squash -> aplasta (>0) o estira (<0) en pixeles enteros
//   look   -> 'wilt' (sediento), 'gold' (dorada), 'snow' (nevada)
import { bedArt, bedSize } from './flora/beds.js';
import { drawTree, treeRecipes, treeSize } from './flora/trees.js';
import { critterFrames, farmerFrames, neighborArt, robotFrames } from './folk.js';
import { propArt, flatProps, cloudArt } from './props.js';
import { iconArt, bigArt } from './icons.js';
import { minis } from './minis.js';
import { ramps } from './palette.js';
import { fromLch, hexToRgb, rgbToHex, toLch } from './color.js';
import { PixelArt, scale2x, pack, unpack } from './pixelArt.js';

const stepSize = (4 * Math.PI) / 180;
const maxTextures = 1000;
const goldTones = ramps.yellow.map((hex) => unpack(pack(hex)));

const looks = {
  // sed: el tono gira hacia el ocre y pierde saturacion, la luz casi no cambia
  wilt: (art) => art.recolor((r, g, b) => {
    const [L, C, h] = toLch(rgbToHex([r, g, b]));
    return hexToRgb(fromLch([L * 0.86 + 0.02, C * 0.45 + 0.035, h + (((62 - h + 540) % 360) - 180) * 0.75]));
  }),
  gold: (art) => art.recolor((r, g, b) => {
    const light = (r * 0.35 + g * 0.5 + b * 0.15) / 255;
    return goldTones[light > 0.72 ? 0 : light > 0.52 ? 1 : light > 0.34 ? 2 : 3];
  }),
  // nieve: blanquea lo primero que se toca desde arriba en cada columna
  snow: (art) => {
    const out = art.clone();
    const white = pack('#ffffff');
    const shade = pack('#cfe0f5');
    for (let x = 0; x < art.width; x += 1) {
      let y = 0;
      while (y < art.height && !art.data[y * art.width + x]) y += 1;
      const deep = 2 + ((x * 7) % 3);
      for (let i = 0; i <= deep && y + i < art.height - 3; i += 1) if (art.data[(y + i) * art.width + x]) out.data[(y + i) * art.width + x] = i === deep ? shade : white;
    }
    return out;
  },
};

function swayed(art, amount) {
  const out = new PixelArt(art.width + Math.abs(amount) * 2, art.height);
  for (let y = 0; y < art.height; y += 1) {
    const shift = Math.round(amount * (1 - y / art.height) ** 1.5) + Math.abs(amount);
    for (let x = 0; x < art.width; x += 1) out.data[y * out.width + x + shift] = art.data[y * art.width + x];
  }
  return out;
}

function squashed(art, amount) {
  const height = Math.max(4, art.height - amount);
  const width = Math.max(4, art.width + Math.round(amount * 0.8));
  const out = new PixelArt(width, height);
  for (let y = 0; y < height; y += 1) for (let x = 0; x < width; x += 1) out.data[y * width + x] = art.data[Math.floor(((y + 0.5) / height) * art.height) * art.width + Math.floor(((x + 0.5) / width) * art.width)];
  return out;
}

function flipped(art) {
  return new PixelArt(art.width, art.height).stamp(art, 0, 0, true);
}

// Gira alrededor del ancla usando la version x4 suavizada como fuente
function rotated(big, angle, ax, ay) {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const w = big.width / 4;
  const h = big.height / 4;
  const corners = [[-ax, -ay], [w - ax, -ay], [-ax, h - ay], [w - ax, h - ay]].map(([x, y]) => [x * cos - y * sin, x * sin + y * cos]);
  const left = Math.floor(Math.min(...corners.map((c) => c[0]))) - 1;
  const top = Math.floor(Math.min(...corners.map((c) => c[1]))) - 1;
  const right = Math.ceil(Math.max(...corners.map((c) => c[0]))) + 1;
  const bottom = Math.ceil(Math.max(...corners.map((c) => c[1]))) + 1;
  const out = new PixelArt(right - left, bottom - top);
  for (let y = 0; y < out.height; y += 1) {
    for (let x = 0; x < out.width; x += 1) {
      const dx = x + left + 0.5;
      const dy = y + top + 0.5;
      const sx = Math.floor((dx * cos + dy * sin + ax) * 4);
      const sy = Math.floor((-dx * sin + dy * cos + ay) * 4);
      if (sx >= 0 && sy >= 0 && sx < big.width && sy < big.height) out.data[y * out.width + x] = big.data[sy * big.width + sx];
    }
  }
  return { art: out, ax: -left, ay: -top };
}

function collectSources() {
  const sources = new Map();
  const add = (key, make, options = {}) => sources.set(key, { make, outline: true, anchor: 'base', ...options });
  const plant = (draw, [w, h]) => () => {
    const p = new PixelArt(w + 4, h + 1);
    draw(p, (w + 4) / 2, h);
    return p;
  };
  for (const [id, stages] of Object.entries(bedArt)) {
    if (typeof stages === 'function') add('sprout', plant(stages, bedSize(0)));
    else stages.forEach((draw, i) => add(id + (i + 1), plant(draw, bedSize(i + 1))));
  }
  for (const id of Object.keys(treeRecipes)) for (const stage of [1, 2, 'bloom', 3]) add(id + stage, plant((p, x, y) => drawTree(p, x, y, id, stage), treeSize[stage] || treeSize[3]));
  for (const [key, make] of Object.entries({ ...farmerFrames, ...propArt })) add(key, make, { outline: !flatProps.has(key) });
  for (const [key, make] of Object.entries({ ...robotFrames, ...critterFrames, ...cloudArt })) add(key, make, { anchor: 'middle' });
  for (const [key, make] of Object.entries(iconArt)) add('icon_' + key, make, { anchor: 'middle' });
  for (const [key, make] of Object.entries({ ...bigArt, ...Object.fromEntries(Object.entries(neighborArt).map(([id, make]) => ['face_' + id, make])) })) add(key, make, { anchor: 'middle' });
  for (const [key, make] of Object.entries(minis)) add(key, make, { outline: false });
  return sources;
}

export class SpriteBank {
  constructor(textures) {
    this.textures = textures;
    this.sources = collectSources();
    this.bases = new Map();
    this.frames = new Map();
    this.clock = 0;
  }

  // Las texturas fijas (interfaz, vista de planeta) se crean con su nombre
  registerStatic() {
    for (const [key, source] of this.sources) {
      if (this.textures.exists(key)) continue;
      const art = source.make();
      this.textures.addCanvas(key, (source.outline ? art.outlined() : art).toCanvas());
    }
  }

  has(key) {
    return this.sources.has(key);
  }

  heightOf(key) {
    return this.base(key, '', false, 0, 0).art.height;
  }

  base(key, look, flip, sway, squash) {
    const id = `${key}|${look}|${flip ? 1 : 0}|${sway}|${squash}`;
    let base = this.bases.get(id);
    if (base) return base;
    const source = this.sources.get(key);
    let art = source.make();
    for (const name of look.split('+')) if (looks[name]) art = looks[name](art);
    if (flip) art = flipped(art);
    if (squash) art = squashed(art, squash);
    if (sway) art = swayed(art, sway);
    base = { art, big: null, ax: art.width / 2, ay: source.anchor === 'middle' ? art.height / 2 : art.height - 1, outline: source.outline };
    this.bases.set(id, base);
    return base;
  }

  // Pone en image la variante pedida, con el ancla en su lugar
  apply(image, key, { angle = 0, look = '', flip = false, sway = 0, squash = 0 } = {}) {
    const step = Math.round(angle / stepSize);
    const id = `${key}|${look}|${flip ? 1 : 0}|${sway}|${squash}@${step}`;
    let frame = this.frames.get(id);
    if (!frame) {
      const base = this.base(key, look, flip, sway, squash);
      let turned = { art: base.art, ax: base.ax, ay: base.ay };
      if (step) {
        base.big = base.big || scale2x(scale2x(base.art));
        turned = rotated(base.big, step * stepSize, base.ax, base.ay);
      }
      const art = base.outline ? turned.art.outlined() : turned.art;
      const pad = base.outline ? 1 : 0;
      frame = { key: 'v:' + id, ax: Math.round(turned.ax + pad), ay: Math.round(turned.ay + pad), used: 0 };
      frame.texture = this.textures.addCanvas(frame.key, art.toCanvas(frame.ax, frame.ay));
      this.frames.set(id, frame);
      if (this.frames.size > maxTextures) this.prune();
    }
    this.clock += 1;
    frame.used = this.clock;
    // se compara la textura y no la clave: una variante podada y rehecha repite la clave
    if (image.texture !== frame.texture) image.setTexture(frame.key);
    image.setDisplayOrigin(frame.ax, frame.ay);
    return image;
  }

  // Tira la mitad que hace mas que no se usa
  prune() {
    const old = [...this.frames.entries()].sort((a, b) => a[1].used - b[1].used).slice(0, maxTextures / 2);
    const limit = this.clock - 4000;
    for (const [id, frame] of old) {
      if (frame.used > limit) break;
      this.textures.remove(frame.key);
      this.frames.delete(id);
    }
  }
}
