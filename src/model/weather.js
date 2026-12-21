// Ciclo de clima de un planeta: despejado -> aviso -> evento -> despejado. Sin Phaser.
import { planetWeather, weatherKinds } from '../config/weather.js';

function between([min, max]) {
  return min + Math.random() * (max - min);
}

function pickKind(odds) {
  return Math.random() < odds.rain ? 'rain' : 'dust';
}

export function createWeather(planetId, firstDelay = null, firstKind = null) {
  const config = planetWeather[planetId];
  return {
    kind: 'clear',
    next: firstKind || pickKind(config.odds),
    timeLeft: firstDelay ?? between(config.clearTime),
    duration: 0,
    warned: false,
  };
}

// Devuelve eventos: { type: 'forecast' | 'start' | 'end', kind }
export function updateWeather(weather, planetId, dt) {
  const config = planetWeather[planetId];
  const events = [];
  weather.timeLeft -= dt;
  if (weather.kind === 'clear') {
    if (!weather.warned && weather.timeLeft <= config.forecast) {
      weather.warned = true;
      events.push({ type: 'forecast', kind: weather.next });
    }
    if (weather.timeLeft <= 0) {
      weather.kind = weather.next;
      weather.duration = between(config.duration[weather.kind]);
      weather.timeLeft = weather.duration;
      events.push({ type: 'start', kind: weather.kind });
    }
  } else if (weather.timeLeft <= 0) {
    events.push({ type: 'end', kind: weather.kind });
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
