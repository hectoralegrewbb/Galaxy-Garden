// Las tres vistas de tu boceto: superficie > planeta > galaxia. Cambia con un acercamiento corto.
export const viewModes = ['surface', 'planet', 'galaxy'];

export class ViewController {
  constructor(scene, layers) {
    this.scene = scene;
    this.layers = layers; // { surface, planet, galaxy } con setVisible y un objeto "display" para animar
    this.mode = 'surface';
    this.busy = false;
    this.apply();
  }

  apply() {
    for (const mode of viewModes) this.layers[mode].setVisible(mode === this.mode);
  }

  canZoomOut() {
    return viewModes.indexOf(this.mode) < viewModes.length - 1;
  }

  canZoomIn() {
    return viewModes.indexOf(this.mode) > 0;
  }

  zoomOut() {
    if (!this.canZoomOut()) return false;
    return this.setMode(viewModes[viewModes.indexOf(this.mode) + 1]);
  }

  zoomIn() {
    if (!this.canZoomIn()) return false;
    return this.setMode(viewModes[viewModes.indexOf(this.mode) - 1]);
  }

  setMode(mode, onDone) {
    if (this.busy || mode === this.mode) return false;
    const from = this.layers[this.mode];
    const to = this.layers[mode];
    this.busy = true;
    this.mode = mode;
    to.setVisible(true);
    // fundido cruzado, sin escalar: los pixeles nunca cambian de tamaño
    const tween = (layer, start, end, delay, onComplete) => this.scene.tweens.add({ targets: layer.display().setAlpha(start), alpha: end, duration: 240, delay, onComplete });
    tween(from, 1, 0, 0);
    tween(to, 0, 1, 90, () => {
      from.setVisible(false);
      from.display().setAlpha(1);
      this.busy = false;
      if (onDone) onDone();
    });
    return true;
  }
}
