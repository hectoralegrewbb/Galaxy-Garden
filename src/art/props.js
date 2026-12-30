// Cosas del planeta: nave, tanque, caja, buzon, tierra, piedras, pasto, flores y nubes.
import { ramps } from './palette.js';
import { PixelArt, noise, slope, tone } from './pixelArt.js';
import { produce } from './flora/produce.js';

const { metal, red, blue, bark, cream, yellow, stone, leaf, dirt, wetDirt, pink, purple } = ramps;

function ship() {
  const p = new PixelArt(84, 66);
  const x = 42;
  // patas
  for (const side of [-1, 1]) p.line(x + side * 22, 54, x + side * 31, 63, metal[3], 4).round(x + side * 32 - 7, 62, 14, 4, metal[2], 1);
  // casa: cuerpo claro con puerta y ventana
  p.round(x - 30, 34, 60, 24, slope(metal, x - 30, 34, x + 30, 60, 0, 2.5), 3).rect(x - 30, 38, 60, 3, slope(metal, x - 30, 34, x + 30, 60, 1.2, 3)).rect(x - 30, 55, 60, 3, metal[2]);
  p.rect(x - 28, 57, 56, 2, metal[3]);
  // techo rojo
  p.eachIn(x, 36, 37, 9, (nx, ny) => (ny > 0 ? null : tone(red, 1.6 + nx * 1.1 + ny * 0.7))).rect(x - 36, 35, 73, 3, slope(red, x - 36, 34, x + 37, 38, 0.9, 2.8)).rect(x - 35, 38, 71, 1, red[3]);
  // cupula
  p.blob(x, 20, 21, 18, metal, { gloss: false }).rect(x - 21, 28, 42, 2, metal[2]);
  p.eachIn(x, 36, 37, 9, (nx, ny) => (ny > 0 || ny < -0.92 ? null : tone(red, 1.6 + nx * 1.1 + ny * 0.7)));
  p.blob(x, 18, 11, 9.5, blue).line(x - 6, 16, x - 3, 11, '#ffffff', 2);
  p.eachIn(x, 18, 12.4, 10.9, (nx, ny) => (Math.hypot(nx, ny) > 0.88 ? metal[2] : null));
  // antena con farol
  p.line(x, 2, x, 0, metal[3], 2).disc(x + 0.5, 2, 2.4, 2, yellow[1]);
  // puerta
  p.round(x - 7, 41, 15, 17, bark[2], 2).round(x - 5, 43, 11, 14, slope(bark, x - 5, 43, x + 7, 58, 0.6, 2), 2).disc(x + 3, 51, 1.4, 1.4, yellow[1]).disc(x + 0.5, 47, 3, 2.6, blue[1]);
  // ventanas
  for (const wx of [x - 21, x + 17]) p.round(wx - 5, 42, 11, 9, metal[3], 1).round(wx - 4, 43, 9, 7, slope(blue, wx - 4, 43, wx + 4, 50, 0, 1.8), 1).rect(wx - 6, 51, 13, 2, bark[1]);
  for (const wx of [x - 21, x + 17]) for (const [dx, c] of [[-4, pink], [0, yellow], [4, purple]]) p.disc(wx + dx + 0.5, 50, 1.6, 1.6, c[1]);
  return p;
}

function waterTank() {
  const p = new PixelArt(28, 34);
  for (const x of [6, 20]) p.line(x, 24, x - (x < 14 ? 2 : -2), 33, metal[3], 3);
  p.blob(14, 14, 12.5, 12.5, metal).disc(14, 14.5, 9.6, 9.6, blue[3]);
  p.eachIn(14, 14.5, 9.6, 9.6, (nx, ny) => (ny < -0.35 ? tone(blue, 3.2 + ny * 0.5) : ny < -0.22 ? blue[0] : tone(blue, 1.2 + nx * 0.7 + ny * 1.2)));
  p.line(8, 10, 10, 7, '#ffffff', 2);
  p.round(10, 0, 8, 3, metal[2]).rect(12, 25, 4, 5, metal[2]).rect(11, 29, 6, 2, metal[1]);
  return p;
}

function sellCrate() {
  const p = new PixelArt(34, 30);
  produce.pumpkin(p, 9, 8, 6);
  produce.lettuce(p, 18, 8, 6);
  produce.tomato(p, 26, 9, 5);
  p.round(1, 12, 32, 17, bark[2], 1);
  for (const y of [13, 18, 23]) p.rect(2, y, 30, 4, slope(cream, 2, y - 4, 32, y + 8, 1, 2.8)).rect(2, y, 30, 1, cream[1]).rect(2, y + 4, 30, 1, bark[2]);
  p.rect(3, 12, 3, 17, cream[3]).rect(28, 12, 3, 17, cream[3]);
  p.disc(17, 20, 5, 5, yellow[3]).blob(17, 20, 4.2, 4.2, yellow).rect(16, 17, 2, 6, yellow[3]);
  return p;
}

// Buzon de los vecinos: flag = hay algo para leer o entregar
function mailbox(flag) {
  const p = new PixelArt(26, 34);
  p.rect(11, 16, 4, 18, bark[2]).rect(11, 16, 1, 18, bark[1]);
  p.round(3, 5, 19, 13, slope(purple, 3, 4, 20, 18, 0.5, 3), 2);
  p.disc(7.5, 11, 4.2, 5, purple[3]).disc(7.5, 11, 3, 3.8, '#2a2457');
  if (flag) p.rect(20, 0, 2, 9, metal[2]).rect(15, 0, 6, 5, red[1]).rect(15, 3, 6, 2, red[2]).round(4, 9, 8, 5, cream[0]).line(4, 9, 7, 12, cream[3]).line(11, 9, 8, 12, cream[3]);
  else p.rect(19, 9, 6, 2, metal[2]).rect(22, 6, 3, 4, red[3]);
  return p;
}

function soil(wet) {
  const ramp = wet ? wetDirt : dirt;
  const p = new PixelArt(32, 9);
  const rnd = noise(wet ? 5 : 9);
  p.round(0, 2, 32, 7, ramp[2], 2);
  for (let i = 0; i < 4; i += 1) p.blob(4 + i * 8, 4.5, 4.6, 4, ramp, { gloss: false });
  p.rect(1, 7, 30, 2, ramp[3]);
  for (let i = 0; i < 7; i += 1) p.set(2 + rnd() * 28, 3 + rnd() * 4, wet ? blue[1] : ramp[0]);
  return p;
}

function treeSpot(wet) {
  const ramp = wet ? wetDirt : dirt;
  const p = new PixelArt(28, 24);
  p.eachIn(14, 19, 12, 4.4, (nx, ny) => (ny < -0.1 ? ramp[3] : ramp[2]));
  for (let i = 0; i < 9; i += 1) {
    const a = Math.PI * (i / 8);
    p.blob(14 - Math.cos(a) * 12, 19 + Math.sin(a) * 3.2, 2.4, 2.1, stone);
  }
  p.rect(13, 8, 2, 11, bark[1]).leaf(14, 10, 7, 5, 5, leaf).leaf(14, 9, 21, 3, 5, leaf);
  return p;
}

function rock(w, h, seed) {
  const p = new PixelArt(w, h);
  const rnd = noise(seed);
  p.blob(w * 0.62, h * 0.62, w * 0.36, h * 0.42, stone, { gloss: false, bias: -0.12 });
  p.blob(w * 0.36, h * 0.52, w * 0.35, h * 0.5, stone);
  for (let i = 0; i < 3; i += 1) p.set(w * (0.3 + rnd() * 0.4), h * (0.4 + rnd() * 0.4), stone[3]);
  return p.rect(1, h - 1, w - 2, 1, stone[3]);
}

function tuft(seed) {
  const p = new PixelArt(16, 10);
  const rnd = noise(seed);
  for (let i = 0; i < 6; i += 1) p.leaf(4 + i * 1.7, 9, 1 + i * 2.8 + rnd() * 2, 1 + rnd() * 3 + Math.abs(i - 2.5), 2.4, leaf);
  return p;
}

function flower(ramp, seed) {
  const p = new PixelArt(14, 18);
  p.stem([[7, 17], [6 + (seed % 2), 9]], leaf, 1).leaf(7, 14, 2, 10, 3.4, leaf).leaf(7, 13, 12, 9, 3.4, leaf);
  for (let i = 0; i < 5; i += 1) {
    const a = -Math.PI / 2 + (i / 5) * Math.PI * 2;
    p.blob(7 + Math.cos(a) * 3.2, 5.5 + Math.sin(a) * 3.2, 2.3, 2.3, ramp);
  }
  return p.disc(7, 5.5, 1.7, 1.7, yellow[1]);
}

function crack() {
  const p = new PixelArt(16, 5);
  return p.line(1, 1, 5, 3, dirt[3]).line(5, 3, 9, 1, dirt[3]).line(9, 1, 14, 4, dirt[3]).line(5, 3, 6, 4, dirt[3]);
}

function mushroom() {
  const p = new PixelArt(14, 14);
  p.round(5, 7, 4, 7, cream[1]).rect(8, 8, 1, 6, cream[3]).eachIn(7, 7.5, 6.5, 6, (nx, ny) => (ny > 0 ? null : nx < -0.2 ? red[1] : red[2]));
  return p.rect(3, 4, 2, 2, cream[0]).rect(8, 3, 2, 2, cream[0]).rect(6, 6, 1, 1, cream[0]);
}

function cloud(ramp, seed) {
  const p = new PixelArt(58, 24);
  const rnd = noise(seed);
  p.rect(8, 16, 42, 6, ramp[2]);
  for (const [x, y, r] of [[13, 15, 8], [44, 16, 7], [22, 10, 9], [36, 11, 9], [29, 9, 9], [52, 18, 5], [6, 18, 5]]) p.blob(x, y + rnd() * 1.5, r * 1.1, r, ramp);
  return p.rect(4, 22, 50, 1, ramp[3]);
}

const cloudRamps = {
  rain: ['#ffffff', '#dfe6f6', '#a9b6d8', '#7484b4'],
  dust: ['#ffe9c2', '#ecc78e', '#cf9e62', '#a5744a'],
  wind: ['#ffffff', '#eafaf6', '#bfe4e0', '#8dbfc6'],
  snow: ['#ffffff', '#f0f6ff', '#c9d9f2', '#9bb0d8'],
  stars: ['#e8dcff', '#b49be0', '#7f66b8', '#54438a'],
};

const sign = () => new PixelArt(26, 26).rect(11, 12, 4, 14, bark[2]).rect(11, 12, 1, 14, bark[1]).round(1, 1, 24, 13, cream[2], 1).rect(2, 2, 22, 2, cream[1]).rect(2, 12, 22, 1, cream[3]).leaf(8, 10, 13, 4, 5, leaf).leaf(13, 10, 18, 5, 5, leaf);

export const propArt = {
  ship,
  waterTank,
  sellCrate,
  mailbox: () => mailbox(false),
  mailboxFlag: () => mailbox(true),
  soilDry: () => soil(false),
  soilWet: () => soil(true),
  treeSpotDry: () => treeSpot(false),
  treeSpotWet: () => treeSpot(true),
  rockA: () => rock(20, 12, 3),
  rockB: () => rock(13, 9, 8),
  tuft: () => tuft(2),
  flowerDeco: () => flower(pink, 1),
  flowerDecoB: () => flower(purple, 2),
  flowerDecoC: () => flower(cream, 3),
  mushroom,
  crackDeco: crack,
  signPost: sign,
};
// Las grietas y el pasto van sin contorno: son parte del suelo
export const flatProps = new Set(['crackDeco', 'tuft']);

export const cloudArt = Object.fromEntries(Object.entries(cloudRamps).map(([id, ramp], i) => ['cloud_' + id, () => cloud(ramp, i + 2)]));
export const cloudKinds = Object.keys(cloudRamps);

