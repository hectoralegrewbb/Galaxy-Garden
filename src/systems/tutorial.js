// Pistas cortas para la primera partida. Avanzan solas cuando se hace lo que piden.
const steps = [
  { text: 'Caminá hasta la tierra arada y tocá ACCIÓN para sembrar', on: 'plant' },
  { text: 'Regá la semilla. La regadera se carga en la nave', on: 'water' },
  { text: 'Esperá que crezca. Si ves una gota, le falta agua', on: 'ripe' },
  { text: '¡Lista! Tocá ACCIÓN para cosechar', on: 'harvest' },
  { text: 'Volvé a la nave para vender la cosecha', on: 'sell' },
  { text: 'Comprá semillas y hacé revivir el planeta', on: 'buy' },
];

export class Tutorial {
  constructor(state, bus) {
    this.state = state;
    this.bus = bus;
  }

  current() {
    return steps[this.state.tutorialStep] || null;
  }

  show() {
    const step = this.current();
    this.bus.emit('hint', step ? step.text : null);
  }

  notify(eventName) {
    const step = this.current();
    if (!step || step.on !== eventName) return;
    this.state.tutorialStep += 1;
    this.show();
  }
}
