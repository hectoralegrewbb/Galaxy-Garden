// Musica ambiente generativa y tranquila: arpegios pentatonicos con triangulo y un bajo suave.
const scale = [0, 2, 4, 7, 9, 12, 14, 16];
const chords = [0, 5, 9, 7]; // grados de la progresion (do, fa, la menor, sol)
const baseNote = 60;

function midiToHz(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export class Music {
  constructor(sfx) {
    this.sfx = sfx;
    this.playing = false;
    this.step = 0;
    this.timer = null;
    this.tempo = 0.36; // segundos por corchea
  }

  start() {
    if (this.playing || !this.sfx.enabled) return;
    const ctx = this.sfx.unlock();
    if (!ctx) return;
    this.playing = true;
    this.bus = ctx.createGain();
    this.bus.gain.value = 0.0001;
    this.bus.gain.exponentialRampToValueAtTime(0.32, ctx.currentTime + 3);
    this.bus.connect(this.sfx.master);
    this.nextTime = ctx.currentTime + 0.1;
    this.timer = setInterval(() => this.schedule(), 120);
  }

  stop() {
    if (!this.playing) return;
    this.playing = false;
    clearInterval(this.timer);
    const ctx = this.sfx.context;
    const bus = this.bus;
    bus.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.3);
    setTimeout(() => bus.disconnect(), 1500);
  }

  schedule() {
    const ctx = this.sfx.context;
    if (!ctx) return;
    while (this.nextTime < ctx.currentTime + 0.5) {
      this.playStep(ctx, this.step, this.nextTime);
      this.nextTime += this.tempo;
      this.step += 1;
    }
  }

  playStep(ctx, step, time) {
    const bar = Math.floor(step / 8) % chords.length;
    const root = baseNote + chords[bar];
    if (step % 8 === 0) this.note(ctx, root - 24, time, this.tempo * 7, 'triangle', 0.22);
    const pattern = [0, 2, 4, 2, 5, 4, 2, 1];
    if (Math.random() < 0.82) {
      const degree = pattern[step % 8] + (Math.random() < 0.15 ? 1 : 0);
      const midi = root + scale[degree % scale.length] - (bar === 2 ? 3 : 0);
      this.note(ctx, midi, time, this.tempo * 1.6, 'triangle', 0.09);
    }
    if (step % 16 === 12 && Math.random() < 0.6) {
      this.note(ctx, root + 24 + scale[Math.floor(Math.random() * 5)], time, this.tempo * 3, 'sine', 0.05);
    }
  }

  note(ctx, midi, time, duration, type, volume) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = midiToHz(midi);
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(volume, time + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);
    osc.connect(gain);
    gain.connect(this.bus);
    osc.start(time);
    osc.stop(time + duration + 0.05);
  }
}
