// Efectos como datos (las partes se explican en src/audio/effectSynth.js). Suaves y redondos.
// chord: usa las notas del acorde que suena en la musica, asi plantar y cosechar siempre afina.
export const sounds = {
  step: [{ noise: 'brown', filter: 900, duration: 0.05, volume: 0.65, vary: 300 }],
  jump: [{ wave: 'triangle', from: 294, to: 587, duration: 0.13, volume: 0.336, vary: 40 }],
  land: [{ wave: 'sine', from: 150, to: 70, duration: 0.09, volume: 0.34 }, { noise: 'brown', filter: 700, duration: 0.08, volume: 0.5 }],
  plant: [{ noise: 'brown', filter: 1100, duration: 0.09, volume: 0.6 }, { wave: 'sine', from: 220, to: 130, duration: 0.09, volume: 0.36 }, { wave: 'triangle', chord: [0, 2], octave: 5, step: 0.07, duration: 0.18, delay: 0.09, volume: 0.24 }],
  water: [
    { noise: 'white', band: 'bandpass', filter: 2600, filterTo: 1700, q: 0.7, duration: 0.42, attack: 0.05, volume: 0.17 },
    { wave: 'sine', chord: [0, 2, 1, 3], octave: 6, step: 0.075, duration: 0.1, delay: 0.04, volume: 0.1, vary: 25 },
  ],
  refill: [{ wave: 'sine', from: 280, to: 900, duration: 0.42, volume: 0.17 }, { noise: 'white', filter: 1500, filterTo: 2600, duration: 0.4, volume: 0.1, attack: 0.08 }],
  harvest: [{ wave: 'sine', from: 340, to: 720, duration: 0.07, volume: 0.375 }, { wave: 'p25', chord: [0, 1, 2, 3], octave: 5, step: 0.055, duration: 0.13, delay: 0.04, volume: 0.163 }, { wave: 'triangle', chord: [3], octave: 5, duration: 0.45, delay: 0.21, volume: 0.213 }],
  coin: [{ wave: 'p25', chord: [2, 3], octave: 5, step: 0.05, duration: 0.12, volume: 0.182 }],
  sell: [{ wave: 'p25', chord: [0, 1, 2, 3], octave: 5, step: 0.07, duration: 0.11, volume: 0.15 }, { wave: 'triangle', chord: [4, 5], octave: 5, step: 0.09, duration: 0.4, delay: 0.28, volume: 0.17 }],
  buy: [{ wave: 'triangle', chord: [0, 2], octave: 5, step: 0.07, duration: 0.18, volume: 0.27 }],
  denied: [{ wave: 'triangle', notes: [220, 175], step: 0.1, duration: 0.13, volume: 0.3 }],
  grow: [{ wave: 'sine', chord: [1], octave: 5, duration: 0.24, attack: 0.03, volume: 0.14, vary: 10 }],
  ripe: [{ wave: 'sine', chord: [2, 3], octave: 6, step: 0.09, duration: 0.32, volume: 0.13 }],
  wilt: [{ wave: 'triangle', from: 392, to: 262, duration: 0.36, volume: 0.2, vibrato: 30, vibratoRate: 6 }],
  click: [{ wave: 'triangle', from: 740, to: 880, duration: 0.05, volume: 0.384 }],
  zoomIn: [{ wave: 'sine', from: 330, to: 740, duration: 0.24, volume: 0.17 }, { noise: 'white', band: 'bandpass', filter: 900, filterTo: 2600, duration: 0.24, volume: 0.08, attack: 0.08 }],
  zoomOut: [{ wave: 'sine', from: 740, to: 330, duration: 0.28, volume: 0.17 }, { noise: 'white', band: 'bandpass', filter: 2600, filterTo: 700, duration: 0.28, volume: 0.08, attack: 0.08 }],
  unlock: [{ wave: 'triangle', chord: [0, 1, 2, 3, 4], octave: 5, step: 0.09, duration: 0.3, volume: 0.24 }, { wave: 'sine', chord: [5], octave: 5, duration: 0.8, delay: 0.45, volume: 0.17, vibrato: 12 }],
  forecast: [{ wave: 'sine', chord: [0, 2], octave: 5, step: 0.16, duration: 0.36, volume: 0.2 }],
  rainStart: [{ noise: 'white', filter: 1800, duration: 1.2, attack: 0.5, volume: 0.17 }, { wave: 'sine', chord: [3, 2, 1, 0], octave: 6, step: 0.13, duration: 0.24, volume: 0.13 }],
  dustStart: [{ noise: 'brown', filter: 420, filterTo: 900, duration: 1.7, attack: 0.7, volume: 0.72 }],
  launch: [
    { noise: 'brown', filter: 300, filterTo: 1700, duration: 1.7, attack: 0.25, hold: 0.6, volume: 0.617 },
    { wave: 'triangle', from: 62, to: 392, duration: 1.7, attack: 0.2, hold: 0.7, volume: 0.156 },
    { wave: 'p25', chord: [0, 1, 2, 3, 4, 5], octave: 5, step: 0.16, duration: 0.24, delay: 0.5, volume: 0.058 },
  ],
  arrive: [{ wave: 'triangle', chord: [3, 2, 3, 5], octave: 5, step: 0.12, duration: 0.4, volume: 0.24 }, { wave: 'sine', from: 180, to: 70, duration: 0.2, volume: 0.36 }],
};
