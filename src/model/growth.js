// Lo que apura o frena a cada planta: clima, arcoiris, plantas amigas y noche. Sin Phaser.
import { crops, areFriends, friendGrowth, golden } from '../config/crops.js';
import { skyGrowth } from './weather.js';
import { isNight } from './clock.js';

export function friendBeside(layout, plots, index) {
  const crop = plots[index].crop;
  if (!crop) return -1;
  return layout.plots[index].beside.find((other) => areFriends(crop, plots[other].crop)) ?? -1;
}

// Cuantos pares de amigas hay plantados ahora
export function friendPairs(layout, plots) {
  let pairs = 0;
  layout.plots.forEach((spot) => spot.beside.forEach((other) => {
    if (other > spot.index && areFriends(plots[spot.index].crop, plots[other].crop)) pairs += 1;
  }));
  return pairs;
}

export function growthBoost({ layout, plots, index, weather, clock }) {
  const crop = crops[plots[index].crop];
  if (!crop) return 1;
  const friend = friendBeside(layout, plots, index) >= 0 ? friendGrowth : 1;
  const night = crop.nightGrowth && isNight(clock) ? crop.nightGrowth : 1;
  return skyGrowth(weather) * friend * night;
}

// Chance de que una planta que acaba de madurar salga dorada
export function goldenChance({ layout, plots, index, weather }) {
  let chance = golden.base;
  if (!plots[index].spoiled) chance += golden.cared;
  if (friendBeside(layout, plots, index) >= 0) chance += golden.friend;
  if (weather && weather.rainbow > 0) chance += golden.rainbow;
  return chance;
}
