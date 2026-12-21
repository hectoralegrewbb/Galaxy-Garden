// Sonidos sinteticos con WebAudio (sin archivos), suaves y redonditos.
const storageKey = 'galaxyGarden.sound';

const presets = {
  step: [{ type: 'triangle', from: 180, to: 140, duration: 0.03, volume: 0.12 }],
  jump: [{ type: 'square', from: 300, to: 520, duration: 0.09, volume: 0.18 }],
  land: [{ type: 'triangle', from: 140, to: 80, duration: 0.06, volume: 0.25 }],
  plant: [
    { type: 'triangle', from: 260, to: 200, duration: 0.06, volume: 0.35 },
    { type: 'square', from: 620, to: 780, duration: 0.06, delay: 0.06, volume: 0.15 },
  ],
  water: [
    { noise: true, duration: 0.25, volume: 0.25, filter: 2400 },
    { type: 'sine', from: 900, to: 1300, duration: 0.08, delay: 0.05, volume: 0.12 },
    { type: 'sine', from: 1100, to: 1500, duration: 0.08, delay: 0.14, volume: 0.1 },
  ],
  refill: [
    { type: 'sine', from: 400, to: 900, duration: 0.25, volume: 0.2 },
    { noise: true, duration: 0.2, volume: 0.12, filter: 1500 },
  ],
  harvest: [
    { type: 'square', from: 523, duration: 0.06, volume: 0.2 },
    { type: 'square', from: 659, duration: 0.06, delay: 0.06, volume: 0.2 },
    { type: 'square', from: 784, duration: 0.1, delay: 0.12, volume: 0.2 },
  ],
  coin: [
    { type: 'square', from: 988, duration: 0.05, volume: 0.16 },
    { type: 'square', from: 1319, duration: 0.09, delay: 0.05, volume: 0.16 },
  ],
  sell: [
    { type: 'square', from: 784, duration: 0.07, volume: 0.18 },
    { type: 'square', from: 988, duration: 0.07, delay: 0.07, volume: 0.18 },
    { type: 'square', from: 1175, duration: 0.07, delay: 0.14, volume: 0.18 },
    { type: 'square', from: 1568, duration: 0.18, delay: 0.21, volume: 0.18 },
  ],
  buy: [
    { type: 'triangle', from: 660, duration: 0.06, volume: 0.3 },
    { type: 'triangle', from: 990, duration: 0.1, delay: 0.06, volume: 0.3 },
  ],
  denied: [
    { type: 'triangle', from: 220, duration: 0.07, volume: 0.3 },
    { type: 'triangle', from: 165, duration: 0.1, delay: 0.08, volume: 0.3 },
  ],
  grow: [{ type: 'sine', from: 700, to: 1050, duration: 0.12, volume: 0.1 }],
  ripe: [
    { type: 'sine', from: 1047, duration: 0.08, volume: 0.12 },
    { type: 'sine', from: 1568, duration: 0.14, delay: 0.08, volume: 0.12 },
  ],
  wilt: [{ type: 'triangle', from: 420, to: 260, duration: 0.25, volume: 0.15 }],
  click: [{ type: 'square', from: 880, duration: 0.03, volume: 0.12 }],
  zoomIn: [{ type: 'sine', from: 300, to: 700, duration: 0.18, volume: 0.15 }],
  zoomOut: [{ type: 'sine', from: 700, to: 300, duration: 0.18, volume: 0.15 }],
  unlock: [
    { type: 'triangle', from: 523, duration: 0.1, volume: 0.25 },
    { type: 'triangle', from: 659, duration: 0.1, delay: 0.1, volume: 0.25 },
    { type: 'triangle', from: 784, duration: 0.1, delay: 0.2, volume: 0.25 },
    { type: 'triangle', from: 1047, duration: 0.3, delay: 0.3, volume: 0.25 },
  ],
  forecast: [
    { type: 'sine', from: 660, duration: 0.12, volume: 0.15 },
    { type: 'sine', from: 880, duration: 0.18, delay: 0.14, volume: 0.15 },
  ],
  rainStart: [
    { noise: true, duration: 0.8, volume: 0.2, filter: 1800 },
    { type: 'sine', from: 523, to: 784, duration: 0.4, delay: 0.1, volume: 0.12 },
  ],
  rainTick: [{ noise: true, duration: 0.35, volume: 0.06, filter: 2600 }],
  dustStart: [{ noise: true, duration: 1.1, volume: 0.25, filter: 700 }],
  launch: [
    { noise: true, duration: 0.9, volume: 0.3, filter: 900 },
    { type: 'sawtooth', from: 80, to: 300, duration: 0.9, volume: 0.12 },
  ],
};

export class Sfx {
  constructor() {
    this.context = null;
    this.enabled = this.readSetting();
    this.lastPlayed = {};
  }

  readSetting() {
    try {
      return localStorage.getItem(storageKey) !== 'off';
    } catch (error) {
      return true;
    }
  }

  unlock() {
    if (this.context) {
      if (this.context.state === 'suspended') this.context.resume();
      return this.context;
    }
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    this.context = new Ctx();
    this.master = this.context.createGain();
    this.master.gain.value = 0.7;
    this.master.connect(this.context.destination);
    return this.context;
  }

  toggle() {
    this.enabled = !this.enabled;
    try {
      localStorage.setItem(storageKey, this.enabled ? 'on' : 'off');
    } catch (error) {
      // sin almacenamiento
    }
    return this.enabled;
  }

  play(name) {
    if (!this.enabled || !presets[name]) return;
    const ctx = this.unlock();
    if (!ctx) return;
    const now = ctx.currentTime;
    if (this.lastPlayed[name] && now - this.lastPlayed[name] < 0.04) return;
    this.lastPlayed[name] = now;
    for (const part of presets[name]) this.playPart(ctx, part, now + (part.delay || 0));
  }

  playPart(ctx, part, start) {
    const gain = ctx.createGain();
    const end = start + part.duration;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(part.volume, start + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, end);
    let source;
    if (part.noise) {
      const length = Math.ceil(ctx.sampleRate * part.duration);
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
      source = ctx.createBufferSource();
      source.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = part.filter || 3000;
      source.connect(filter);
      filter.connect(gain);
    } else {
      source = ctx.createOscillator();
      source.type = part.type;
      source.frequency.setValueAtTime(part.from, start);
      if (part.to) source.frequency.exponentialRampToValueAtTime(part.to, end);
      source.connect(gain);
    }
    gain.connect(this.master);
    source.start(start);
    source.stop(end + 0.02);
  }
}
