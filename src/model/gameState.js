// Estado de la partida: plata, inventario, planetas. Guardado en localStorage. Sin Phaser.
import { planets } from '../config/planets.js';
import { crops, cropOrder, seedOrder } from '../config/crops.js';
import { robotOrder } from '../config/robots.js';
import { shopItems, startState } from '../config/shop.js';
import { saveKey, offlineCapSeconds } from '../config/constants.js';
import { buildLayout } from './planetLayout.js';
import { emptyPlot, updatePlot } from './plotModel.js';
import { createWeather, updateWeather, weatherEffects } from './weather.js';

const layoutCache = {};

export function getLayout(planetId) {
  if (!layoutCache[planetId]) layoutCache[planetId] = buildLayout(planets[planetId]);
  return layoutCache[planetId];
}

export function createState() {
  const state = {
    version: 1,
    money: startState.money,
    canCapacity: startState.canCapacity,
    water: startState.canCapacity,
    seeds: { ...startState.seeds },
    basket: {},
    fuel: 0,
    selectedCrop: 'radish',
    currentPlanet: 'brote',
    visited: ['brote'],
    planets: {},
    tutorialStep: 0,
    introSeen: false,
    stats: { harvested: 0, earned: 0 },
    savedAt: Date.now(),
  };
  ensurePlanet(state, 'brote');
  state.planets.brote.weather = createWeather('brote', 50, 'rain'); // la primera lluvia llega pronto para mostrar el clima
  return state;
}

export function ensurePlanet(state, planetId) {
  const layout = getLayout(planetId);
  if (!state.planets[planetId]) {
    state.planets[planetId] = { plots: layout.plots.map(() => emptyPlot()), robots: {}, farmerAngle: 0 };
  }
  const planet = state.planets[planetId];
  // Partidas viejas: suman los hoyos de arbol y pasan los robots regadores al formato nuevo
  while (planet.plots.length < layout.plots.length) planet.plots.push(emptyPlot());
  if (!planet.robots) planet.robots = {};
  if (planet.bots) {
    planet.robots.water = (planet.robots.water || 0) + planet.bots;
    delete planet.bots;
  }
  for (const id of robotOrder) planet.robots[id] = planet.robots[id] || 0;
  planet.bedCount = layout.bedPlotCount;
  if (!state.planets[planetId].weather) state.planets[planetId].weather = createWeather(planetId);
  return state.planets[planetId];
}

export function currentPlanetState(state) {
  return ensurePlanet(state, state.currentPlanet);
}

export function planetLife(planetState) {
  // Se mide contra los canteros: los arboles suman vida extra
  const beds = planetState.bedCount || planetState.plots.length;
  if (!beds) return 0;
  const total = planetState.plots.reduce((sum, p) => sum + p.life, 0);
  return Math.min(1, total / beds);
}

// Lo desbloqueado no se pierde al viajar: cuenta el planeta mas vivo que tengas
export function bestLife(state) {
  return Math.max(0, ...Object.values(state.planets).map(planetLife));
}

export function isCropUnlocked(state, cropId) {
  return bestLife(state) >= crops[cropId].unlockLife;
}

export function isItemUnlocked(state, itemId) {
  return bestLife(state) >= shopItems[itemId].unlockLife;
}

export function basketValue(state) {
  return Object.entries(state.basket).reduce((sum, [id, n]) => sum + crops[id].price * n, 0);
}

export function basketCount(state) {
  return Object.values(state.basket).reduce((sum, n) => sum + n, 0);
}

export function addToBasket(state, cropId, amount) {
  state.basket[cropId] = (state.basket[cropId] || 0) + amount;
  state.stats.harvested += amount;
}

export function sellBasket(state) {
  const value = basketValue(state);
  state.money += value;
  state.stats.earned += value;
  state.basket = {};
  return value;
}

export function buySeeds(state, cropId, quantity) {
  const cost = crops[cropId].cost * quantity;
  if (!isCropUnlocked(state, cropId) || state.money < cost) return false;
  state.money -= cost;
  state.seeds[cropId] = (state.seeds[cropId] || 0) + quantity;
  return true;
}

// Devuelve un motivo si no se puede, o null si se compro
export function buyItem(state, itemId) {
  const item = shopItems[itemId];
  if (!isItemUnlocked(state, itemId)) return 'locked';
  if (state.money < item.price) return 'money';
  const planet = currentPlanetState(state);
  if (itemId === 'bigCan') {
    if (state.canCapacity >= 10) return 'owned';
    state.canCapacity = 10;
    state.water = 10;
  } else if (item.robot) {
    if (planet.robots[item.robot] >= item.maxPerPlanet) return 'max';
    planet.robots[item.robot] += 1;
  } else if (itemId === 'fuel') {
    state.fuel += 1;
  }
  state.money -= item.price;
  return null;
}

export function travelTo(state, planetId) {
  if (planetId === state.currentPlanet || state.fuel < 1 || !planets[planetId]) return false;
  state.fuel -= 1;
  state.currentPlanet = planetId;
  if (!state.visited.includes(planetId)) state.visited.push(planetId);
  ensurePlanet(state, planetId).farmerAngle = 0;
  return true;
}

export function firstSeedAvailable(state) {
  return seedOrder.find((id) => (state.seeds[id] || 0) > 0) || state.selectedCrop;
}

export function updateWorld(state, dt) {
  const events = [];
  for (const [planetId, planetState] of Object.entries(state.planets)) {
    for (const ev of updateWeather(planetState.weather, planetId, dt)) events.push({ kind: 'weather', type: ev.type, weather: ev.kind, planetId });
    const effects = weatherEffects(planetState.weather);
    const dryness = planets[planetId].dryness * effects.dryMultiplier;
    planetState.plots.forEach((plot, index) => {
      for (const kind of updatePlot(plot, dt, dryness, effects.rainPerSecond)) events.push({ kind, planetId, index });
    });
  }
  return events;
}

// Lo que crecio mientras no estabas (con tope), en pasos de un segundo
export function simulateOffline(state, seconds) {
  const total = Math.min(offlineCapSeconds, Math.max(0, seconds));
  for (let t = 0; t < total; t += 1) updateWorld(state, 1);
  return total;
}

export function saveState(state, storage = globalThis.localStorage) {
  try {
    state.savedAt = Date.now();
    storage.setItem(saveKey, JSON.stringify(state));
    return true;
  } catch (error) {
    return false;
  }
}

export function loadState(storage = globalThis.localStorage) {
  try {
    const raw = storage.getItem(saveKey);
    if (!raw) return null;
    const state = JSON.parse(raw);
    if (!state || state.version !== 1) return null;
    Object.keys(state.planets).forEach((id) => {
      if (!planets[id]) delete state.planets[id];
      else ensurePlanet(state, id);
    });
    ensurePlanet(state, state.currentPlanet);
    return state;
  } catch (error) {
    return null;
  }
}

export function clearSave(storage = globalThis.localStorage) {
  try {
    storage.removeItem(saveKey);
  } catch (error) {
    // sin almacenamiento
  }
}
