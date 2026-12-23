// Musica de Galaxy Garden. La idea: el planeta seco suena casi vacio y la cancion brota con el.
//   capa 0 (0 a 24% de vida)   bajo, arpegio y la melodia solita
//   capa 1 (25%)               segunda voz
//   capa 2 (50%)               percusion de semillas
//   capa 3 (80%)               brillos arriba de todo
//   etiqueta "lluvia"          gotas afinadas mientras llueve
// El motivo es una semilla que sube: do re mi sol.

const bass = { wave: 'triangle', volume: 0.223, env: 'hold', octave: 2, gate: 0.8 };
const lead = { wave: 'triangle', volume: 0.34, env: 'soft', vibrato: 10, echo: 0.3 };
const second = { wave: 'p25', volume: 0.065, env: 'soft', octave: 4, at: 1, pan: 0.3, echo: 0.2, filter: 2400 };
const arp = { wave: 'p25', volume: 0.055, env: 'pluck', octave: 4, pan: -0.25, echo: 0.2, filter: 3000 };
const sparkle = { wave: 'p12', volume: 0.04, env: 'bell', octave: 6, at: 3, pan: 0.4, echo: 0.5 };
const drops = { wave: 'triangle', volume: 0.15, env: 'short', octave: 6, tag: 'lluvia', unit: 1, pan: -0.4, echo: 0.6, shape: { decay: 0.05 }, pattern: '1 . . 5 . 3 . . 8 . 5 . . 3 . 5' };
const seedDrums = { k: 'x.......x.......', r: '....-.....-.-...', h: '..-...-...-...-.' };

export const songs = {
  titulo: {
    bpm: 84, gain: 0.71, mix: { lead: 0.68 }, order: ['a', 'b'], echoFeedback: 0.45, drumVolume: 0.18,
    voices: {
      lead: { ...lead, env: 'bell', shape: { decay: 0.6, sustain: 0.25 }, echo: 0.45 },
      harm: { ...second, at: 0, pattern: '3:8 5:8' },
      arp: { ...arp, pattern: '1 5 8 10 12 10 8 5' },
      bass: { ...bass, env: 'soft', pattern: '1:12 5:4' },
    },
    drums: { h: '....-.......-...' },
    sections: {
      a: {
        chords: 'Cmaj7 | Em7 | Fmaj7 | G6 | Am7 | Em7 | Fmaj7 | G7sus4',
        lead: 'c5 d5 e5 g5:6 e5 g5 | b5:6 g5 e5:8 | a5:4 g5 e5 c5:4 e5:4 | d5:8 .:8 | c5 d5 e5 g5:6 c6 b5 | b5:6 g5 d6:8 | c6:4 a5 f5 e5:4 a5:4 | g5:12 .:4',
      },
      b: {
        chords: 'Fmaj7 | Em7 | Dm7 | Cmaj7 | Fmaj7 | Em7 | Dm7 | G7',
        lead: 'e6:4 c6:4 a5:8 | d6:4 b5:4 g5:8 | c6:4 a5:4 f5:4 a5:4 | g5:12 .:4 | a5 c6 e6:4 c6:8 | g5 b5 d6:4 b5:8 | f5 a5 c6 a5 d6:4 c6:4 | b5:8 g5:8',
      },
    },
  },

  // Brote y los planetas de clima parejo.
  brote: {
    bpm: 98, gain: 0.77, mix: { lead: 0.57 }, order: ['a', 'a2', 'b', 'c', 'a', 'b'], drumsAt: 2, drumVolume: 0.259, swing: { unit: 1, amount: 0.1 },
    voices: { lead, harm: { ...second, pattern: '3:6 5:4 3:6' }, arp: { ...arp, pattern: '1 5 3 5 8 5 3 5' }, sparkle: { ...sparkle, pattern: '.:4 5 .:4 8 .:4' }, drops, bass: { ...bass, pattern: '1:4 . 5 1:4 5:4' } },
    drums: seedDrums,
    sections: {
      a: {
        chords: 'C | Am7 | F | G7 | C | Am7 | Dm7 G7 | C',
        lead: 'c5 d5 e5 g5 . e5 g5:4 | a5:4 g5 e5 c5:4 .:4 | f5 g5 a5 c6 . a5 c6:4 | b5:4 a5 g5 d5:4 .:4 | c5 d5 e5 g5 . c6 e6:4 | c6:4 b5 a5 e5:4 g5:4 | f5 a5 c6 a5 b5 g5 f5 d5 | c5:6 g4 c5:4 .:4',
      },
      a2: {
        from: 'a',
        lead: 'c5 d5 e5 g5 . e5 g5:4 | a5:3 b5:1 c6 a5 e5:4 .:4 | f5 g5 a5 c6 . a5 c6:4 | d6:4 b5 g5 d5:4 .:4 | e5 f5 g5 c6 . g5 e6:4 | c6:3 b5:1 a5 g5 e5:4 g5:4 | f5 a5 c6 a5 b5 d6 b5 g5 | c6:6 g5 c6:4 .:4',
      },
      b: {
        chords: 'F | C | Dm7 | Am7 | F | C | D7 | G7',
        lead: 'a5:6 g5 f5:4 a5:4 | g5:6 e5 c5:8 | f5:4 e5 d5 a5:4 f5:4 | e5:6 g5 a5:8 | c6:6 a5 f5:4 a5:4 | g5:4 c6:4 e6:6 c6 | d6:4 c6 a5 f#5:4 a5:4 | g5:4 b5:4 d6:4 .:4',
      },
      c: { // respiro: queda el arpegio, para mirar el planeta
        chords: 'Am7 | Em7 | F | C | Am7 | Em7 | F | G7sus4',
        lead: '.:16 | .:8 g5:4 b5:4 | a5:12 .:4 | .:16 | .:16 | .:8 b5:4 d6:4 | c6:8 a5:8 | g5:12 .:4',
        harm: '8:4 5:4 3:4 5:4',
      },
    },
  },

  // Planetas de polvo: kalimba y horizonte largo.
  duna: {
    bpm: 90, gain: 0.83, mix: { lead: 0.69 }, order: ['a', 'b', 'a', 'c'], drumsAt: 2, drumVolume: 0.274, swing: { unit: 1, amount: 0.18 },
    voices: {
      lead: { ...lead, env: 'bell', shape: { decay: 0.4, sustain: 0.18 }, volume: 0.36 }, harm: { ...second, pattern: '5:6 3:2 5:8' },
      arp: { ...arp, wave: 'p12', volume: 0.06, pattern: '1:3 5:1 8 5 1:3 5:1 7 5' }, sparkle: { ...sparkle, pattern: '.:6 8 .:4 5 .' }, drops, bass: { ...bass, pattern: '1:6 1 .:4 5:4' },
    },
    drums: { k: 'x.....x...x.....', r: '...-..-....-..-.', c: '....-.......-...' },
    sections: {
      a: {
        chords: 'Dm7 | G | Dm7 | G | Fmaj7 | C | Em7 | A7',
        lead: 'd5:3 f5:1 g5:4 a5:4 c6:4 | b5:3 a5:1 g5:4 d5:8 | d5:3 f5:1 g5:4 a5:4 d6:4 | b5:4 d6 b5 g5:8 | c6:3 a5:1 f5:4 a5:4 c6:4 | g5:3 e5:1 c5:4 e5:8 | g5:3 a5:1 b5:4 d6:4 b5:4 | a5:6 g5 e5:8',
      },
      b: {
        chords: 'Bbmaj7 | F | C | Dm7 | Bbmaj7 | F | G | A7',
        lead: 'd6:6 c6 bb5:4 f5:4 | c6:6 a5 f5:8 | g5:4 e5 g5 c6:4 g5:4 | a5:12 .:4 | d6:4 f6:4 d6 c6 bb5:4 | a5:4 c6:4 a5 g5 f5:4 | b5:4 d6 b5 g5:4 b5:4 | c#6:6 a5 e5:8',
      },
      c: { chords: 'Dm7 | C | Bbmaj7 | C | Dm7 | C | Bbmaj7 | A7sus4', lead: '.:16 | .:8 e5 g5 c6:4 | bb5:12 .:4 | .:16 | .:16 | .:8 g5 c6 e6:4 | d6:8 bb5:8 | a5:12 .:4' },
    },
  },

  // Planetas humedos: vals entre la niebla.
  bruma: {
    bpm: 96, gain: 0.72, mix: { lead: 0.64 }, meter: 12, order: ['a', 'b', 'a', 'c'], drumsAt: 2, drumVolume: 0.23, echoFeedback: 0.42,
    voices: {
      lead: { ...lead, volume: 0.32, echo: 0.42 }, harm: { ...second, pattern: '5:8 3:4' }, arp: { ...arp, pattern: '1 5 8 10 8 5' },
      sparkle: { ...sparkle, pattern: '.:4 5:4 8:4' }, drops: { ...drops, pattern: '1 . . 5 . 3 . . 8 . 5 .' }, bass: { ...bass, env: 'soft', pattern: '1:12' },
    },
    drums: { k: 'x...........', h: '....-...-...', r: '..........-.' },
    sections: {
      a: {
        chords: 'Ebmaj7 | F/Eb | Ebmaj7 | F/Eb | Cm7 | Gm7 | Abmaj7 | Bb7sus4',
        lead: 'eb5:2 f5:2 g5:4 bb5:4 | c6:8 a5:4 | bb5:4 g5:4 f5:4 | a5:8 .:4 | eb6:4 d6:4 bb5:4 | d6:8 g5:4 | c6:4 bb5:4 g5:4 | f5:8 .:4',
      },
      b: {
        chords: 'Abmaj7 | Gm7 | Fm7 | Ebmaj7 | Abmaj7 | Gm7 | Fm7 | Bb7',
        lead: 'c6:6 bb5 ab5:4 | bb5:8 g5:4 | ab5:4 g5:4 f5:4 | g5:8 .:4 | c6:4 eb6:4 g6:4 | f6:4 d6:4 bb5:4 | ab5:4 c6:4 eb6:4 | d6:8 bb5:4',
      },
      c: { chords: 'Cm7 | Gm7 | Abmaj7 | Ebmaj7 | Cm7 | Gm7 | Abmaj7 | Bb7sus4', lead: '.:12 | .:4 g5:4 bb5:4 | c6:12 | .:12 | .:12 | .:4 d6:4 f6:4 | eb6:8 c6:4 | bb5:12' },
    },
  },

  // Mapa de la galaxia: casi todo es espacio.
  galaxia: {
    bpm: 72, gain: 0.75, mix: { lead: 0.73 }, order: ['a', 'b'], echoFeedback: 0.52, echoSteps: 3,
    voices: {
      lead: { ...lead, env: 'bell', shape: { decay: 0.8, sustain: 0.25 }, echo: 0.6, volume: 0.32 },
      harm: { ...second, at: 0, volume: 0.05, pattern: '5:16' }, arp: { ...arp, unit: 1, volume: 0.045, octave: 5, echo: 0.4, pattern: '1 3 5 8 5 3 5 8 1 3 5 8 10 8 5 3' },
      bass: { ...bass, env: 'soft', pattern: '1:16' },
    },
    sections: {
      a: { chords: 'Fmaj7 | G6 | Em7 | Am7 | Fmaj7 | G6 | Em7 | Am7', lead: 'c5 d5 e5 g5:10 | .:8 b5:8 | g5:16 | .:16 | c5 d5 e5 a5:10 | .:8 d6:8 | b5:16 | .:16' },
      b: { chords: 'Dm7 | Em7 | Fmaj7 | G6 | Dm7 | Em7 | Fmaj7 | G7sus4', lead: 'a5:8 f5:8 | g5:8 b5:8 | c6:8 a5:8 | d6:16 | a5:8 c6:8 | b5:8 d6:8 | e6:8 c6:8 | d6:16' },
    },
  },
};
