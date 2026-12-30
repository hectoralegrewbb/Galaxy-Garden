// Cultivos de cantero en sus etapas 1, 2 y 3 (la 0 es el brote, igual para todos).
// Cada funcion recibe el lienzo, el centro (x) y la linea del piso (y).
import { ramps } from '../palette.js';
import { produce, berryBlue } from './produce.js';

const { leaf, leafCool, leafWarm, leafBlue, yellow, purple, star, bark, pink } = ramps;

// Hojas que salen del mismo punto, abiertas en abanico
function fan(p, x, y, { count, spread, length, width = 5, ramp = leaf, lift = 0 }) {
  const order = Array.from({ length: count }, (_, i) => i).sort((a, b) => Math.abs(b - (count - 1) / 2) - Math.abs(a - (count - 1) / 2));
  for (const i of order) {
    const t = count === 1 ? 0 : (i / (count - 1)) * 2 - 1;
    const a = t * spread;
    const l = length * (1 - Math.abs(t) * 0.22);
    p.leaf(x + t * 1.5, y - lift, x + Math.sin(a) * l, y - lift - Math.cos(a) * l, width, ramp);
  }
}

const sizes = { 1: [24, 16], 2: [32, 24], 3: [36, 40] };

export const bedArt = {
  sprout: (p, x, y) => {
    p.stem([[x, y], [x, y - 4]], leaf, 2);
    p.leaf(x, y - 4, x - 6, y - 8, 4, leaf);
    p.leaf(x, y - 4, x + 6, y - 9, 4, leaf);
  },

  radish: [
    (p, x, y) => fan(p, x, y, { count: 3, spread: 0.8, length: 11 }),
    (p, x, y) => fan(p, x, y, { count: 5, spread: 1.1, length: 16, width: 6 }),
    (p, x, y) => {
      fan(p, x, y - 7, { count: 5, spread: 1.15, length: 17, width: 6 });
      p.blob(x, y - 4, 7, 6, pink);
      p.disc(x, y - 9, 3, 1.4, leaf[2]);
    },
  ],
  lettuce: [
    (p, x, y) => fan(p, x, y, { count: 3, spread: 1, length: 9, width: 6, ramp: leafWarm }),
    (p, x, y) => {
      fan(p, x, y, { count: 5, spread: 1.3, length: 13, width: 7, ramp: leafCool });
      p.blob(x, y - 5, 6, 5, leaf);
    },
    (p, x, y) => {
      fan(p, x, y, { count: 7, spread: 1.45, length: 17, width: 9, ramp: leafCool });
      p.blob(x - 4, y - 8, 7, 7, leaf);
      p.blob(x + 4, y - 8, 7, 7, leaf, { bias: -0.1 });
      p.blob(x, y - 9, 6.5, 8, leafWarm);
      p.line(x, y - 14, x, y - 4, leafWarm[0]).line(x, y - 9, x - 3, y - 12, leafWarm[0]).line(x, y - 7, x + 3, y - 10, leafWarm[0]);
    },
  ],
  carrot: [
    (p, x, y) => fan(p, x, y, { count: 5, spread: 0.7, length: 11, width: 2.4 }),
    (p, x, y) => fan(p, x, y, { count: 7, spread: 0.9, length: 17, width: 3 }),
    (p, x, y) => {
      fan(p, x, y - 6, { count: 9, spread: 1, length: 21, width: 3.2 });
      p.blob(x, y - 4, 6, 5, ramps.orange);
      p.line(x - 3, y - 3, x, y - 3, ramps.orange[3]);
      p.disc(x, y - 8, 2.5, 1.4, leaf[3]);
    },
  ],
  tomato: [
    (p, x, y) => {
      p.stem([[x, y], [x, y - 9]], leaf);
      p.leaf(x, y - 4, x - 7, y - 9, 5, leaf).leaf(x, y - 6, x + 7, y - 11, 5, leaf).leaf(x, y - 8, x, y - 15, 4, leaf);
    },
    (p, x, y) => {
      p.line(x, y, x, y - 23, bark[1], 2);
      p.canopy(x, y - 12, 10, 10, leaf, { lobes: 6, seed: 3, ticks: 6 });
    },
    (p, x, y) => {
      p.line(x, y, x, y - 34, bark[1], 2);
      p.canopy(x, y - 19, 12, 15, leaf, { lobes: 7, seed: 5, ticks: 8 });
      for (const [dx, dy] of [[-6, -26], [5, -22], [-7, -14], [3, -11]]) produce.tomato(p, x + dx, y + dy, 3.6);
    },
  ],
  strawberry: [
    (p, x, y) => fan(p, x, y, { count: 3, spread: 1.1, length: 9, width: 6 }),
    (p, x, y) => {
      p.canopy(x, y - 6, 11, 6, leaf, { lobes: 6, seed: 8, ticks: 6 });
      for (const [dx, dy] of [[-5, -9], [4, -7]]) p.disc(x + dx, y + dy, 2, 2, '#fffdf2').set(x + dx, y + dy, yellow[2]);
    },
    (p, x, y) => {
      p.canopy(x, y - 9, 15, 9, leaf, { lobes: 8, seed: 11, ticks: 9 });
      for (const [dx, dy] of [[-10, -5], [-3, -8], [5, -4], [11, -8]]) produce.strawberry(p, x + dx, y + dy, 3.6);
    },
  ],
  corn: [
    (p, x, y) => fan(p, x, y, { count: 3, spread: 0.6, length: 13, width: 3.6 }),
    (p, x, y) => {
      p.stem([[x, y], [x, y - 18]], leaf);
      p.leaf(x, y - 4, x - 11, y - 12, 4, leaf).leaf(x, y - 7, x + 11, y - 15, 4, leaf).leaf(x, y - 11, x - 8, y - 20, 4, leaf).leaf(x, y - 14, x + 4, y - 24, 4, leaf);
    },
    (p, x, y) => {
      p.stem([[x, y], [x, y - 30]], leaf, 3);
      p.leaf(x, y - 4, x - 14, y - 13, 5, leaf).leaf(x, y - 8, x + 15, y - 17, 5, leaf);
      p.leaf(x, y - 18, x - 13, y - 29, 5, leaf);
      for (const dx of [-4, -1, 2, 5]) p.line(x, y - 30, x + dx, y - 38, yellow[2]).set(x + dx, y - 38, yellow[0]);
      p.leaf(x + 1, y - 10, x + 8, y - 26, 7, leafCool);
      p.disc(x + 6, y - 20, 3, 6, yellow[2]);
      p.eachIn(x + 6, y - 20, 3, 6, (nx, ny, px, py) => ((px + py) % 2 ? yellow[1] : nx < 0 ? yellow[0] : null));
      p.leaf(x + 2, y - 9, x + 11, y - 20, 4, leaf);
    },
  ],
  sunflower: [
    (p, x, y) => {
      p.stem([[x, y], [x, y - 11]], leaf);
      p.leaf(x, y - 4, x - 8, y - 9, 5, leaf).leaf(x, y - 6, x + 8, y - 11, 5, leaf);
    },
    (p, x, y) => {
      p.stem([[x, y], [x, y - 18]], leaf);
      p.leaf(x, y - 5, x - 10, y - 11, 6, leaf).leaf(x, y - 9, x + 10, y - 15, 6, leaf);
      p.blob(x, y - 20, 5, 4, leafWarm);
      p.set(x - 1, y - 23, yellow[2]).set(x + 1, y - 23, yellow[2]);
    },
    (p, x, y) => {
      p.stem([[x, y], [x, y - 24]], leaf, 3);
      p.leaf(x, y - 5, x - 13, y - 12, 7, leaf).leaf(x, y - 10, x + 13, y - 17, 7, leaf);
      produce.sunflower(p, x + 0.5, y - 28, 11);
    },
  ],
  pumpkin: [
    (p, x, y) => fan(p, x, y, { count: 3, spread: 1.2, length: 9, width: 7, ramp: leafCool }),
    (p, x, y) => {
      p.canopy(x, y - 7, 13, 7, leafCool, { lobes: 6, seed: 4, ticks: 6 });
      p.leaf(x, y - 10, x - 4, y - 17, 5, yellow).leaf(x, y - 10, x + 3, y - 18, 5, yellow);
    },
    (p, x, y) => {
      p.leaf(x - 8, y - 6, x - 17, y - 14, 8, leafCool).leaf(x + 8, y - 6, x + 17, y - 15, 8, leafCool);
      produce.pumpkin(p, x, y - 9, 11.5);
      p.leaf(x + 3, y - 19, x + 11, y - 21, 5, leafCool);
    },
  ],
  watermelon: [
    (p, x, y) => fan(p, x, y, { count: 3, spread: 1.3, length: 9, width: 6 }),
    (p, x, y) => {
      p.canopy(x, y - 6, 14, 6, leaf, { lobes: 7, seed: 9, ticks: 6 });
      produce.watermelon(p, x + 3, y - 4, 4.4);
    },
    (p, x, y) => {
      p.leaf(x + 6, y - 5, x + 17, y - 13, 8, leaf).leaf(x - 6, y - 5, x - 17, y - 12, 8, leaf);
      produce.watermelon(p, x, y - 9, 11.5);
      p.stem([[x + 2, y - 18], [x + 6, y - 21]], leaf, 1);
      p.leaf(x + 4, y - 19, x + 12, y - 20, 5, leaf);
    },
  ],
  blueberry: [
    (p, x, y) => fan(p, x, y, { count: 5, spread: 1, length: 10, width: 4, ramp: leafBlue }),
    (p, x, y) => {
      p.stem([[x, y], [x, y - 6]], bark);
      p.canopy(x, y - 11, 11, 8, leafBlue, { lobes: 6, seed: 6, ticks: 7 });
    },
    (p, x, y) => {
      p.stem([[x, y], [x, y - 7]], bark);
      p.canopy(x, y - 15, 15, 12, leafBlue, { lobes: 8, seed: 12, ticks: 8 });
      for (const [dx, dy] of [[-9, -17], [-6, -14], [1, -21], [4, -18], [8, -12], [-2, -9]]) p.blob(x + dx, y + dy, 2.5, 2.5, berryBlue);
    },
  ],
  pineapple: [
    (p, x, y) => fan(p, x, y, { count: 5, spread: 1.1, length: 11, width: 3, ramp: leafCool }),
    (p, x, y) => fan(p, x, y, { count: 9, spread: 1.35, length: 18, width: 4, ramp: leafCool }),
    (p, x, y) => {
      fan(p, x, y, { count: 9, spread: 1.4, length: 19, width: 4, ramp: leafCool });
      p.blob(x, y - 15, 7, 9, yellow, { gloss: false });
      p.eachIn(x, y - 15, 7, 9, (nx, ny, px, py) => ((px + py) % 4 === 0 || (px - py + 80) % 4 === 0 ? (nx + ny > 0.2 ? yellow[3] : ramps.orange[2]) : null));
      fan(p, x, y - 23, { count: 5, spread: 0.9, length: 11, width: 3, ramp: leafCool });
      p.leaf(x - 1, y, x - 10, y - 9, 4, leafCool).leaf(x + 1, y, x + 10, y - 9, 4, leafCool);
    },
  ],
  grape: [
    (p, x, y) => {
      p.stem([[x, y], [x - 1, y - 6], [x + 1, y - 12]], bark);
      p.leaf(x, y - 7, x + 7, y - 11, 6, leafWarm);
    },
    (p, x, y) => {
      p.line(x - 11, y, x - 11, y - 20, bark[2], 2).line(x + 11, y, x + 11, y - 20, bark[2], 2).line(x - 11, y - 18, x + 11, y - 18, bark[1]);
      p.stem([[x, y], [x - 2, y - 9], [x, y - 17]], bark);
      p.canopy(x, y - 17, 12, 6, leafWarm, { lobes: 6, seed: 7, ticks: 6 });
    },
    (p, x, y) => {
      p.line(x - 13, y, x - 13, y - 29, bark[2], 2).line(x + 13, y, x + 13, y - 29, bark[2], 2).line(x - 13, y - 26, x + 13, y - 26, bark[1]);
      p.stem([[x, y], [x - 2, y - 12], [x, y - 25]], bark, 3);
      p.canopy(x, y - 27, 16, 8, leafWarm, { lobes: 8, seed: 14, ticks: 9 });
      produce.grape(p, x - 8, y - 16, 5.2);
      produce.grape(p, x + 7, y - 14, 5.2);
    },
  ],
  starflower: [
    (p, x, y) => {
      p.stem([[x, y], [x + 1, y - 9]], leafBlue);
      p.leaf(x, y - 3, x - 7, y - 8, 4, leafBlue).leaf(x, y - 5, x + 7, y - 10, 4, leafBlue);
    },
    (p, x, y) => {
      p.stem([[x, y], [x - 1, y - 9], [x + 1, y - 17]], leafBlue);
      p.leaf(x, y - 5, x - 10, y - 10, 5, leafBlue).leaf(x, y - 9, x + 9, y - 15, 5, leafBlue);
      p.blob(x + 1, y - 20, 4, 5, purple);
    },
    (p, x, y) => {
      p.stem([[x, y], [x - 1, y - 12], [x + 1, y - 24]], leafBlue);
      p.leaf(x, y - 5, x - 12, y - 11, 6, leafBlue).leaf(x, y - 11, x + 11, y - 17, 6, leafBlue);
      produce.starflower(p, x + 1, y - 27, 11);
      p.set(x - 9, y - 35, star[1]).set(x + 12, y - 33, star[1]).set(x + 11, y - 20, star[0]);
    },
  ],
};

export const bedSize = (stage) => sizes[stage] || [20, 14];
