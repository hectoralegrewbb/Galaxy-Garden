// Reglas del juego sin Phaser. Correr: node --test tests/*.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { crops, cropOrder, treeOrder, areFriends } from '../src/config/crops.js';
import { letters } from '../src/config/letters.js';
import { neighbors } from '../src/config/neighbors.js';
import { planetWeather, weatherTexts, weatherKinds, durationOf } from '../src/config/weather.js';
import { addToBasket, basketValue, buySeeds, createState, currentPlanetState, getLayout, loadState, saveState, sellBasket, simulateOffline, updateWorld } from '../src/model/gameState.js';
import { claimLetter, currentLetter, deliverOrder, letterProgress, ordersOpen, readLetter, reservedFor, swapOrder, updateBook } from '../src/model/book.js';
import { plantPlot, waterPlot, harvestPlot, isRipe } from '../src/model/plotModel.js';
import { growthBoost, goldenChance, friendPairs } from '../src/model/growth.js';
import { callWeather, createWeather, updateWeather, skyGrowth } from '../src/model/weather.js';
import { skyAt } from '../src/model/clock.js';
import { Drops } from '../src/model/drops.js';

const fresh = () => createState({ galaxySeed: 4242 });
const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };

test('las amigas existen, van en canteros y todas las plantas de cantero tienen una', () => {
  for (const id of cropOrder) {
    crops[id].friends.forEach((f) => assert.ok(cropOrder.includes(f), `${id} -> ${f}`));
    assert.ok(cropOrder.some((other) => areFriends(id, other)), id + ' sin amigas');
  }
});

test('cada cultivo deja ganancia y los premios de las cartas existen', () => {
  for (const id of cropOrder) {
    const c = crops[id];
    assert.ok(c.price * c.yield * (c.regrow ? c.regrow.harvests : 1) > c.cost, id);
  }
  for (const letter of letters) {
    assert.ok(neighbors[letter.from], letter.id);
    for (const prize of [letter.gift, letter.reward]) Object.keys(prize?.seeds || {}).forEach((id) => assert.ok(crops[id], letter.id + ' ' + id));
  }
  for (const n of Object.values(neighbors)) for (const gift of Object.values(n.gifts)) Object.keys(gift.seeds || {}).forEach((id) => assert.ok(crops[id], id));
});

test('cada clima tiene textos y duracion en todos los planetas', () => {
  fresh();
  for (const [planet, config] of Object.entries(planetWeather)) for (const kind of Object.keys(config.odds)) {
    assert.ok(weatherKinds[kind] && weatherTexts.forecast[kind] && weatherTexts.start[kind] && weatherTexts.end[kind], kind);
    assert.equal(durationOf(config, kind).length, 2, planet + ' ' + kind);
  }
});

test('una amiga al lado apura el crecimiento y sube la chance de dorada', () => {
  const state = fresh();
  const layout = getLayout('brote');
  const { plots, weather } = currentPlanetState(state);
  plantPlot(plots[0], 'radish');
  const alone = { layout, plots, index: 0, weather, clock: 0.2 };
  const before = [growthBoost(alone), goldenChance(alone)];
  plantPlot(plots[1], 'lettuce');
  assert.ok(growthBoost(alone) > before[0]);
  assert.ok(goldenChance(alone) > before[1]);
  assert.equal(friendPairs(layout, plots), 1);
  // entre canteros distintos no cuenta
  assert.ok(layout.plots[3].beside.every((i) => layout.plots[i].bed === layout.plots[3].bed));
});

test('despues de la lluvia hay arcoiris y todo crece mas rapido', () => {
  const w = createWeather('brote', 0, 'rain');
  updateWeather(w, 'brote', 0.1);
  assert.equal(w.kind, 'rain');
  updateWeather(w, 'brote', 60);
  assert.ok(w.rainbow > 0 && skyGrowth(w) > 1);
});

test('una carta puede adelantar un clima, avisado', () => {
  const w = createWeather('brote', 100, 'rain');
  assert.ok(callWeather(w, 'brote', 'stars'));
  const seen = [];
  for (let t = 0; t < 40; t += 0.5) seen.push(...updateWeather(w, 'brote', 0.5).map((e) => e.type + ':' + e.kind));
  assert.deepEqual(seen.slice(0, 2), ['forecast:stars', 'start:stars']);
});

test('vender respeta lo reservado y las doradas valen el triple', () => {
  const state = fresh();
  addToBasket(state, 'radish', 5);
  addToBasket(state, 'carrot', 1, true);
  assert.equal(basketValue(state), 5 * 10 + 21 * 3);
  const money = state.money;
  assert.equal(sellBasket(state, { radish: 3 }), 2 * 10 + 63);
  assert.equal(state.money, money + 83);
  assert.deepEqual(state.basket, { radish: 3 });
  assert.deepEqual(state.golden, {});
});

test('las cartas se leen, se cumplen y se cobran en orden', () => {
  const state = fresh();
  assert.deepEqual(updateBook(state, 3), ['letter']);
  assert.equal(readLetter(state).id, 'welcome');
  assert.equal(letterProgress(state).value, 0);
  state.stats.planted += 4;
  assert.deepEqual(updateBook(state, 0.1), ['letterReady']);
  const lettuce = state.seeds.lettuce || 0;
  assert.equal(claimLetter(state).letter.id, 'welcome');
  assert.equal(state.seeds.lettuce, lettuce + 3);
  assert.equal(currentLetter(state).id, 'soup');
  assert.equal(claimLetter(state), null);
});

test('toda la historia se puede terminar', () => {
  const state = fresh();
  const bump = {
    plant: () => (state.stats.planted += 1), plantTree: () => (state.stats.treesPlanted += 1), orders: () => (state.book.delivered += 1), robots: () => (state.stats.robots += 1),
    harvest: (g) => (state.tally.harvest[g.crop] = (state.tally.harvest[g.crop] || 0) + 1), kinds: () => (state.tally.harvest['x' + Object.keys(state.tally.harvest).length] = 1),
    friends: () => (state.tally.friendPairs += 1), weather: (g) => (state.tally.weather[g.kind] = (state.tally.weather[g.kind] || 0) + 1), stardust: () => (state.tally.stardust += 1),
    golden: () => (state.tally.golden += 1), planets: () => state.visited.push('p' + state.visited.length), life: () => currentPlanetState(state).plots.forEach((p) => (p.life = Math.min(1, p.life + 0.1))),
  };
  for (let guard = 0; currentLetter(state) && guard < 5000; guard += 1) {
    updateBook(state, 1);
    readLetter(state);
    if (state.book.status === 'active') { state.tally.harvest = Object.fromEntries(Object.entries(state.tally.harvest)); bump[currentLetter(state).goal.type](currentLetter(state).goal); }
    claimLetter(state);
    state.book.orders = [];
  }
  assert.equal(currentLetter(state), null);
});

test('los pedidos se entregan, se cambian gratis y siempre son de algo que se puede conseguir', () => {
  const state = fresh();
  state.book.letter = 5;
  assert.ok(ordersOpen(state));
  for (let i = 0; i < 200; i += 1) updateBook(state, 1);
  assert.equal(state.book.orders.length, 3);
  assert.equal(new Set(state.book.orders.map((o) => o.from)).size, 3);
  const [order, other] = state.book.orders;
  Object.keys(order.items).forEach((id) => assert.ok(crops[id].unlockLife <= 0.05, id));
  assert.equal(deliverOrder(state, order.id), null);
  for (const [id, n] of Object.entries(order.items)) addToBasket(state, id, n);
  assert.deepEqual(reservedFor(state)[Object.keys(order.items)[0]] > 0, true);
  const money = state.money;
  assert.equal(deliverOrder(state, order.id).order.id, order.id);
  assert.equal(state.money, money + order.money);
  assert.equal(state.book.hearts[order.from], 1);
  swapOrder(state, other.id);
  assert.equal(state.book.orders.length, 1);
});

test('el arbol lunar se paga con polvo de estrellas', () => {
  const state = fresh();
  currentPlanetState(state).plots.forEach((p) => (p.life = 0.6));
  state.money = 9999;
  assert.equal(buySeeds(state, 'moon', 1), false);
  state.stardust = 5;
  assert.equal(buySeeds(state, 'moon', 1), true);
  assert.equal(state.stardust, 0);
  assert.equal(state.money, 9999);
});

test('las estrellas caidas se juntan caminando y las semillas altas piden salto', () => {
  const drops = new Drops(112);
  const born = [];
  for (let t = 0; t < 20 && !born.length; t += 0.1) born.push(...drops.update(0.1, { kind: 'stars' }, 0, () => 0.5));
  assert.equal(drops.collect(born[0].angle, 0).length, 0); // todavia cae
  drops.update(1.2, { kind: 'clear' }, 0);
  assert.equal(drops.collect(born[0].angle, 0).length, 1);
  drops.items.push({ id: 9, kind: 'seed', angle: 1, lift: 27, age: 1, fall: 0 });
  assert.equal(drops.collect(1, 0).length, 0);
  assert.equal(drops.collect(1, 12).length, 1);
});

test('una partida de antes de esta version carga y sigue', () => {
  const storage = memory();
  const old = fresh();
  for (const key of ['clock', 'stardust', 'golden', 'tally', 'book']) delete old[key];
  old.planets.brote.weather = { kind: 'clear', next: 'dust', timeLeft: 30, duration: 0, warned: false };
  old.planets.brote.plots.forEach((p) => { delete p.golden; delete p.spoiled; });
  plantPlot(old.planets.brote.plots[0], 'radish');
  waterPlot(old.planets.brote.plots[0]);
  old.tutorialStep = 6;
  assert.ok(saveState(old, storage));
  const state = loadState(1, storage);
  assert.ok(state);
  simulateOffline(state, 120);
  updateWorld(state, 0.1);
  assert.equal(state.book.letter, 0);
  assert.ok(isRipe(state.planets.brote.plots[0]) || state.planets.brote.plots[0].stage > 0);
  if (isRipe(state.planets.brote.plots[0])) assert.equal(harvestPlot(state.planets.brote.plots[0]).cropId, 'radish');
});

test('el cielo tiene hora: de noche hay mas estrellas y tinte', () => {
  assert.equal(skyAt(0.3).night, false);
  assert.equal(skyAt(0.8).night, true);
  assert.ok(skyAt(0.8).stars > skyAt(0.3).stars && skyAt(0.8).tintAlpha > skyAt(0.3).tintAlpha);
});

test('hay arboles y cultivos de sobra', () => {
  assert.equal(treeOrder.length, 9);
  assert.equal(cropOrder.length, 13);
});
