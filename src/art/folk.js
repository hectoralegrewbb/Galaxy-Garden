// Personajes: el granjero, los robots ayudantes, los vecinos y los bichitos.
import { palette, ramps } from './palette.js';
import { PixelArt, slope, tone } from './pixelArt.js';
import { produce } from './flora/produce.js';

const { orange, metal, blue, skin, bark, cream, yellow, purple, leaf, leafCool, red, pink } = ramps;
const ink = palette.k;
const visor = ['#bfe9ff', '#5a7fd0', '#3a4a9a', '#2a2c66'];

// ---- granjero ----

// pose: { left, right } corrimiento de cada pie, lift de cada pie, bob del cuerpo, arms, glint (brillo del visor), tool
function farmer({ left = 0, right = 0, liftL = 0, liftR = 0, bob = 0, arms = 'down', glint = false, tool = null } = {}) {
  const p = new PixelArt(36, 45);
  const x = 17;
  const y = 44;
  const top = y - 24 + bob;
  // piernas y botas
  for (const [dx, off, lift] of [[-4, left, liftL], [4, right, liftR]]) {
    p.rect(x + dx - 2 + off, y - 9 + bob - lift, 4, 7 - bob, slope(orange, x + dx - 2 + off, y - 9, x + dx + 2 + off, y - 5, 1.9, 3));
    p.round(x + dx - 3 + off, y - 4 - lift, 7, 4, bark[2]).rect(x + dx - 2 + off, y - 4 - lift, 3, 1, bark[1]);
  }
  // mochila
  p.round(x - 12, top + 8, 6, 9, slope(metal, x - 12, top + 8, x - 7, top + 17, 0.8, 2.6));
  // cuerpo: enterito naranja con pechera
  p.round(x - 7, top + 6, 14, 12, slope(orange, x - 7, top + 6, x + 7, top + 15, 0.75, 3), 2);
  p.rect(x - 7, top + 15, 14, 2, bark[2]).rect(x - 1, top + 15, 3, 2, yellow[1]);
  // brazos
  const glove = (gx, gy) => p.disc(gx, gy, 2.2, 2.2, cream[1]);
  if (arms === 'down') {
    p.line(x - 7, top + 8, x - 9, top + 13, orange[1], 3).line(x + 7, top + 8, x + 9, top + 13, orange[3], 3);
    glove(x - 9, top + 15);
    glove(x + 9.5, top + 15);
  } else if (arms === 'front') {
    p.line(x + 3, top + 9, x + 11, top + 11, orange[1], 3);
    glove(x + 13, top + 11.5);
  } else {
    p.line(x - 7, top + 8, x - 11, top + 2, orange[1], 3).line(x + 7, top + 8, x + 11, top + 2, orange[3], 3);
    glove(x - 11.5, top);
    glove(x + 11.5, top);
  }
  // solo el casco: visor cerrado que refleja el cielo, sin rostro
  const hy = top - 3;
  p.blob(x, hy, 11, 10.5, metal, { gloss: false });
  p.rect(x - 7, hy + 9, 14, 2, metal[2]).rect(x - 6, hy + 9, 6, 1, metal[1]);
  p.round(x - 12, hy - 2, 3, 6, orange[2]).rect(x - 12, hy - 1, 1, 3, orange[1]);
  p.disc(x + 2, hy + 0.5, 8.4, 6.9, slope(metal, x - 6, hy - 6, x + 9, hy + 7, 3, 1.8));
  p.eachIn(x + 2.5, hy + 0.5, 7.6, 6.1, (nx, ny) => tone(visor, 1 + (ny + nx * 0.25 + 0.85) * 1.15));
  // el brillo recorre el visor cada tanto (en lugar del parpadeo)
  const shine = glint ? 5 : 0;
  p.line(x - 2 + shine, hy - 1, x + shine, hy - 4, '#ffffff', 2).line(x + 2 + shine, hy - 2, x + 3 + shine, hy - 4, visor[0]);
  p.rect(x + 6, hy + 4, 2, 1, visor[1]);
  if (tool === 'can') drawCan(p, x + 14, top + 11);
  if (tool === 'seed') for (const [dx, dy] of [[13, 16], [15, 14], [16, 18]]) p.rect(x + dx, top + dy, 2, 2, yellow[2]);
  return p;
}

function drawCan(p, x, y) {
  p.round(x - 2, y - 2, 8, 7, blue[2]).rect(x - 1, y - 1, 2, 5, blue[1]).line(x + 6, y + 3, x + 9, y - 1, blue[2], 2).rect(x + 8, y - 3, 2, 3, metal[1]);
}

export const farmerFrames = {
  farmerIdle0: () => farmer(),
  farmerIdle1: () => farmer({ bob: 1 }),
  farmerGlint: () => farmer({ glint: true }),
  farmerWalk0: () => farmer({ left: -4, right: 3, bob: 1 }),
  farmerWalk1: () => farmer({ left: -1, right: 1, liftL: 2 }),
  farmerWalk2: () => farmer({ left: 3, right: -4, bob: 1 }),
  farmerWalk3: () => farmer({ left: 1, right: -1, liftR: 2 }),
  farmerJump: () => farmer({ left: -2, right: 2, liftL: 2, liftR: 1, arms: 'up' }),
  farmerWater: () => farmer({ arms: 'front', tool: 'can' }),
  farmerPlant: () => farmer({ arms: 'front', tool: 'seed', bob: 2 }),
  farmerHarvest: () => farmer({ arms: 'up', glint: true }),
};

// ---- robots ----

const trades = {
  water: { ramp: blue, tool: (p, x, y) => p.round(x - 4, y, 9, 4, blue[2]).rect(x - 3, y + 4, 1, 1, blue[1]).rect(x, y + 4, 1, 2, blue[0]).rect(x + 3, y + 4, 1, 1, blue[1]) },
  plant: { ramp: yellow, tool: (p, x, y) => p.round(x - 4, y, 9, 5, bark[1]).rect(x - 3, y, 7, 1, bark[0]).leaf(x, y + 1, x + 3, y - 1, 2, leaf) },
  care: { ramp: leaf, tool: (p, x, y) => p.disc(x - 1, y + 2, 2, 2, pink[2]).disc(x + 2, y + 2, 2, 2, pink[2]).line(x - 2, y + 3, x + 0.5, y + 5, pink[2]).line(x + 3, y + 3, x + 0.5, y + 5, pink[2]) },
  harvest: { ramp: orange, tool: (p, x, y) => p.round(x - 5, y, 11, 5, cream[2]).rect(x - 4, y + 1, 9, 1, cream[3]).disc(x - 2, y, 2, 1.6, red[2]).disc(x + 2, y, 2, 1.6, orange[1]) },
  bee: null,
};

// frame: 0 y 1 alternan las helices; work = ojos contentos
function robot(kind, frame, work) {
  const { ramp, tool } = trades[kind];
  const p = new PixelArt(30, 30);
  const x = 15;
  const y = 14;
  // helices a los costados
  const span = frame ? 5 : 3;
  for (const side of [-1, 1]) {
    p.rect(x + side * 11 - (side < 0 ? 1 : 0), y - 3, 2, 5, metal[3]);
    p.rect(x + side * 11 - span + (side < 0 ? 0 : 1), y - 5, span * 2, 1, metal[1]);
  }
  p.line(x, y - 8, x, y - 11, metal[3]).disc(x + 0.5, y - 12, 2, 2, ramp[1]);
  p.blob(x + 0.5, y, 10, 8.5, metal);
  p.rect(x - 8, y + 4, 17, 2, ramp[2]).rect(x - 7, y + 4, 6, 1, ramp[1]);
  // pantalla con la cara
  p.round(x - 6, y - 5, 13, 9, '#2a2457', 2).rect(x - 5, y - 5, 5, 1, '#4a4090');
  if (work) for (const ex of [-4, 2]) p.set(x + ex, y, ramp[0]).set(x + ex + 1, y - 1, ramp[0]).set(x + ex + 2, y - 1, ramp[0]).set(x + ex + 3, y, ramp[0]);
  else p.rect(x - 4, y - 2, 2, 3, ramp[0]).rect(x + 3, y - 2, 2, 3, ramp[0]);
  p.rect(x, y + 1, 2, 1, ramp[1]);
  tool(p, x, y + 8);
  return p;
}

export const robotFrames = {};
for (const kind of ['water', 'plant', 'care', 'harvest']) {
  robotFrames[kind + 'Bot0'] = () => robot(kind, 0, false);
  robotFrames[kind + 'Bot1'] = () => robot(kind, 1, false);
  robotFrames[kind + 'BotWork'] = () => robot(kind, 1, true);
}

// ---- vecinos (retratos de 26x26) ----

const eyes = (p, x, y, gap = 6) => p.rect(x - gap / 2 - 1, y, 2, 3, ink).rect(x + gap / 2 - 1, y, 2, 3, ink).set(x - gap / 2 - 1, y, '#ffffff').set(x + gap / 2 - 1, y, '#ffffff');
const smile = (p, x, y, color = ink) => p.set(x - 2, y, color).rect(x - 1, y + 1, 3, 1, color).set(x + 2, y, color);

const faces = {
  // Abuela Nebulosa: rodete de nube y anteojos
  abuela: (p) => {
    p.round(4, 20, 18, 6, pink[2], 2).rect(6, 21, 14, 1, pink[1]);
    p.blob(13, 5, 6, 5, metal);
    p.blob(13, 14, 9.5, 9, metal);
    p.blob(13, 15, 7.5, 7, purple, { gloss: false });
    eyes(p, 13, 14, 7);
    for (const x of [7, 14]) p.rect(x, 12, 5, 1, yellow[2]).rect(x, 17, 5, 1, yellow[2]).rect(x - 1, 13, 1, 4, yellow[2]).rect(x + 5, 13, 1, 4, yellow[2]);
    smile(p, 13, 19);
  },
  // Capitan Tuerca: robot viejo con gorra de comandante
  capitan: (p) => {
    p.round(5, 20, 16, 6, blue[3], 2).rect(12, 21, 2, 2, yellow[1]);
    p.round(4, 8, 18, 14, slope(metal, 4, 8, 20, 20, 0.8, 2.7), 2);
    p.round(6, 11, 14, 7, '#2a2457').rect(8, 13, 3, 3, leafCool[0]).rect(15, 13, 3, 3, leafCool[0]);
    p.rect(10, 20, 6, 1, metal[3]);
    p.eachIn(13, 7, 10, 3, () => blue[3]).round(6, 1, 14, 6, slope(blue, 6, 1, 18, 7, 0.8, 2.6), 2).rect(12, 3, 2, 2, yellow[1]);
  },
  // Maestra Cometa: piel celeste y pelo como cola de cometa
  maestra: (p) => {
    p.round(4, 20, 18, 6, leafCool[2], 2);
    p.leaf(8, 8, 25, 3, 9, orange).leaf(8, 11, 26, 11, 8, orange).blob(11, 8, 8, 6, orange);
    p.blob(12, 14, 8, 8, blue, { gloss: false });
    p.disc(12, 8.5, 7.5, 3, orange[1]);
    eyes(p, 12, 13, 7);
    smile(p, 12, 18);
    p.disc(6, 18, 1.5, 1.2, pink[1]).disc(18, 18, 1.5, 1.2, pink[1]);
  },
  // Chef Saturno: cabeza de planeta con su anillo y gorro
  chef: (p) => {
    p.round(4, 21, 18, 5, cream[1], 2);
    p.blob(13, 15, 8.5, 8, yellow);
    p.eachIn(13, 16, 13, 3.4, (nx, ny) => (Math.hypot(nx, ny) > 0.74 && ny > -0.2 ? orange[2] : null));
    eyes(p, 13, 12, 7);
    smile(p, 13, 19);
    p.blob(8, 4, 4, 4, cream).blob(18, 4, 4, 4, cream).blob(13, 3.5, 5, 4, cream).round(8, 5, 11, 4, cream[1]).rect(8, 8, 11, 1, cream[2]);
  },
  // Pibe Orbita: un solo ojo y gorra para atras
  pibe: (p) => {
    p.round(5, 21, 16, 5, red[2], 2);
    p.blob(13, 14, 9, 9, leaf);
    p.disc(13, 14, 5, 5, '#ffffff').disc(14, 14.5, 2.6, 2.6, ink).set(13, 13, '#ffffff');
    smile(p, 13, 20);
    p.eachIn(13, 9, 9.5, 6, (nx, ny) => (ny < 0.1 ? tone(red, 1.4 + nx * 0.9 + ny * 0.5) : null)).round(1, 8, 8, 3, red[3]);
    p.line(18, 4, 21, 1, leaf[3]).disc(21.5, 1.5, 1.6, 1.6, yellow[1]);
  },
};

export const neighborArt = Object.fromEntries(
  Object.entries(faces).map(([id, draw]) => [id, () => {
    const p = new PixelArt(26, 26);
    draw(p);
    return p;
  }]),
);

// ---- bichitos ----

const wingRamps = { pink, lilac: purple, yellow, blue };
export const butterflyKinds = Object.keys(wingRamps);
export const critterFrames = {};
for (const [name, ramp] of Object.entries(wingRamps)) {
  critterFrames['fly_' + name + '0'] = () => new PixelArt(9, 7).blob(2.5, 2.4, 2.4, 2.4, ramp).blob(6.5, 2.4, 2.4, 2.4, ramp).blob(3, 5.2, 1.7, 1.7, ramp).blob(6, 5.2, 1.7, 1.7, ramp).rect(4, 1, 1, 5, ink);
  critterFrames['fly_' + name + '1'] = () => new PixelArt(9, 7).rect(3, 1, 1, 4, ramp[1]).rect(5, 1, 1, 4, ramp[2]).rect(4, 1, 1, 5, ink);
}
critterFrames.bee0 = () => new PixelArt(8, 7).disc(3, 1.6, 2, 1.6, blue[0]).disc(5.5, 1.6, 1.6, 1.4, metal[0]).round(1, 3, 6, 4, yellow[1]).rect(3, 3, 1, 4, ink).rect(5, 3, 1, 4, ink);
critterFrames.bee1 = () => new PixelArt(8, 7).rect(2, 2, 4, 1, blue[0]).round(1, 3, 6, 4, yellow[1]).rect(3, 3, 1, 4, ink).rect(5, 3, 1, 4, ink);
critterFrames.floatSeed = () => new PixelArt(9, 11).line(4, 5, 4, 9, cream[2]).disc(4.5, 9.5, 1.5, 1.4, bark[2]).line(4, 5, 1, 1, cream[0]).line(4, 5, 7, 1, cream[0]).line(4, 5, 4, 0, cream[0]).set(0, 2, cream[1]).set(8, 2, cream[1]);
critterFrames.fallenStar = () => {
  const p = new PixelArt(13, 13);
  produce.starflower(p, 6.5, 7, 6);
  return p.recolor((r, g, b) => (b > r ? [255, 224 - (b < 200 ? 40 : 0), b < 200 ? 80 : 130] : [r, g, b]));
};
