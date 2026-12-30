// Estado de la partida: plata, inventario, planetas. Guardado en localStorage. Sin Phaser.
import { planets } from '../config/planets.js';
import { crops, seedOrder, golden } from '../config/crops.js';
import { robotOrder } from '../config/robots.js';
import { shopItems, startState } from '../config/shop.js';
import { saveKey, offlineCapSeconds } from '../config/constants.js';
import { buildLayout } from './planetLayout.js';
import { emptyPlot, updatePlot } from './plotModel.js';
import { createWeather, updateWeather, weatherEffects } from './weather.js';
import { advanceClock } from './clock.js';
import { growthBoost, goldenChance, friendPairs } from './growth.js';
import { createBook } from './book.js';
import { useGalaxy, newGalaxySeed } from './galaxyGen.js';

export const slotCount = 3;
const slotKey = (slot) => saveKey + '.slot' + slot;

const layoutCache = {};

export function getLayout(planetId) {
  if (!layoutCache[planetId]) layoutCache[planetId] = buildLayout(planets[planetId]);
  return layoutCache[planetId];
}

// Carga la galaxia de la partida (Brote + planetas al azar) y olvida los mapas de la anterior
export function applyGalaxy(seed) {
  useGalaxy(seed);
  for (const id of Object.keys(layoutCache)) delete layoutCache[id];
}

// Lo que sumo la actualizacion de clima y vecinos. Sirve para partidas nuevas y para las viejas.
function addNewSystems(state) {
  state.clock = state.clock ?? 0.12;
  state.stardust = state.stardust ?? 0;
  state.golden = state.golden || {};
  state.tally = { harvest: {}, weather: {}, golden: 0, stardust: 0, friendPairs: 0, ...state.tally };
  state.book = { ...createBook(), ...state.book };
  for (const planet of Object.values(state.planets)) planet.weather.rainbow = planet.weather.rainbow || 0;
}

export function createState(options = {}) {
  const galaxySeed = options.galaxySeed ?? newGalaxySeed();
  applyGalaxy(galaxySeed);
  const state = {
    version: 1,
    slot: options.slot || 1,
    galaxySeed,
    achievements: [],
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
    stats: { harvested: 0, earned: 0, planted: 0, treesPlanted: 0, watered: 0, robots: 0, rains: 0, bestLife: 0 },
    savedAt: Date.now(),
  };
  ensurePlanet(state, 'brote');
  state.planets.brote.weather = createWeather('brote', 50, 'rain'); // la primera lluvia llega pronto para mostrar el clima
  addNewSystems(state);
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
  planet.treeBonus = layout.gapTreeCount;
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
  const lifeOf = (plots) => plots.reduce((sum, p) => sum + p.life, 0);
  const bonus = planetState.treeBonus ?? Infinity; // tope: un bosque no reemplaza a los cultivos
  return Math.min(1, (lifeOf(planetState.plots.slice(0, beds)) + Math.min(bonus, lifeOf(planetState.plots.slice(beds)))) / beds);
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

// Canasta menos lo reservado (keep: { cultivo: cantidad })
function forSale(state, keep) {
  return Object.entries(state.basket).map(([id, n]) => {
    const left = Math.max(0, n - (keep[id] || 0));
    return { id, left, shiny: Math.min(left, state.golden[id] || 0) };
  });
}

export function basketValue(state, keep = {}) {
  return forSale(state, keep).reduce((sum, { id, left, shiny }) => sum + crops[id].price * (left + shiny * (golden.worth - 1)), 0);
}

export function basketCount(state) {
  return Object.values(state.basket).reduce((sum, n) => sum + n, 0);
}

export function addToBasket(state, cropId, amount, isGolden = false) {
  state.basket[cropId] = (state.basket[cropId] || 0) + amount;
  state.stats.harvested += amount;
  state.tally.harvest[cropId] = (state.tally.harvest[cropId] || 0) + amount;
  if (!isGolden) return;
  state.golden[cropId] = (state.golden[cropId] || 0) + amount;
  state.tally.golden += 1;
}

// Vende todo menos lo que esperan los pedidos
export function sellBasket(state, keep = {}) {
  const value = basketValue(state, keep);
  for (const { id, left, shiny } of forSale(state, keep)) {
    state.basket[id] -= left;
    state.golden[id] = (state.golden[id] || 0) - shiny;
    if (!state.basket[id]) delete state.basket[id];
    if (!state.golden[id]) delete state.golden[id];
  }
  state.money += value;
  state.stats.earned += value;
  return value;
}

export function buySeeds(state, cropId, quantity) {
  const crop = crops[cropId];
  const purse = crop.stardust ? 'stardust' : 'money';
  const cost = (crop.stardust || crop.cost) * quantity;
  if (!isCropUnlocked(state, cropId) || state[purse] < cost) return false;
  state[purse] -= cost;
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
    state.stats.robots += 1;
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
  advanceClock(state, dt);
  for (const [planetId, planetState] of Object.entries(state.planets)) {
    const { weather, plots } = planetState;
    for (const ev of updateWeather(weather, planetId, dt)) {
      if (ev.type === 'start' && planetId === state.currentPlanet) {
        if (ev.kind === 'rain') state.stats.rains += 1;
        state.tally.weather[ev.kind] = (state.tally.weather[ev.kind] || 0) + 1;
      }
      events.push({ kind: 'weather', type: ev.type, weather: ev.kind, planetId });
    }
    const layout = getLayout(planetId);
    const effects = weatherEffects(weather);
    const dryness = planets[planetId].dryness * effects.dryMultiplier;
    plots.forEach((plot, index) => {
      const boost = plot.crop ? growthBoost({ layout, plots, index, weather, clock: state.clock }) : 1;
      for (const kind of updatePlot(plot, dt, dryness, effects.rainPerSecond, boost)) {
        if (kind === 'ripe') plot.golden = Math.random() < goldenChance({ layout, plots, index, weather });
        events.push({ kind, planetId, index });
      }
    });
  }
  const here = currentPlanetState(state);
  state.tally.friendPairs = Math.max(state.tally.friendPairs, friendPairs(getLayout(state.currentPlanet), here.plots));
  return events;
}

// Lo que crecio mientras no estabas (con tope), en pasos de un segundo
export function simulateOffline(state, seconds) {
  const total = Math.min(offlineCapSeconds, Math.max(0, seconds));
  for (let t = 0; t < total; t += 1) updateWorld(state, 1);
  return total;
}

// Lo que muestra la pantalla de partidas sin tener que cargar la galaxia
function slotSummary(state) {
  return {
    planet: planets[state.currentPlanet] ? planets[state.currentPlanet].name : 'Brote',
    life: Math.round(planetLife(currentPlanetState(state)) * 100),
    money: state.money,
    planets: state.visited.length,
    achievements: (state.achievements || []).length,
  };
}

export function saveState(state, storage = globalThis.localStorage) {
  try {
    state.savedAt = Date.now();
    state.summary = slotSummary(state);
    storage.setItem(slotKey(state.slot || 1), JSON.stringify(state));
    return true;
  } catch (error) {
    return false;
  }
}

function readRaw(slot, storage) {
  const raw = storage.getItem(slotKey(slot));
  // La partida de antes de las ranuras pasa a la ranura 1
  if (!raw && slot === 1) return storage.getItem(saveKey);
  return raw;
}

// Resumen de las 3 ranuras: null si esta vacia
export function listSlots(storage = globalThis.localStorage) {
  const slots = [];
  for (let slot = 1; slot <= slotCount; slot += 1) {
    let info = null;
    try {
      const state = JSON.parse(readRaw(slot, storage) || 'null');
      if (state && state.version === 1) info = { slot, savedAt: state.savedAt, ...(state.summary || { planet: 'Brote', life: 0, money: state.money, planets: (state.visited || []).length, achievements: 0 }) };
    } catch (error) {
      info = null;
    }
    slots.push(info);
  }
  return slots;
}

export function loadState(slot = 1, storage = globalThis.localStorage) {
  try {
    const raw = readRaw(slot, storage);
    if (!raw) return null;
    const state = JSON.parse(raw);
    if (!state || state.version !== 1) return null;
    state.slot = slot;
    if (state.galaxySeed === undefined) state.galaxySeed = 'legacy'; // partidas viejas: Duna y Bruma fijos
    applyGalaxy(state.galaxySeed);
    state.achievements = state.achievements || [];
    state.stats = { planted: 0, treesPlanted: 0, watered: 0, robots: 0, rains: 0, bestLife: 0, ...state.stats };
    Object.keys(state.planets).forEach((id) => {
      if (!planets[id]) delete state.planets[id];
      else ensurePlanet(state, id);
    });
    ensurePlanet(state, state.currentPlanet);
    addNewSystems(state);
    return state;
  } catch (error) {
    return null;
  }
}

export function clearSave(slot = 1, storage = globalThis.localStorage) {
  try {
    storage.removeItem(slotKey(slot));
    if (slot === 1) storage.removeItem(saveKey);
  } catch (error) {
    // sin almacenamiento
  }
}
