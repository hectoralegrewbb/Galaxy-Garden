// Arboles frutales. Todos salen de una receta: forma, hojas, fruta y flor. Etapas: 1 plantin,
// 2 joven, 'bloom' adulto en flor (despues de cosechar) y 3 con fruta.
import { ramps } from '../palette.js';
import { noise, tone } from '../pixelArt.js';
import { produce } from './produce.js';

const { leaf, leafCool, leafWarm, leafBlue, bark, pink, cream, yellow, star, purple } = ramps;

export const treeRecipes = {
  apple: { shape: 'round', leaf, fruit: 'apple', blossom: cream, spots: 8, seed: 4 },
  orange: { shape: 'round', leaf, fruit: 'orange', blossom: cream, spots: 8, seed: 9 },
  lemon: { shape: 'tall', leaf: leafCool, fruit: 'lemon', blossom: cream, spots: 7, seed: 13 },
  cherry: { shape: 'wide', leaf, bloomLeaf: ['#fff0f4', '#ffc4d6', '#f294b4', '#c25f8c'], fruit: 'cherry', blossom: pink, spots: 11, fruitSize: 2.6, seed: 17 },
  peach: { shape: 'wide', leaf: leafWarm, fruit: 'peach', blossom: pink, spots: 7, seed: 21 },
  avocado: { shape: 'tall', leaf: leafCool, fruit: 'avocado', blossom: yellow, spots: 6, seed: 26 },
  banana: { shape: 'palm', leaf, fruit: 'banana', trunk: [leafWarm[1], leafWarm[2], leafWarm[3], '#3f5a3a'], seed: 2 },
  coconut: { shape: 'palm', leaf: leafCool, fruit: 'coconut', trunk: bark, tall: true, seed: 3 },
  moon: { shape: 'willow', leaf: leafBlue, fruit: 'moon', blossom: star, trunk: [purple[0], purple[1], purple[2], purple[3]], spots: 6, seed: 31 },
};

export const treeSize = { 1: [24, 30], 2: [44, 48], 3: [64, 72] };

const shapes = {
  round: { rx: 25, ry: 20, trunk: 20, lobes: 8 },
  tall: { rx: 20, ry: 23, trunk: 17, lobes: 8 },
  wide: { rx: 28, ry: 17, trunk: 22, lobes: 9 },
  willow: { rx: 25, ry: 17, trunk: 24, lobes: 8 },
};

function trunk(p, x, y, height, thick, ramp) {
  const w = thick;
  for (let j = 0; j < height; j += 1) {
    const t = j / height;
    const wide = w + (t < 0.18 ? Math.round((0.18 - t) * 26) : 0);
    const left = Math.round(x - wide / 2);
    for (let i = 0; i < wide; i += 1) p.set(left + i, y - 1 - j, tone(ramp, 0.75 + (i / Math.max(1, wide - 1)) * 2.2 + t * 0.35, w > 4 ? 2 : 0));
  }
  p.set(x - 1, y - height * 0.45, ramp[3]).set(x, y - height * 0.45, ramp[3]).set(x, y - height * 0.62, ramp[1]);
}

// Lugares para fruta o flores, repartidos en la copa sin encimarse
function spotsIn(cx, cy, rx, ry, count, seed) {
  const rnd = noise(seed * 7 + 5);
  const out = [];
  for (let tries = 0; tries < 400 && out.length < count; tries += 1) {
    const a = rnd() * Math.PI * 2;
    const d = Math.sqrt(rnd()) * 0.82;
    const spot = [Math.round(cx + Math.cos(a) * rx * d), Math.round(cy + Math.sin(a) * ry * d)];
    if (out.every(([x, y]) => Math.hypot(x - spot[0], y - spot[1]) > 9)) out.push(spot);
  }
  return out;
}

function palm(p, x, y, recipe, scale, state) {
  const h = Math.round((recipe.tall ? 46 : 36) * scale);
  const lean = recipe.tall ? 5 * scale : 0;
  const w = Math.max(2, Math.round(5 * scale));
  for (let j = 0; j < h; j += 1) {
    const bend = lean * Math.sin((j / h) * 1.5);
    for (let i = 0; i < w; i += 1) p.set(x - w / 2 + i + bend, y - 1 - j, j % 5 === 0 ? recipe.trunk[3] : tone(recipe.trunk, 0.8 + (i / Math.max(1, w - 1)) * 1.8 + (4 - (j % 5)) * 0.08, w > 3 ? 1 : 0));
  }
  const tx = x + lean;
  const ty = y - h;
  const reach = 25 * scale;
  if (state === 'fruit') {
    if (recipe.fruit === 'banana') {
      for (const side of [-1, 1]) for (let i = 0; i < 4; i += 1) p.leaf(tx + side * (3 + i * 2), ty + 3, tx + side * (4 + i * 3), ty + 14 - i, 4, yellow);
    } else for (const [dx, dy] of [[-5, 4], [4, 5], [0, 8]]) produce.coconut(p, tx + dx, ty + dy, 3.3);
  }
  // hojas arqueadas: cada una son dos tramos con flecos
  const fronds = scale > 0.6 ? [-1.75, 1.75, -1.2, 1.2, -0.62, 0.62, 0] : [-1.3, 1.3, -0.5, 0.5];
  for (const a of fronds) {
    const mx = tx + Math.sin(a) * reach * 0.6;
    const my = ty - Math.cos(a) * reach * 0.42 - 5 * scale;
    const ex = tx + Math.sin(a) * reach * 1.08;
    const ey = my + (Math.abs(a) > 0.3 ? 9 : 2) * scale;
    const wide = (recipe.fruit === 'banana' ? 9 : 7) * scale;
    p.leaf(mx - (mx - tx) * 0.18, my + (ty - my) * 0.12, ex, ey, wide, recipe.leaf);
    p.leaf(tx, ty, mx + (ex - mx) * 0.25, my + (ey - my) * 0.1, wide * 0.8, recipe.leaf);
  }
  if (state === 'bloom') p.blob(tx, ty + 2, 3, 4, recipe.fruit === 'banana' ? purple : cream);
}

function broadleaf(p, x, y, recipe, scale, state) {
  const s = shapes[recipe.shape];
  const rx = s.rx * scale;
  const ry = s.ry * scale;
  const h = Math.round(s.trunk * scale);
  const cy = y - h - ry * 0.82;
  const wood = recipe.trunk || bark;
  trunk(p, x, y, h + Math.round(ry * 0.6), Math.max(2, Math.round(7 * scale)), wood);
  if (scale > 0.8) p.line(x, y - h + 2, x - 8, y - h - 6, wood[2], 2).line(x + 1, y - h + 1, x + 9, y - h - 7, wood[3], 2);
  const foliage = state === 'bloom' && recipe.bloomLeaf ? recipe.bloomLeaf : recipe.leaf;
  p.canopy(x, cy, rx, ry, foliage, { lobes: s.lobes, seed: recipe.seed, ticks: Math.round(16 * scale) });
  if (recipe.shape === 'willow') {
    const rnd = noise(recipe.seed);
    for (let i = -4; i <= 4; i += 1) {
      const lx = x + (i / 4) * rx * 0.86;
      const from = cy + ry * 0.35 - Math.abs(i);
      const length = (13 + rnd() * 8) * scale;
      p.line(lx, from, lx, from + length, foliage[2], 2).line(lx - 1, from, lx - 1, from + length * 0.7, foliage[1]).set(lx, from + length, foliage[0]);
    }
  }
  if (!state) return;
  const spots = spotsIn(x, cy + ry * 0.06, rx, ry, recipe.spots + (state === 'bloom' ? 4 : 0), recipe.seed);
  for (const [sx, sy] of spots) {
    if (state === 'fruit') produce[recipe.fruit](p, sx, sy, recipe.fruitSize || 3.2);
    else {
      const c = recipe.blossom;
      p.set(sx, sy - 1, c[1]).set(sx - 1, sy, c[1]).set(sx + 1, sy, c[1]).set(sx, sy + 1, c[2]).set(sx, sy, recipe.blossom === star ? c[0] : yellow[1]);
    }
  }
}

// state: null, 'bloom' o 'fruit'
export function drawTree(p, x, y, id, stage) {
  const recipe = treeRecipes[id];
  const scale = { 1: 0.4, 2: 0.7, bloom: 1, 3: 1 }[stage];
  const state = stage === 3 ? 'fruit' : stage === 'bloom' ? 'bloom' : null;
  (recipe.shape === 'palm' ? palm : broadleaf)(p, x, y, recipe, scale, state);
}
