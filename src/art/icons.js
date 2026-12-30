// Iconos de la interfaz (unos 12x12) y botones grandes (unos 18x18), con el mismo kit que el mundo.
import { palette, ramps } from './palette.js';
import { PixelArt, slope, tone } from './pixelArt.js';
import { produce } from './flora/produce.js';
import { robotFrames } from './folk.js';

const { yellow, blue, red, leaf, metal, bark, cream, purple, pink, star, sand } = ramps;
const white = palette.w;
const mono = (rows) => () => PixelArt.fromRows(rows);
const make = (w, h, draw) => () => {
  const p = new PixelArt(w, h);
  draw(p);
  return p;
};
const drop = (p, x, y, r, ramp) => {
  p.blob(x, y + r * 0.25, r * 0.78, r * 0.75, ramp);
  for (let j = 0; j < r * 0.9; j += 1) p.rect(Math.round(x - 0.5 - (j / r) * r * 0.5), Math.round(y - r + j), Math.max(1, Math.round((j / r) * r)), 1, r > 7 ? slope(ramp, x - r * 0.4, y - r, x + r * 0.5, y, 0.8, 2.4) : j < 2 ? ramp[1] : ramp[2]);
  p.rect(x - r * 0.4, y, 1, Math.max(1, r * 0.4), ramp[0]);
};
const heart = (p, x, y, r, ramp) => {
  p.blob(x - r * 0.45, y - r * 0.2, r * 0.55, r * 0.55, ramp).blob(x + r * 0.45, y - r * 0.2, r * 0.55, r * 0.55, ramp);
  for (let j = 0; j <= r; j += 1) p.rect(Math.round(x - r + j * 0.98), Math.round(y + j), Math.max(1, Math.round((r - j) * 2)), 1, tone(ramp, 2 + (j / r) * 1.1, 1));
};
const starShape = (p, x, y, r, ramp) => {
  for (let i = 0; i < 5; i += 1) {
    const a = -Math.PI / 2 + (i / 5) * Math.PI * 2;
    p.leaf(x, y, x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.95, ramp);
  }
  p.blob(x, y, r * 0.5, r * 0.5, ramp);
};
const puff = (p, ramp) => p.blob(4, 5, 3.4, 3.2, ramp).blob(9, 5.5, 3, 2.8, ramp).blob(6.5, 3.8, 3.4, 3.4, ramp).rect(2, 6, 9, 2, ramp[2]);

const robotIcon = (kind) => () => {
  const art = robotFrames[kind + 'Bot0']();
  const p = new PixelArt(21, 17);
  return p.stamp(art, -4, -4);
};

export const iconArt = {
  coin: make(11, 11, (p) => p.disc(5.5, 5.5, 5.3, 5.3, yellow[3]).blob(5.2, 5.2, 4.6, 4.6, yellow).rect(5, 3, 1, 5, yellow[3])),
  basket: make(13, 12, (p) => {
    p.eachIn(6.5, 6, 6, 5.6, (nx, ny) => (ny < 0 && Math.hypot(nx, ny) > 0.72 ? bark[1] : null));
    p.round(0, 5, 13, 7, cream[3], 1).rect(1, 6, 11, 1, cream[1]).rect(1, 8, 11, 1, cream[2]);
    for (let i = 1; i < 12; i += 3) p.rect(i, 6, 1, 5, cream[2]);
  }),
  drop: make(9, 11, (p) => drop(p, 4.5, 5.6, 5, blue)),
  dropEmpty: make(9, 11, (p) => drop(p, 4.5, 5.6, 5, ['#6a5fa0', '#4a4090', '#3a3274', '#2f2860'])),
  leaf: make(12, 11, (p) => p.leaf(1, 10, 11, 1, 7, leaf).line(1, 10, 8, 4, leaf[0])),
  heart: make(12, 11, (p) => heart(p, 6, 4, 5.4, pink)),
  heartEmpty: make(12, 11, (p) => heart(p, 6, 4, 5.4, ['#6a5fa0', '#4a4090', '#4a4090', '#3a3274'])),
  star: make(13, 13, (p) => starShape(p, 6.5, 6.8, 6.3, star)),
  starEmpty: make(13, 13, (p) => starShape(p, 6.5, 6.8, 6.3, ['#6a5fa0', '#4a4090', '#4a4090', '#3a3274'])),
  stardust: make(12, 12, (p) => {
    p.leaf(6, 0, 6, 11, 4, star).leaf(0, 6, 11, 6, 4, star).blob(6, 6, 2.4, 2.4, star);
    p.set(1, 1, star[1]).set(10, 10, star[1]).set(10, 1, purple[0]);
  }),
  // clima
  sun: make(13, 13, (p) => {
    for (let i = 0; i < 8; i += 1) p.line(6.5, 6.5, 6 + Math.cos((i / 8) * 6.283) * 6, 6 + Math.sin((i / 8) * 6.283) * 6, yellow[2]);
    p.blob(6.5, 6.5, 3.9, 3.9, yellow);
  }),
  moon: make(12, 12, (p) => produce.moon(p, 6, 6, 5.8)),
  rain: make(13, 13, (p) => puff(p, metal).line(3, 9, 2, 12, blue[1]).line(7, 9, 6, 12, blue[1]).line(11, 9, 10, 12, blue[1])),
  dust: make(13, 13, (p) => p.line(1, 3, 9, 3, sand[1], 2).line(3, 6, 12, 6, sand[2], 2).line(0, 9, 7, 9, sand[1], 2).set(11, 3, sand[0]).set(9, 10, sand[2]).set(11, 11, sand[1])),
  wind: make(14, 12, (p) => p.line(0, 4, 8, 4, white).set(9, 3, white).set(9, 2, white).set(8, 1, white).set(7, 1, white).line(1, 7, 11, 7, white).set(12, 8, white).set(12, 9, white).set(11, 10, white).set(10, 10, white).leaf(2, 11, 7, 9, 3, leaf)),
  snow: make(13, 13, (p) => {
    for (let i = 0; i < 3; i += 1) {
      const a = (i / 3) * Math.PI + Math.PI / 2;
      p.line(6 - Math.cos(a) * 6, 6 - Math.sin(a) * 6, 6 + Math.cos(a) * 6, 6 + Math.sin(a) * 6, blue[0], i ? 1 : 1);
    }
    p.disc(6.5, 6.5, 2, 2, '#ffffff').set(6, 2, blue[1]).set(5, 1, blue[0]).set(7, 1, blue[0]).set(5, 11, blue[0]).set(7, 11, blue[0]);
  }),
  stars: make(13, 13, (p) => {
    p.line(1, 1, 6, 6, purple[1], 2).line(0, 4, 4, 8, purple[2]).line(5, 0, 8, 3, purple[2]);
    starShape(p, 8.5, 8.5, 4.4, star);
  }),
  rainbow: make(15, 9, (p) => [red[2], yellow[1], leaf[1], blue[2]].forEach((c, i) => p.eachIn(7.5, 9, 7.4 - i * 1.3, 8.6 - i * 1.4, (nx, ny) => (ny < 0 && Math.hypot(nx, ny) > 0.82 ? c : null)))),
  // botones y estados
  book: make(14, 13, (p) => p.round(0, 1, 14, 11, purple[3], 1).round(1, 0, 6, 11, cream[1], 1).round(7, 0, 6, 11, cream[0], 1).rect(6, 1, 2, 11, cream[3]).rect(2, 3, 3, 1, cream[3]).rect(2, 5, 3, 1, cream[3]).rect(9, 3, 3, 1, cream[3]).rect(9, 5, 3, 1, cream[3]).rect(9, 0, 2, 0, red[2])),
  letter: make(14, 10, (p) => p.round(0, 0, 14, 10, cream[1], 1).line(1, 1, 7, 6, cream[3]).line(12, 1, 7, 6, cream[3]).rect(1, 9, 12, 1, cream[2]).disc(7, 6, 1.8, 1.8, red[2])),
  trophy: make(13, 13, (p) => {
    p.eachIn(6.5, 4, 6.2, 3.6, (nx, ny) => (Math.hypot(nx, ny) > 0.7 ? yellow[2] : null));
    p.round(3, 0, 7, 8, slope(yellow, 3, 0, 10, 7, 0.6, 2.6), 1).rect(4, 1, 1, 5, yellow[0]).rect(6, 8, 1, 2, yellow[3]).rect(3, 10, 7, 2, bark[2]).rect(3, 10, 7, 1, bark[1]);
  }),
  order: make(13, 13, (p) => p.round(1, 1, 11, 12, bark[1], 1).round(2, 3, 9, 9, cream[0]).rect(4, 0, 5, 3, metal[2]).rect(4, 5, 5, 1, cream[3]).rect(4, 7, 5, 1, cream[3]).rect(4, 9, 3, 1, cream[3])),
  check: mono(['.......gg', '......ggg', 'gg...ggg.', 'ggg.ggg..', '.ggggg...', '..ggg....', '...g.....']),
  close: mono(['ww...ww', 'www.www', '.wwwww.', '..www..', '.wwwww.', 'www.www', 'ww...ww']),
  plus: mono(['..ww..', '..ww..', 'wwwwww', 'wwwwww', '..ww..', '..ww..']),
  minus: mono(['wwwwww', 'wwwwww']),
  swap: mono(['..w......', '.ww......', 'wwwwwww..', '.ww......', '..w...w..', '......ww.', '..wwwwwww', '......ww.', '......w..']),
  lock: make(10, 12, (p) => p.eachIn(5, 5, 3.8, 4.6, (nx, ny) => (ny < 0.1 && Math.hypot(nx, ny) > 0.55 ? metal[2] : null)).round(0, 5, 10, 7, metal[1], 1).rect(1, 10, 8, 1, metal[2]).rect(4, 7, 2, 3, palette.k)),
  soundMusic: make(11, 12, (p) => p.rect(4, 1, 6, 2, yellow[1]).rect(4, 1, 1, 8, yellow[1]).rect(9, 1, 1, 7, yellow[1]).disc(3, 9.5, 2.4, 1.9, yellow[2]).disc(8, 8.5, 2.4, 1.9, yellow[2])),
  soundOn: make(12, 11, (p) => p.rect(0, 4, 3, 4, white).line(3, 4, 6, 1, white).line(3, 7, 6, 10, white).rect(3, 4, 4, 4, white).rect(5, 2, 2, 8, white).rect(8, 4, 1, 4, yellow[1]).rect(10, 2, 1, 8, yellow[1])),
  soundOff: make(12, 11, (p) => p.rect(0, 4, 3, 4, metal[3]).line(3, 4, 6, 1, metal[3]).line(3, 7, 6, 10, metal[3]).rect(3, 4, 4, 4, metal[3]).rect(5, 2, 2, 8, metal[3]).line(8, 4, 11, 7, red[1]).line(11, 4, 8, 7, red[1])),
  arrowLeft: mono(['...ww', '..www', '.www.', 'www..', '.www.', '..www', '...ww']),
  arrowRight: mono(['ww...', 'www..', '.www.', '..www', '.www.', 'www..', 'ww...']),
  arrowUp: mono(['...w...', '..www..', '.wwwww.', 'www.www', 'ww...ww']),
  arrowDown: mono(['ww...ww', 'www.www', '.wwwww.', '..www..', '...w...']),
  // nave y equipo
  wateringCan: make(15, 12, (p) => p.round(2, 4, 8, 8, slope(blue, 2, 4, 9, 11, 0.7, 2.7), 1).line(10, 9, 13, 4, blue[2], 2).rect(12, 2, 3, 3, metal[1]).eachIn(5, 5, 4.6, 4.6, (nx, ny) => (ny < -0.1 && Math.hypot(nx, ny) > 0.74 ? blue[3] : null))),
  fuel: make(11, 13, (p) => p.round(0, 2, 11, 11, slope(red, 0, 2, 10, 12, 0.7, 3), 1).rect(2, 0, 4, 2, metal[2]).leaf(5, 11, 6, 5, 4, yellow)),
  ship: make(16, 14, (p) => p.blob(8, 5, 5, 5, metal).blob(8, 4.5, 2.8, 2.6, blue).round(0, 6, 16, 3, red[2], 1).rect(1, 6, 6, 1, red[1]).rect(3, 9, 10, 4, metal[1]).rect(7, 10, 3, 3, bark[1])),
  hand: make(12, 13, (p) => p.round(2, 5, 9, 8, cream[1], 1).rect(2, 1, 2, 6, cream[1]).rect(5, 0, 2, 7, cream[1]).rect(8, 1, 2, 6, cream[1]).rect(0, 6, 2, 4, cream[1]).rect(3, 11, 7, 1, cream[2])),
  seedBag: make(12, 13, (p) => p.round(1, 3, 10, 10, slope(cream, 1, 3, 11, 12, 0.7, 2.8), 1).rect(3, 1, 6, 2, bark[1]).rect(3, 0, 1, 1, bark[1]).rect(8, 0, 1, 1, bark[1]).leaf(6, 11, 3, 6, 3, leaf).leaf(6, 11, 9, 6, 3, leaf)),
  tree: make(13, 14, (p) => p.rect(6, 8, 2, 6, bark[2]).canopy(6.5, 5, 6, 5, leaf, { lobes: 6, seed: 3, ticks: 3 })),
  treeHole: make(14, 12, (p) => p.eachIn(7, 9, 6.6, 2.8, () => bark[3]).rect(6, 3, 2, 6, bark[1]).leaf(7, 5, 2, 1, 4, leaf).leaf(7, 5, 12, 1, 4, leaf)),
  robot: robotIcon('water'),
  robotPlant: robotIcon('plant'),
  robotCare: robotIcon('care'),
  robotHarvest: robotIcon('harvest'),
  sprout: make(11, 9, (p) => p.rect(5, 4, 2, 5, leaf[2]).leaf(6, 5, 1, 0, 4, leaf).leaf(6, 5, 11, 1, 4, leaf)),
  golden: make(12, 12, (p) => p.leaf(6, 0, 6, 11, 3, yellow).leaf(0, 6, 11, 6, 3, yellow).leaf(3, 3, 9, 9, 2, yellow).leaf(9, 3, 3, 9, 2, yellow)),
  friends: make(14, 11, (p) => {
    heart(p, 4.5, 4, 4, leaf);
    heart(p, 9.5, 6, 3.6, pink);
  }),
};

// Frutos y verduras: el icono sale de la misma funcion que la planta
for (const id of Object.keys(produce)) iconArt[id] = make(14, 14, (p) => produce[id](p, 7, 7.4, 5.8));

export const bigArt = {
  bigCan: make(21, 17, (p) => p.round(3, 6, 11, 11, slope(blue, 3, 6, 13, 16, 0.6, 3), 2).line(14, 13, 18, 6, blue[2], 3).round(16, 2, 5, 4, metal[1]).eachIn(7, 7, 6.6, 6.4, (nx, ny) => (ny < -0.05 && Math.hypot(nx, ny) > 0.74 ? blue[3] : null))),
  bigSeed: make(17, 19, (p) => p.round(1, 4, 15, 15, slope(cream, 1, 4, 16, 18, 0.6, 2.9), 2).rect(4, 2, 9, 2, bark[1]).rect(4, 0, 2, 2, bark[1]).rect(11, 0, 2, 2, bark[1]).leaf(8.5, 16, 4, 9, 5, leaf).leaf(8.5, 16, 13, 8, 5, leaf)),
  bigTreeSeed: make(20, 20, (p) => p.rect(9, 9, 3, 7, bark[1]).canopy(10, 6, 7.5, 6, leaf, { lobes: 6, seed: 5, ticks: 4 }).eachIn(10, 16.5, 9, 3.4, (nx, ny) => (ny > -0.2 ? bark[2] : bark[3]))),
  bigShip: make(23, 19, (p) => p.blob(11.5, 7, 7, 7, metal).blob(11.5, 6.5, 4, 3.8, blue).round(0, 9, 23, 4, red[2], 1).rect(1, 9, 8, 1, red[1]).rect(4, 13, 15, 6, metal[1]).rect(10, 14, 4, 5, bark[1]).rect(6, 14, 2, 2, blue[1])),
  bigDropEmpty: make(15, 19, (p) => drop(p, 7.5, 9.6, 8.6, metal)),
  bigHand: make(18, 19, (p) => p.round(3, 8, 13, 11, slope(cream, 3, 6, 16, 19, 0.8, 2.3), 2).rect(3, 2, 3, 9, cream[1]).rect(7, 0, 3, 10, cream[1]).rect(11, 1, 3, 9, cream[1]).rect(15, 4, 2, 7, cream[1]).rect(0, 9, 3, 5, cream[1]).rect(5, 17, 9, 1, cream[2])),
  bigMail: make(20, 15, (p) => p.round(0, 0, 20, 15, slope(cream, 0, 0, 20, 15, 0.6, 2.2), 1).line(1, 1, 10, 9, cream[3], 2).line(18, 1, 10, 9, cream[3], 2).rect(1, 13, 18, 1, cream[2]).disc(10, 9, 2.6, 2.6, red[2]).set(9, 8, red[1])),
  bigLeft: mono(['.....ww', '....www', '...wwww', '..wwwww', '.wwwwww', 'wwwwwww', '.wwwwww', '..wwwww', '...wwww', '....www', '.....ww']),
  bigRight: mono(['ww.....', 'www....', 'wwww...', 'wwwww..', 'wwwwww.', 'wwwwwww', 'wwwwww.', 'wwwww..', 'wwww...', 'www....', 'ww.....']),
  bigUp: mono(['.....w.....', '....www....', '...wwwww...', '..wwwwwww..', '.wwwwwwwww.', 'wwwwwwwwwww', '...wwwww...', '...wwwww...', '...wwwww...']),
};
for (const id of Object.keys(produce)) bigArt['big_' + id] = make(20, 20, (p) => produce[id](p, 10, 10.4, 8.4));

