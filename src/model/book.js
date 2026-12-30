// El cuaderno: cartas de los vecinos (una historia corta, de a una) y pedidos (tres a la vez, sin
// vencimiento, se cambian gratis). Nada de esto se puede perder. Sin Phaser.
import { crops } from '../config/crops.js';
import { letters } from '../config/letters.js';
import { neighbors, neighborOrder } from '../config/neighbors.js';
import { bestLife, isCropUnlocked } from './gameState.js';

export const orderSlots = 3;
const orderDelay = 25; // segundos hasta que llega otro pedido
const letterDelay = 5;
const ordersFromLetter = letters.findIndex((letter) => letter.id === 'firstOrder');

export function createBook() {
  return { letter: 0, status: 'incoming', wait: 2, base: 0, orders: [], orderWait: 0, hearts: Object.fromEntries(neighborOrder.map((id) => [id, 0])), delivered: 0, serial: 1 };
}

export const currentLetter = (state) => letters[state.book.letter] || null;

// Valor acumulado de lo que pide una meta
export function metric(state, goal) {
  const { stats, tally } = state;
  switch (goal.type) {
    case 'plant': return stats.planted;
    case 'plantTree': return stats.treesPlanted;
    case 'harvest': return goal.crop ? tally.harvest[goal.crop] || 0 : stats.harvested;
    case 'kinds': return Object.keys(tally.harvest).length;
    case 'friends': return tally.friendPairs;
    case 'orders': return state.book.delivered;
    case 'weather': return tally.weather[goal.kind] || 0;
    case 'life': return Math.floor(bestLife(state) * 100 + 0.001);
    case 'robots': return stats.robots;
    case 'stardust': return tally.stardust;
    case 'golden': return tally.golden;
    case 'planets': return state.visited.length;
    default: return 0;
  }
}

export function letterProgress(state) {
  const letter = currentLetter(state);
  if (!letter) return null;
  const value = state.book.status === 'incoming' || state.book.status === 'unread' ? 0 : metric(state, letter.goal) - (letter.goal.absolute ? 0 : state.book.base);
  return { letter, value: Math.max(0, Math.min(letter.goal.target, value)), target: letter.goal.target };
}

// Entrega semillas, monedas, combustible o polvo de estrellas
export function grant(state, prize) {
  if (!prize) return;
  if (prize.money) state.money += prize.money;
  if (prize.fuel) state.fuel += prize.fuel;
  if (prize.stardust) state.stardust += prize.stardust;
  for (const [id, n] of Object.entries(prize.seeds || {})) state.seeds[id] = (state.seeds[id] || 0) + n;
}

export function readLetter(state) {
  const letter = currentLetter(state);
  if (!letter || state.book.status !== 'unread') return null;
  state.book.status = 'active';
  state.book.base = metric(state, letter.goal);
  // 'friends' cuenta pares plantados ahora: si ya habia, vale
  if (letter.goal.type === 'friends') state.book.base = 0;
  grant(state, letter.gift);
  return letter;
}

export function claimLetter(state) {
  const letter = currentLetter(state);
  if (!letter || state.book.status !== 'ready') return null;
  grant(state, letter.reward);
  const gift = addHeart(state, letter.from);
  state.book.letter += 1;
  state.book.status = 'incoming';
  state.book.wait = letterDelay;
  return { letter, gift };
}

export const ordersOpen = (state) => state.book.letter > ordersFromLetter || (state.book.letter === ordersFromLetter && !['incoming', 'unread'].includes(state.book.status));

function makeOrder(state, random) {
  const known = Object.values(crops).filter((crop) => !crop.stardust && isCropUnlocked(state, crop.id));
  // pide sobre todo cosas que ya cosechaste o tenes plantadas
  const familiar = known.filter((crop) => state.tally.harvest[crop.id]);
  const pool = familiar.length >= 2 && random() < 0.8 ? familiar : known.filter((crop) => crop.slot === 'bed');
  const busy = state.book.orders.map((order) => order.from);
  const free = neighborOrder.filter((id) => !busy.includes(id));
  const from = free[Math.floor(random() * free.length)];
  const kinds = pool.length > 1 && random() < 0.45 ? 2 : 1;
  const items = {};
  for (let i = 0; i < kinds; i += 1) {
    const crop = pool[Math.floor(random() * pool.length)];
    const base = crop.price > 60 ? 1 : crop.price > 25 ? 2 : 3;
    items[crop.id] = Math.min(8, Math.max(items[crop.id] || 0, base + Math.floor(random() * 3) + (crop.yield > 2 ? 2 : 0)));
  }
  const worth = Object.entries(items).reduce((sum, [id, n]) => sum + crops[id].price * n, 0);
  const { lines } = neighbors[from];
  const id = state.book.serial;
  state.book.serial += 1;
  return { id, from, items, money: Math.round(worth * 1.6) + 6, line: Math.floor(random() * lines.length) };
}

// Avanza el correo. Devuelve lo que paso: 'letter' (llego una carta), 'letterReady', 'order'
export function updateBook(state, dt, random = Math.random) {
  const { book } = state;
  const events = [];
  if (book.status === 'incoming' && currentLetter(state)) {
    book.wait -= dt;
    if (book.wait <= 0) {
      book.status = 'unread';
      events.push('letter');
    }
  } else if (book.status === 'active') {
    const progress = letterProgress(state);
    if (progress && progress.value >= progress.target) {
      book.status = 'ready';
      events.push('letterReady');
    }
  }
  if (ordersOpen(state) && book.orders.length < orderSlots) {
    book.orderWait -= dt;
    if (book.orderWait <= 0) {
      book.orders.push(makeOrder(state, random));
      book.orderWait = book.orders.length < 2 ? 2 : orderDelay;
      events.push('order');
    }
  }
  return events;
}

export const canDeliver = (state, order) => Object.entries(order.items).every(([id, n]) => (state.basket[id] || 0) >= n);
export const readyOrders = (state) => state.book.orders.filter((order) => canDeliver(state, order)).length;

function addHeart(state, neighborId) {
  state.book.hearts[neighborId] = Math.min(10, (state.book.hearts[neighborId] || 0) + 1);
  const gift = neighbors[neighborId].gifts[state.book.hearts[neighborId]];
  state.book.gifts = state.book.gifts || [];
  const key = neighborId + state.book.hearts[neighborId];
  if (!gift || state.book.gifts.includes(key)) return null;
  state.book.gifts.push(key);
  grant(state, gift);
  return gift;
}

export function deliverOrder(state, orderId) {
  const order = state.book.orders.find((candidate) => candidate.id === orderId);
  if (!order || !canDeliver(state, order)) return null;
  for (const [id, n] of Object.entries(order.items)) {
    state.basket[id] -= n;
    // primero se van las comunes: las doradas quedan para vender mejor
    if (state.golden[id] > state.basket[id]) state.golden[id] = state.basket[id];
    if (!state.basket[id]) delete state.basket[id];
  }
  state.money += order.money;
  state.stats.earned += order.money;
  state.book.delivered += 1;
  state.book.orders = state.book.orders.filter((candidate) => candidate !== order);
  state.book.orderWait = orderDelay;
  return { order, gift: addHeart(state, order.from) };
}

// Cambiar un pedido no cuesta nada: el nuevo tarda un ratito
export function swapOrder(state, orderId) {
  state.book.orders = state.book.orders.filter((order) => order.id !== orderId);
  state.book.orderWait = 4;
}

// Lo que conviene no vender porque lo espera un pedido
export function reservedFor(state) {
  const reserved = {};
  for (const order of state.book.orders) for (const [id, n] of Object.entries(order.items)) reserved[id] = Math.min(state.basket[id] || 0, (reserved[id] || 0) + n);
  return reserved;
}
