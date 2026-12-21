// Vibracion corta (Vibration API). Anda en Android; en iOS no existe y no pasa nada.
const patterns = {
  tap: 6,
  plant: 12,
  water: [8, 30, 8],
  harvest: [14, 40, 20],
  sell: [10, 30, 10, 30, 24],
  denied: [30, 40, 30],
  unlock: [20, 40, 20, 40, 60],
  zoom: 8,
  jump: 5,
  land: 7,
  move: 4,
};

export const haptics = {
  play(name) {
    if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
    if (patterns[name]) navigator.vibrate(patterns[name]);
  },
};
