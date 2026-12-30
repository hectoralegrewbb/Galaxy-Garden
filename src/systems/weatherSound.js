// Clima de fondo: un ruido filtrado continuo que sube y baja con la intensidad del clima.
const beds = {
  rain: { noise: 'noise', type: 'bandpass', frequency: 2300, q: 0.4, volume: 0.075 },
  wind: { noise: 'noise', type: 'bandpass', frequency: 700, q: 0.9, volume: 0.1, sway: 320 },
  snow: { noise: 'noise', type: 'lowpass', frequency: 420, q: 0.3, volume: 0.05 },
  dust: { noise: 'brown', type: 'bandpass', frequency: 480, q: 0.6, volume: 0.75, sway: 220 },
};

export class WeatherSound {
  constructor(kit) {
    this.kit = kit;
    this.running = {};
  }

  start(kind) {
    const { context } = this.kit;
    const spec = beds[kind];
    const source = context.createBufferSource();
    source.buffer = this.kit[spec.noise];
    source.loop = true;
    const filter = context.createBiquadFilter();
    filter.type = spec.type;
    filter.frequency.value = spec.frequency;
    filter.Q.value = spec.q;
    const gain = context.createGain();
    gain.gain.value = 0;
    source.connect(filter).connect(gain).connect(this.kit.ambience);
    source.start();
    const nodes = [source];
    if (spec.sway) { // rafagas: el filtro va y viene despacio
      const sway = context.createOscillator();
      const depth = context.createGain();
      sway.frequency.value = 0.17;
      depth.gain.value = spec.sway;
      sway.connect(depth).connect(filter.frequency);
      sway.start();
      nodes.push(sway);
    }
    return { gain, nodes, volume: 0 };
  }

  // kind: 'rain', 'dust', 'wind', 'snow' u otro (silencio). amount: 0..1
  follow(kind, amount) {
    const now = this.kit.context.currentTime;
    for (const id of Object.keys(beds)) {
      const target = id === kind ? amount * beds[id].volume : 0;
      let bed = this.running[id];
      if (!bed && target <= 0) continue;
      if (!bed) bed = this.running[id] = this.start(id);
      if (Math.abs(target - bed.volume) < 0.002 && target > 0) continue;
      if (target === 0) {
        bed.gain.gain.setTargetAtTime(0, now, 0.4);
        bed.nodes.forEach((node) => node.stop(now + 2.5));
        delete this.running[id];
        continue;
      }
      bed.volume = target;
      bed.gain.gain.setTargetAtTime(target, now, 0.3);
    }
  }
}
