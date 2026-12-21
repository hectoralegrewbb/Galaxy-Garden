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
    const goingOut = viewModes.indexOf(mode) > viewModes.indexOf(this.mode);
    const from = this.layers[this.mode];
    const to = this.layers[mode];
    this.busy = true;
    this.mode = mode;
    const fromDisplay = from.display();
    const toDisplay = to.display();
    const fromScale = fromDisplay.scaleX;
    const toScale = toDisplay.scaleX;
    to.setVisible(true);
    toDisplay.setAlpha(0).setScale(toScale * (goingOut ? 1.6 : 0.55));
    this.scene.tweens.add({ targets: fromDisplay, alpha: 0, scale: fromScale * (goingOut ? 0.55 : 1.6), duration: 260, ease: 'Quad.In' });
    this.scene.tweens.add({
      targets: toDisplay,
      alpha: 1,
      scale: toScale,
      duration: 300,
      delay: 120,
      ease: 'Back.Out',
      onComplete: () => {
        from.setVisible(false);
        fromDisplay.setAlpha(1).setScale(fromScale);
        this.busy = false;
        if (onDone) onDone();
      },
    });
    return true;
  }
}
