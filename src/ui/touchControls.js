// Controles en pantalla: un pad de flechas que sigue al dedo (se puede deslizar de una a otra
// sin levantarlo), saltar (corto o largo segun cuanto se mantenga) y el boton grande de accion.
import { haptics } from '../systems/haptics.js';
import { PixelButton, makeText, uiColors } from './pixelUi.js';
import { actionLabels } from '../model/actionResolver.js';
import { palette } from '../art/palette.js';

export class TouchControls {
  constructor(scene, ctx) {
    this.scene = scene;
    this.ctx = ctx;
    this.left = new PixelButton(scene, { width: 38, height: 34, icon: 'bigLeft' });
    this.right = new PixelButton(scene, { width: 38, height: 34, icon: 'bigRight' });
    // las flechas solo se dibujan: el pad de abajo recibe el dedo
    [this.left, this.right].forEach((b) => b.zone.disableInteractive());
    this.pad = scene.add.zone(0, 0, 10, 10).setOrigin(0).setInteractive().setDepth(31);
    this.padPointer = null;
    this.pad.on('pointerdown', (pointer) => {
      this.padPointer = pointer;
      this.steer(pointer.x);
    });
    scene.input.on('pointermove', (pointer) => {
      if (pointer === this.padPointer) this.steer(pointer.x);
    });
    const letGo = (pointer) => {
      if (pointer === this.padPointer) this.stopSteer();
    };
    scene.input.on('pointerup', letGo);
    scene.input.on('pointerupoutside', letGo);
    scene.game.events.on('blur', () => this.stopSteer());
    this.jump = new PixelButton(scene, {
      width: 28,
      height: 27,
      icon: 'bigUp',
      fill: uiColors.yellow,
      dark: uiColors.yellowDark,
      fireOnDown: true,
      onPress: () => ctx.bus.emit('cmd:jump'),
      onUp: () => ctx.bus.emit('cmd:jumpRelease'),
    });
    this.action = new PixelButton(scene, {
      width: 42,
      height: 42,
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

  // El lado del pad donde esta el dedo decide la direccion; en el medio mantiene la ultima
  steer(x) {
    const mid = this.right.container.x - 1;
    const c = this.ctx.controls;
    let dir = c.moveDir;
    if (x < mid - 3) dir = -1;
    else if (x > mid + 3) dir = 1;
    else if (!dir) dir = x < mid ? -1 : 1;
    if (dir !== c.moveDir) haptics.play('move');
    this.setDir(dir);
  }

  stopSteer() {
    this.padPointer = null;
    this.setDir(0);
  }

  setDir(dir) {
    this.ctx.controls.moveDir = dir;
    this.showDown(this.left, dir < 0);
    this.showDown(this.right, dir > 0);
  }

  // la flecha apretada se hunde y se aclara para que se note bajo el dedo
  showDown(button, down) {
    if (button.down === down) return;
    button.down = down;
    button.setColors(down ? uiColors.cream : uiColors.button, down ? uiColors.button : uiColors.buttonDark);
  }

  setTouchMode(on) {
    this.touchMode = on;
    this.layout(this.width, this.height);
  }

  layout(width, height) {
    this.width = width;
    this.height = height;
    const bottom = height - 6;
    this.left.setPosition(4, bottom - 34);
    this.right.setPosition(44, bottom - 34);
    // el pad es mas grande que las flechas: hasta el borde y un poco arriba
    this.pad.setPosition(0, bottom - 34 - 14).setSize(44 + 38 + 12, height - (bottom - 34 - 14));
    this.pad.input.hitArea.setSize(this.pad.width, this.pad.height);
    this.action.setPosition(width - 5 - 42, bottom - 42 - 6);
    this.jump.setPosition(width - 5 - 42 - 31, bottom - 27 - 1);
    this.label.setPosition(width - 6, bottom - 42 - 6 - 14);
    this.left.setVisible(this.touchMode);
    this.right.setVisible(this.touchMode);
    this.jump.setVisible(this.touchMode);
  }

  update(frame, modeIsGalaxy) {
    const action = frame?.action || { kind: 'none' };
    const usable = !modeIsGalaxy && !['none', 'growing'].includes(action.kind);
    this.action.setVisible(!modeIsGalaxy);
    this.jump.setVisible(this.touchMode && !modeIsGalaxy);
    const padOn = this.touchMode && !modeIsGalaxy;
    this.left.setVisible(padOn);
    this.right.setVisible(padOn);
    if (this.pad.input.enabled !== padOn) {
      if (padOn) this.pad.setInteractive();
      else {
        this.pad.disableInteractive();
        this.stopSteer();
      }
    }
    this.label.setVisible(!modeIsGalaxy);
    if (action.kind !== this.lastKind) {
      this.lastKind = action.kind;
      this.action.setIcon(action.bigIcon || 'bigHand');
      this.action.setEnabled(usable);
      this.label.setText(actionLabels[action.kind] || '');
      if (usable) {
        const y = this.height - 6 - 48;
        this.scene.tweens.killTweensOf(this.action.container);
        this.action.container.setY(y - 3);
        this.scene.tweens.add({ targets: this.action.container, y, duration: 160, ease: 'Back.Out' });
      }
    }
  }

  contains(x, y) {
    const p = this.pad;
    if (p.input?.enabled && x >= p.x && x <= p.x + p.width && y >= p.y && y <= p.y + p.height) return true;
    return this.items.some((b) => {
      const c = b.container;
      return c.visible && x >= c.x - 3 && x <= c.x + b.width + 3 && y >= c.y - 3 && y <= c.y + b.height + 3;
    });
  }
}
