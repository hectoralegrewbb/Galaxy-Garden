// Sonido de Galaxy Garden: abre el audio en el primer toque y toca los efectos de config/sounds.js.
// Tres modos: todo, solo efectos, silencio. La musica la maneja systems/music.js.
import { sounds } from '../config/sounds.js';
import { chipKitFor } from '../audio/chipKit.js';
import { EffectSynth } from '../audio/effectSynth.js';

const storageKey = 'galaxyGarden.sound';
const modes = ['on', 'fx', 'off'];
const effectsVolume = 0.8;

export class Sfx {
  constructor() {
    this.context = null;
    this.kit = null;
    this.chordSource = () => null; // lo conecta la musica
    this.mode = this.readMode();
    this.lastPlayed = {};
  }

  readMode() {
    try {
      const saved = localStorage.getItem(storageKey);
      return modes.includes(saved) ? saved : 'on';
    } catch (error) {
      return 'on';
    }
  }

  get enabled() {
    return this.mode !== 'off';
  }

  get musicEnabled() {
    return this.mode === 'on';
  }

  unlock() {
    if (this.context) {
      if (this.context.state === 'suspended' && !document.hidden) this.context.resume().catch(() => {});
      return this.context;
    }
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    this.context = new Ctx();
    this.kit = chipKitFor(this.context);
    this.kit.effects.gain.value = effectsVolume;
    this.synth = new EffectSynth(this.kit, { chordSource: () => this.chordSource() });
    return this.context;
  }

  // Con la pestaña oculta el audio se duerme y al volver sigue donde estaba.
  sleep(hidden) {
    if (!this.context) return;
    (hidden ? this.context.suspend() : this.context.resume()).catch(() => {});
  }

  // Pasa al modo siguiente y lo devuelve.
  cycleMode() {
    this.mode = modes[(modes.indexOf(this.mode) + 1) % modes.length];
    try {
      localStorage.setItem(storageKey, this.mode);
    } catch (error) {
      // sin almacenamiento
    }
    return this.mode;
  }

  play(name) {
    if (!this.enabled || !sounds[name]) return;
    const ctx = this.unlock();
    if (!ctx) return;
    const now = ctx.currentTime;
    if (this.lastPlayed[name] && now - this.lastPlayed[name] < 0.04) return;
    this.lastPlayed[name] = now;
    this.synth.play(sounds[name]);
  }
}
