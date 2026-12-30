// Hora del planeta: mezcla los momentos de config/sky.js. Sin Phaser.
import { dayLength, moments } from '../config/sky.js';
import { mixHex } from '../art/palette.js';

export function advanceClock(state, dt) {
  state.clock = (state.clock + dt / dayLength) % 1;
}

export const isNight = (clock) => clock >= 0.68 && clock < 0.97;

// Colores, tinte y brillo de estrellas para una hora (0..1)
export function skyAt(clock) {
  let i = moments.length - 1;
  while (i > 0 && moments[i].at > clock) i -= 1;
  const a = moments[i];
  const b = moments[(i + 1) % moments.length];
  const end = b.at > a.at ? b.at : 1;
  const t = Math.min(1, Math.max(0, (clock - a.at) / (end - a.at)));
  const mix = (x, y) => x + (y - x) * t;
  return {
    id: t < 0.5 ? a.id : b.id,
    name: t < 0.5 ? a.name : b.name,
    sky: a.sky.map((color, n) => mixHex(color, b.sky[n], t)),
    tint: mixHex(a.tint, b.tint, t),
    tintAlpha: mix(a.tintAlpha, b.tintAlpha),
    stars: mix(a.stars, b.stars),
    night: isNight(clock),
  };
}
