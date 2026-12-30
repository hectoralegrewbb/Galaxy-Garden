// Galaxia de cada partida: Brote es siempre el primero y el resto se arma con la semilla de la partida.
// Misma semilla, misma galaxia (asi una partida guardada vuelve igual); semilla nueva, planetas nuevos.
// Sin Phaser: se puede probar con node.
import { planets, planetOrder } from '../config/planets.js';
import { planetWeather, withExtras } from '../config/weather.js';
import { makeRng } from './planetLayout.js';

const randomCount = 4;

// Suelos secos posibles (claro, medio, oscuro). Cada planeta toma uno distinto.
const soilPalettes = [
  ['#f2d29a', '#d8aa6a', '#b0824a'],
  ['#dcb0c0', '#b88aa0', '#8a6478'],
  ['#c8b8e8', '#9e8cc8', '#74649e'],
  ['#e8c0a0', '#c89070', '#9a6850'],
  ['#b8d0d8', '#8aa8b4', '#62808c'],
  ['#e8dc9a', '#c4b46a', '#94864a'],
  ['#d8a890', '#b07a66', '#84564a'],
  ['#c0c8a8', '#98a07e', '#70785a'],
];

const syllables = ['ka', 'lo', 'mi', 'ze', 'ru', 'na', 'vi', 'to', 'sa', 'pe', 'qu', 'ri', 'lu', 'xa', 'mo', 'di', 'be', 'yo', 'ta', 'ne'];
const endings = ['ra', 'lia', 'nis', 'ta', 'mo', 'rex', 'via', 'dor', 'lux', 'na'];
const letters = 'ABDKMNRSTVXZ';

const fixedLegacy = ['duna', 'bruma'];

const legacyPlanets = {
  duna: { id: 'duna', name: 'Duna', radius: 152, bedSize: 4, dryness: 1.3, seed: 23, dryTop: soilPalettes[0] },
  bruma: { id: 'bruma', name: 'Bruma', radius: 196, bedSize: 5, dryness: 0.85, seed: 51, dryTop: soilPalettes[1] },
};
const legacyWeather = {
  duna: { clearTime: [60, 100], forecast: 15, odds: withExtras({ rain: 0.3, dust: 0.7 }, 0), duration: { rain: [18, 26], dust: [24, 34] } },
  bruma: { clearTime: [55, 95], forecast: 15, odds: withExtras({ rain: 0.75, dust: 0.25 }, 0.6), duration: { rain: [26, 36], dust: [18, 24] } },
};

// Lo que el resto del juego lee para dibujar la vista galaxia
export const galaxyMap = { spots: { landscape: {}, portrait: {} }, routes: [], seed: null };

export function newGalaxySeed() {
  return Math.floor(Math.random() * 2147483647);
}

function capitalize(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function makeName(rng, used) {
  for (let tries = 0; tries < 50; tries += 1) {
    const pick = (list) => list[Math.floor(rng() * list.length)];
    const roll = rng();
    let name;
    if (roll < 0.55) name = capitalize(pick(syllables) + pick(endings));
    else if (roll < 0.85) name = capitalize(pick(syllables) + pick(syllables) + pick(endings)) + '-' + (2 + Math.floor(rng() * 97));
    else name = pick(letters.split('')) + pick(letters.split('')) + (10 + Math.floor(rng() * 89));
    if (name.length <= 10 && !used.has(name.toLowerCase())) {
      used.add(name.toLowerCase());
      return name;
    }
  }
  return 'Planeta-' + used.size;
}

function between(rng, min, max) {
  return min + rng() * (max - min);
}

// Arma la lista de planetas al azar (sin tocar nada). Exportada para probarla.
export function generatePlanets(seed) {
  const rng = makeRng(seed);
  const used = new Set(['brote']);
  const palettes = [...soilPalettes].sort(() => rng() - 0.5);
  const list = [];
  for (let i = 0; i < randomCount; i += 1) {
    const rainy = rng();
    const id = 'p' + (i + 1);
    list.push({
      planet: {
        id,
        name: makeName(rng, used),
        radius: Math.round(126 + i * 18 + between(rng, -8, 14)),
        bedSize: rng() < 0.6 ? 4 : 5,
        dryness: Math.round(between(rng, 0.8, 1.4) * 100) / 100,
        seed: 1 + Math.floor(rng() * 9999),
        dryTop: palettes[i % palettes.length],
      },
      weather: {
        clearTime: [Math.round(between(rng, 50, 70)), Math.round(between(rng, 90, 125))],
        forecast: 15,
        odds: { rain: Math.round(between(rng, 0.2, 0.8) * 100) / 100, dust: 0 },
        duration: { rain: [18 + Math.round(rainy * 8), 28 + Math.round(rainy * 8)], dust: [18 + Math.round((1 - rainy) * 8), 26 + Math.round((1 - rainy) * 8)] },
      },
    });
    // el frio sale de la semilla del planeta: no mueve el azar de las galaxias que ya existen
    const { odds } = list[i].weather;
    odds.dust = Math.round((1 - odds.rain) * 100) / 100;
    list[i].weather.odds = withExtras(odds, (list[i].planet.seed % 97) / 97);
  }
  return list;
}

// Posiciones en pantalla (0..1): un camino que serpentea, con Brote siempre al principio
function makeSpots(ids, rng) {
  const landscape = {};
  const portrait = {};
  ids.forEach((id, i) => {
    const t = i / (ids.length - 1);
    const wobble = i % 2 === 0 ? 0.62 : 0.3;
    landscape[id] = [0.12 + t * 0.76, Math.min(0.78, Math.max(0.2, wobble + between(rng, -0.1, 0.1)))];
    portrait[id] = [Math.min(0.8, Math.max(0.2, (i % 2 === 0 ? 0.32 : 0.7) + between(rng, -0.08, 0.08))), 0.86 - t * 0.78];
  });
  return { landscape, portrait };
}

// Carga la galaxia de una partida en la config compartida. 'legacy' = partidas viejas con Duna y Bruma.
export function useGalaxy(seed) {
  for (const id of Object.keys(planets)) if (id !== 'brote') delete planets[id];
  for (const id of Object.keys(planetWeather)) if (id !== 'brote') delete planetWeather[id];
  planetOrder.length = 0;
  planetOrder.push('brote');
  if (seed === 'legacy') {
    for (const id of fixedLegacy) {
      planets[id] = legacyPlanets[id];
      planetWeather[id] = legacyWeather[id];
      planetOrder.push(id);
    }
  } else {
    for (const { planet, weather } of generatePlanets(seed)) {
      planets[planet.id] = planet;
      planetWeather[planet.id] = weather;
      planetOrder.push(planet.id);
    }
  }
  const rng = makeRng(seed === 'legacy' ? 99 : seed + 7);
  galaxyMap.spots = makeSpots(planetOrder, rng);
  galaxyMap.routes = planetOrder.slice(1).map((id, i) => [planetOrder[i], id]);
  galaxyMap.seed = seed;
}
