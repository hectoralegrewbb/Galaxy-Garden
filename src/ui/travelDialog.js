// Pregunta antes de viajar a otro planeta (usa un combustible).
import { planets } from '../config/planets.js';
import { palette } from '../art/palette.js';
import { drawPanel, makeText, PixelButton, uiColors } from './pixelUi.js';

export class TravelDialog {
  constructor(scene, ctx) {
    this.scene = scene;
    this.ctx = ctx;
    this.container = scene.add.container(0, 0).setDepth(100).setVisible(false);
  }

  open(planetId) {
    const scene = this.scene;
    const { width, height } = scene.scale.gameSize;
    const fuel = this.ctx.state.fuel;
    const name = planets[planetId].name;
    this.container.removeAll(true);
    this.ctx.menuOpen = true;
    const dim = scene.add.rectangle(0, 0, width, height, 0x0d0a1c, 0.55).setOrigin(0).setInteractive();
    dim.on('pointerdown', () => this.close());
    const w = Math.min(width - 16, 236);
    const h = 74;
    const x = Math.round((width - w) / 2);
    const y = Math.round((height - h) / 2);
    const g = scene.add.graphics();
    drawPanel(g, x, y, w, h, uiColors.panel, { light: uiColors.panelLight });
    const title = makeText(scene, x + w / 2, y + 8, '¿Viajar a ' + name + '?', { color: palette.y }).setOrigin(0.5, 0);
    const detail = makeText(scene, x + w / 2, y + 22, fuel > 0 ? 'Gasta 1 combustible. Tenés ' + fuel : 'Necesitás combustible: se compra en la nave', {
      color: fuel > 0 ? palette.w : palette.e,
      wrap: w - 12,
      align: 'center',
    }).setOrigin(0.5, 0);
    this.container.add([dim, g, title, detail]);
    const go = new PixelButton(scene, {
      width: 78,
      height: 18,
      text: 'Viajar',
      icon: 'icon_fuel',
      fill: uiColors.green,
      dark: uiColors.greenDark,
      onPress: () => {
        this.close(true);
        this.ctx.bus.emit('cmd:travel', planetId);
      },
    });
    go.setEnabled(fuel > 0);
    const cancel = new PixelButton(scene, { width: 78, height: 18, text: 'Ahora no', fill: uiColors.grey, dark: uiColors.greyDark, onPress: () => this.close() });
    go.setPosition(x + w / 2 - 82, y + h - 24);
    cancel.setPosition(x + w / 2 + 4, y + h - 24);
    this.container.add([go.container, cancel.container]);
    this.container.setVisible(true);
    this.ctx.sfx.play('click');
    this.goButton = go;
    this.openedAt = scene.time.now;
  }

  handleKey(code) {
    if (!this.container.visible || this.scene.time.now - this.openedAt < 200) return;
    if (code === 'Escape') this.close();
    if ((code === 'Enter' || code === 'Space') && this.goButton.enabled) this.goButton.options.onPress();
  }

  close(silent = false) {
    if (!silent) this.ctx.sfx.play('click');
    this.container.setVisible(false);
    this.container.removeAll(true);
    this.ctx.menuOpen = false;
  }
}
