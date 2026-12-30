// Version chiquita de cada planta para la vista de planeta completo. Salen del color del fruto.
import { crops } from '../config/crops.js';
import { palette, ramps } from './palette.js';
import { PixelArt } from './pixelArt.js';

const fruitColor = {
  radish: ramps.pink, lettuce: ramps.leaf, carrot: ramps.orange, tomato: ramps.red, strawberry: ramps.red, corn: ramps.yellow, blueberry: ramps.blue,
  sunflower: ramps.yellow, watermelon: ramps.leafCool, pumpkin: ramps.orange, grape: ramps.purple, pineapple: ramps.yellow, starflower: ramps.purple,
  apple: ramps.red, lemon: ramps.yellow, orange: ramps.orange, cherry: ramps.pink, peach: ramps.orange, banana: ramps.yellow, avocado: ramps.leafWarm, coconut: ramps.bark, moon: ramps.star,
};
const leafOf = (id) => (id === 'moon' ? ramps.leafBlue : ['orange', 'avocado', 'coconut'].includes(id) ? ramps.leafCool : ramps.leaf);

const sprout = () => new PixelArt(5, 4).rect(2, 2, 1, 2, ramps.leaf[2]).set(1, 1, ramps.leaf[1]).set(0, 0, ramps.leaf[1]).set(3, 1, ramps.leaf[2]).set(4, 0, ramps.leaf[1]);
const grow = (id) => () => new PixelArt(7, 6).blob(3.5, 3, 3.4, 2.8, leafOf(id)).rect(3, 5, 1, 1, ramps.leaf[3]);
const ripe = (id) => () => new PixelArt(7, 8).blob(3.5, 5.4, 3.2, 2.4, leafOf(id)).blob(3.5, 2.6, 2.4, 2.4, fruitColor[id]);
function tree(id, stage) {
  return () => {
    const small = stage < 2;
    const p = new PixelArt(small ? 7 : 11, small ? 9 : 14);
    const cx = p.width / 2;
    p.rect(Math.floor(cx), p.height - 5, small ? 1 : 2, 5, ramps.bark[2]);
    p.blob(cx, small ? 3 : 5, small ? 3.2 : 5.2, small ? 3 : 4.8, leafOf(id));
    if (stage === 3) for (const [x, y] of [[2, 4], [5, 2], [8, 5], [5, 7]]) p.rect(x, y, 2, 1, fruitColor[id][1]).set(x, y + 1, fruitColor[id][2]);
    return p;
  };
}

export const minis = {
  miniSprout: sprout,
  miniWilt: () => new PixelArt(6, 4).line(0, 1, 3, 3, '#b9854f').line(5, 1, 3, 3, '#8a5a3a'),
  miniTreeSpot: () => new PixelArt(7, 2).rect(0, 1, 7, 1, ramps.stone[1]).rect(2, 0, 3, 1, ramps.bark[2]),
  miniFarmer: () => new PixelArt(9, 13).rect(2, 11, 2, 2, ramps.bark[2]).rect(5, 11, 2, 2, ramps.bark[2]).rect(2, 7, 5, 4, ramps.orange[2]).blob(4.5, 4, 4.2, 4, ramps.metal, { gloss: false }).round(3, 3, 5, 3, '#3a4a9a').set(4, 3, '#bfe9ff'),
  miniShip: () => new PixelArt(17, 14).blob(8.5, 5, 4.6, 4.6, ramps.metal).disc(8.5, 4.5, 2.4, 2.4, ramps.blue[2]).rect(0, 7, 17, 2, ramps.red[2]).rect(2, 9, 13, 4, ramps.metal[1]).rect(7, 10, 3, 3, ramps.bark[1]).rect(1, 13, 3, 1, ramps.metal[3]).rect(13, 13, 3, 1, ramps.metal[3]),
  miniTank: () => new PixelArt(6, 7).blob(3, 2.8, 2.8, 2.8, ramps.blue).rect(1, 5, 1, 2, ramps.metal[3]).rect(4, 5, 1, 2, ramps.metal[3]),
  miniMail: () => new PixelArt(5, 8).rect(2, 3, 1, 5, ramps.bark[2]).rect(0, 0, 5, 4, ramps.purple[2]).rect(0, 0, 3, 1, ramps.purple[1]),
  miniButterfly: () => new PixelArt(3, 2).set(0, 0, ramps.pink[1]).set(2, 0, ramps.pink[1]).set(1, 1, palette.k),
};
for (const [kind, ramp] of Object.entries({ water: ramps.blue, plant: ramps.yellow, care: ramps.leaf, harvest: ramps.orange })) {
  minis['miniBot_' + kind] = () => new PixelArt(7, 5).blob(3.5, 2.5, 3.2, 2.4, ramps.metal).rect(2, 2, 3, 1, ramp[2]).rect(1, 4, 5, 1, ramp[2]);
}
for (const kind of ['rain', 'dust', 'wind', 'snow', 'stars']) {
  const ramp = { rain: ramps.metal, dust: ramps.sand, wind: ['#ffffff', '#eafaf6', '#bfe4e0', '#8dbfc6'], snow: ['#ffffff', '#f0f6ff', '#c9d9f2', '#9bb0d8'], stars: ramps.purple }[kind];
  minis['miniCloud_' + kind] = () => new PixelArt(20, 9).blob(5, 6, 4.5, 3, ramp).blob(14, 6, 5, 3, ramp).blob(9.5, 4, 5, 4, ramp);
}
export const miniKey = (id, stage) => (stage === 0 ? 'miniSprout' : `mini_${id}${crops[id].slot === 'tree' ? stage : stage === 3 ? 3 : 1}`);
for (const crop of Object.values(crops)) {
  if (crop.slot === 'tree') for (const stage of [1, 2, 3]) minis[`mini_${crop.id}${stage}`] = tree(crop.id, stage);
  else {
    minis[`mini_${crop.id}1`] = grow(crop.id);
    minis[`mini_${crop.id}3`] = ripe(crop.id);
  }
}
