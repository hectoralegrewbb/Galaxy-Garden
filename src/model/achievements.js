// Revisa logros y metas. Sin Phaser.
import { achievements } from '../config/achievements.js';
import { planetOrder } from '../config/planets.js';
import { bestLife } from './gameState.js';

function context(state) {
  const life = Math.round(bestLife(state) * 100);
  state.stats.bestLife = Math.max(state.stats.bestLife || 0, life);
  const robotTypes = Math.max(0, ...Object.values(state.planets).map((p) => Object.values(p.robots || {}).filter((n) => n > 0).length));
  return { bestLife: state.stats.bestLife, robotTypes, planetCount: planetOrder.length };
}

// target real (explorador depende de cuantos planetas tiene la galaxia)
export function targetOf(item, state) {
  return item.id === 'explorer' ? planetOrder.length : item.target;
}

export function progressOf(item, state) {
  const c = context(state);
  return Math.min(targetOf(item, state), Math.floor(item.progress(state, c) || 0));
}

// Marca los nuevos y paga la recompensa. Devuelve la lista de logros recien conseguidos.
export function checkAchievements(state) {
  const c = context(state);
  const fresh = [];
  for (const item of achievements) {
    if (state.achievements.includes(item.id)) continue;
    if ((item.progress(state, c) || 0) >= targetOf(item, state)) {
      state.achievements.push(item.id);
      state.money += item.reward;
      fresh.push(item);
    }
  }
  return fresh;
}

// La proxima meta que falta, en el orden de la lista (van de faciles a dificiles)
export function nextGoal(state) {
  return achievements.find((item) => !state.achievements.includes(item.id)) || null;
}
