// Controles en pantalla: flechas (mantener), saltar y el boton grande de accion con su icono.
import { PixelButton, makeText, uiColors } from './pixelUi.js';
import { actionLabels } from '../model/actionResolver.js';
import { palette } from '../art/palette.js';

export class TouchControls {
  constructor(scene, ctx) {
    this.scene = scene;
    this.ctx = ctx;
    const c = ctx.controls;
    const hold = (key) => ({ onDown: () => (c[key] = true), onUp: () => (c[key] = false) });
    this.left = new PixelButton(scene, { width: 30, height: 28, icon: 'bigLeft', ...hold('left') });
    this.right = new PixelButton(scene, { width: 30, height: 28, icon: 'bigRight', ...hold('right') });
    this.jump = new PixelButton(scene, {
      width: 24,
      height: 22,
      icon: 'bigUp',
      fill: uiColors.yellow,
      dark: uiColors.yellowDark,
      fireOnDown: true,
      onPress: () => ctx.bus.emit('cmd:jump'),
    });
    this.action = new PixelButton(scene, {
      width: 36,
      height: 34,
      icon: 'bigHand',
      fill: uiColors.green,
      dark: uiColors.greenDark,
      fireOnDown: true,
      onPress: () => ctx.bus.emit('cmd:action'),
    });
    this.label = makeText(scene, 0, 0, '', { size: 8, color: palette.w }).setOrigin(1, 0);
    this.items = [this.left, this.right, this.jump, this.action];
    this.items.forEach((b) => b.container.setDepth(30));
    this.label.setDepth(30);
    this.touchMode = /[?&]touch/.test(window.location.search) || Boolean(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
    this.lastKind = null;
  }

  setTouchMode(on) {
    this.touchMode = on;
    this.layout(this.width, this.height);
  }

  layout(width, height) {
    this.width = width;
    this.height = height;
    const bottom = height - 6;
    this.left.setPosition(6, bottom - 28);
    this.right.setPosition(40, bottom - 28);
    this.action.setPosition(width - 6 - 36, bottom - 34 - 10);
    this.jump.setPosition(width - 6 - 36 - 28, bottom - 22 - 4);
    this.label.setPosition(width - 5, bottom - 34 - 10 - 12);
    this.left.setVisible(this.touchMode);
    this.right.setVisible(this.touchMode);
    this.jump.setVisible(this.touchMode);
  }

  // Altura que ocupan los controles abajo (para acomodar el menu de semillas)
  reservedBottom() {
    return 8;
  }

  update(frame, modeIsGalaxy) {
    const action = frame?.action || { kind: 'none' };
    const usable = !modeIsGalaxy && !['none', 'growing'].includes(action.kind);
    this.action.setVisible(!modeIsGalaxy);
    this.jump.setVisible(this.touchMode && !modeIsGalaxy);
    this.left.setVisible(this.touchMode && !modeIsGalaxy);
    this.right.setVisible(this.touchMode && !modeIsGalaxy);
    this.label.setVisible(!modeIsGalaxy);
    if (action.kind !== this.lastKind) {
      this.lastKind = action.kind;
      this.action.setIcon(action.bigIcon || 'bigHand');
      this.action.setEnabled(usable);
      this.label.setText(actionLabels[action.kind] || '');
      if (usable) {
        this.scene.tweens.add({ targets: this.action.container, scale: { from: 1.08, to: 1 }, duration: 180 });
      }
    }
  }

  contains(x, y) {
    return this.items.some((b) => {
      const c = b.container;
      return c.visible && x >= c.x - 3 && x <= c.x + b.width + 3 && y >= c.y - 3 && y <= c.y + b.height + 3;
    });
  }
}
