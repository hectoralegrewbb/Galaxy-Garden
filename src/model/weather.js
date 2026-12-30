// Ciclo de clima de un planeta: despejado -> aviso -> evento -> despejado. Sin Phaser.
import { planetWeather, weatherKinds, rainbow, durationOf } from '../config/weather.js';

function between([min, max]) {
  return min + Math.random() * (max - min);
}

function pickKind(odds) {
  const entries = Object.entries(odds);
  let roll = Math.random() * entries.reduce((sum, [, weight]) => sum + weight, 0);
  for (const [kind, weight] of entries) {
    roll -= weight;
    if (roll <= 0) return kind;
  }
  return entries[0][0];
}

export function createWeather(planetId, firstDelay = null, firstKind = null) {
  const config = planetWeather[planetId];
  return {
    kind: 'clear',
    next: firstKind || pickKind(config.odds),
    timeLeft: firstDelay ?? between(config.clearTime),
    duration: 0,
    warned: false,
    rainbow: 0,
  };
}

// Devuelve eventos: { type: 'forecast' | 'start' | 'end', kind }
export function updateWeather(weather, planetId, dt) {
  const config = planetWeather[planetId];
  const events = [];
  weather.timeLeft -= dt;
  if (weather.rainbow > 0) weather.rainbow = Math.max(0, weather.rainbow - dt);
  if (weather.kind === 'clear') {
    if (!weather.warned && weather.timeLeft <= config.forecast) {
      weather.warned = true;
      events.push({ type: 'forecast', kind: weather.next });
    }
    if (weather.timeLeft <= 0) {
      weather.kind = weather.next;
      weather.duration = between(durationOf(config, weather.kind));
      weather.timeLeft = weather.duration;
      events.push({ type: 'start', kind: weather.kind });
    }
  } else if (weather.timeLeft <= 0) {
    events.push({ type: 'end', kind: weather.kind });
    if (weather.kind === 'rain') weather.rainbow = rainbow.seconds;
    weather.kind = 'clear';
    weather.next = pickKind(config.odds);
    weather.timeLeft = between(config.clearTime);
    weather.warned = false;
  }
  return events;
}

export function weatherEffects(weather) {
  return weatherKinds[weather ? weather.kind : 'clear'];
}

// Ritmo de crecimiento que pone el cielo (evento en curso y arcoiris)
export function skyGrowth(weather) {
  return weatherEffects(weather).growth * (weather && weather.rainbow > 0 ? rainbow.growth : 1);
}

// Adelanta un evento: lo pide una carta. Queda anunciado como cualquier otro.
export function callWeather(weather, planetId, kind) {
  if (weather.kind !== 'clear') return false;
  weather.next = kind;
  weather.warned = false;
  weather.timeLeft = Math.min(weather.timeLeft, planetWeather[planetId].forecast + 6);
  return true;
}

// 0..1: que tan cerca esta el evento (para que las nubes se acerquen en la vista de planeta)
export function weatherApproach(weather, planetId) {
  if (!weather) return 0;
  if (weather.kind !== 'clear') return 1;
  if (!weather.warned) return 0;
  return 1 - Math.max(0, weather.timeLeft) / planetWeather[planetId].forecast;
}

// Intensidad del evento en curso, con subida y bajada suaves (para lluvia y polvo en pantalla)
export function weatherIntensity(weather) {
  if (!weather || weather.kind === 'clear') return 0;
  const elapsed = weather.duration - weather.timeLeft;
  return Math.max(0, Math.min(1, elapsed / 4, weather.timeLeft / 4));
}
