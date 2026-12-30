// Interfaz encima del juego: estado, mision, semillas, controles, menus y avisos. Cada pieza vive en src/ui.
import { drawPanel, makeText, PixelButton, uiColors } from '../ui/pixelUi.js';
import { StatusBar } from '../ui/statusBar.js';
import { MissionPill } from '../ui/missionPill.js';
import { ShipMenu } from '../ui/shipMenu.js';
import { BookPanel } from '../ui/bookPanel.js';
import { SeedDrawer } from '../ui/seedDrawer.js';
import { TouchControls } from '../ui/touchControls.js';
import { Notices } from '../ui/notices.js';
import { TravelDialog } from '../ui/travelDialog.js';
import { haptics } from '../systems/haptics.js';

// Boton de sonido: cada toque pasa al modo siguiente
const soundModes = {
  on: { icon: 'icon_soundMusic', text: 'Música y sonidos' },
  fx: { icon: 'icon_soundOn', text: 'Solo sonidos' },
  off: { icon: 'icon_soundOff', text: 'Silencio' },
};
const modeNames = { surface: null, planet: 'Vista del planeta', galaxy: 'Elegí un planeta para viajar' };

export class HudScene extends Phaser.Scene {
  constructor() {
    super('hud');
  }

  create() {
    this.ctx = this.registry.get('ctx');
    this.state = this.ctx.state;
    this.bus = this.ctx.bus;
    this.status = new StatusBar(this, this.ctx);
    const dark = { fill: uiColors.panelLight, dark: uiColors.panel };
    this.buttons = [
      new PixelButton(this, { width: 22, height: 21, icon: 'icon_book', ...dark, onPress: () => this.book.toggle() }),
      new PixelButton(this, { width: 22, height: 21, icon: soundModes[this.ctx.sfx.mode].icon, ...dark, onPress: () => this.toggleSound() }),
      new PixelButton(this, { width: 22, height: 21, icon: 'icon_minus', onPress: () => this.bus.emit('cmd:zoom', 1) }),
      new PixelButton(this, { width: 22, height: 21, icon: 'icon_plus', onPress: () => this.bus.emit('cmd:zoom', -1) }),
    ];
    [this.bookBtn, this.soundBtn, this.zoomOutBtn, this.zoomInBtn] = this.buttons;
    const keyText = makeText(this, 6, 3, 'A/D mover\nW saltar\nESPACIO usar\nTAB vista\nF semillas\nL cuaderno');
    const keyPanel = this.add.graphics();
    this.keyHintHeight = keyText.height + 8;
    drawPanel(keyPanel, 0, 0, keyText.width + 12, this.keyHintHeight, uiColors.panel, { light: uiColors.panelLight });
    this.keyHint = this.add.container(0, 0, [keyPanel, keyText]);

    this.pill = new MissionPill(this, this.ctx, (tab) => this.book.toggle(tab));
    this.drawer = new SeedDrawer(this, this.ctx);
    this.controls = new TouchControls(this, this.ctx);
    this.notices = new Notices(this, this.ctx);
    this.shipMenu = new ShipMenu(this, this.ctx);
    this.travelDialog = new TravelDialog(this, this.ctx);
    this.book = new BookPanel(this, this.ctx);

    this.bindBus();
    this.bindInput();
    this.scale.on('resize', this.layout, this);
    this.events.once('shutdown', () => this.scale.off('resize', this.layout, this));
    this.setMode('surface');
    this.layout();
    this.time.delayedCall(16000, () => this.tweens.add({ targets: this.keyHint, alpha: 0, duration: 800 }));
  }

  bindInput() {
    this.input.on('pointerdown', (pointer, over) => this.onPointer(pointer, over));
    // mantener apretado el suelo: el granjero sigue al dedo mientras lo arrastras
    this.worldPointer = null;
    this.input.on('pointermove', (pointer) => {
      if (pointer !== this.worldPointer || !pointer.isDown || this.ctx.menuOpen) return;
      if (pointer.moveTime - this.lastWorldTap < 50) return;
      this.lastWorldTap = pointer.moveTime;
      this.bus.emit('cmd:worldTap', pointer.x, pointer.y);
    });
    this.input.on('pointerup', (pointer) => {
      if (pointer === this.worldPointer) this.worldPointer = null;
    });
    this.input.keyboard.on('keydown', (event) => {
      this.shipMenu.handleKey(event.code);
      this.travelDialog.handleKey(event.code);
      if (this.book.isOpen()) this.book.handleKey(event.code);
      else if (event.code === 'KeyL') this.book.toggle();
      if (event.code === 'KeyF' && !this.ctx.menuOpen) this.drawer.toggle();
    });
  }

  bindBus() {
    const on = (name, fn) => {
      this.bus.on(name, fn, this);
      this.events.once('shutdown', () => this.bus.off(name, fn, this));
    };
    on('openShip', () => this.shipMenu.open());
    on('openBook', () => this.book.open());
    on('askTravel', (id) => this.travelDialog.open(id));
    ['selection', 'shop:bought', 'unlock', 'book:changed', 'book:read'].forEach((name) => on(name, () => this.drawer.refresh()));
    on('mode', (mode) => this.setMode(mode));
    on('achievement', (item) => this.celebrate(item));
    on('book:letter', () => this.nudgeBook('Llegó una carta: está en el buzón'));
    on('book:letterReady', () => this.nudgeBook());
    on('book:order', () => this.nudgeBook());
  }

  onPointer(pointer, over) {
    if (!this.controls.touchMode && pointer.wasTouch) this.controls.setTouchMode(true);
    this.ctx.sfx.unlock();
    this.ctx.music.start();
    if (over.length || this.ctx.menuOpen) return;
    if ([this.drawer, this.controls, this.pill].some((piece) => piece.contains(pointer.x, pointer.y))) return;
    if (this.mode !== 'galaxy') {
      this.worldPointer = pointer;
      this.lastWorldTap = pointer.downTime;
    }
    this.bus.emit('cmd:worldTap', pointer.x, pointer.y);
  }

  // El libro salta cuando hay algo nuevo
  nudgeBook(text) {
    if (text && !this.ctx.menuOpen) this.bus.emit('toast', text);
    const { container } = this.bookBtn;
    this.tweens.killTweensOf(container);
    this.tweens.add({ targets: container, y: { from: 3, to: 0 }, duration: 110, yoyo: true, repeat: 3, onComplete: () => container.setY(3) });
  }

  // Logro conseguido: cartel dorado, sonido, vibracion y monedas que vuelan al contador
  celebrate(item) {
    this.ctx.sfx.play('unlock');
    this.ctx.sfx.play('coin');
    haptics.play('unlock');
    this.bus.emit('unlock', '¡Logro! ' + item.name + '  +$' + item.reward);
    this.bus.emit('coinBurst', item.reward, false);
    if (this.book.isOpen() && this.book.tab === 'goals') this.book.build();
    this.nudgeBook();
  }

  toggleSound() {
    const mode = this.ctx.sfx.cycleMode();
    this.soundBtn.setIcon(soundModes[mode].icon);
    this.bus.emit('toast', soundModes[mode].text);
    if (mode === 'on') this.ctx.music.start();
    else this.ctx.music.stop();
    this.ctx.sfx.play('click');
  }

  setMode(mode) {
    this.mode = mode;
    this.notices.setHintAllowed(mode === 'surface');
    this.notices.setMode(mode);
    if (modeNames[mode]) this.bus.emit('toast', modeNames[mode]);
  }

  layout() {
    const { width, height } = this.scale.gameSize;
    this.width = width;
    this.height = height;
    const portrait = height > width;
    this.buttons.forEach((b, i) => b.setPosition(width - 3 - (4 - i) * 23, 3));
    const bottom = this.status.layout(width, height);
    this.pill.layout(width, height, bottom);
    this.drawer.layout(width, height);
    this.controls.layout(width, height);
    this.keyHint.setPosition(3, height - this.keyHintHeight - 5).setVisible(!portrait && !this.controls.touchMode);
    this.notices.layout(width, height, portrait ? bottom + 36 : 62);
  }

  update(time, deltaMs) {
    const { frame } = this.ctx;
    this.status.update(frame);
    this.refreshSeeds();
    this.pill.allowed = this.mode === 'surface' && !this.notices.hintVisible();
    this.pill.update();
    this.controls.update(frame, this.mode === 'galaxy');
    this.zoomOutBtn.setEnabled(this.mode !== 'galaxy');
    this.zoomInBtn.setEnabled(this.mode !== 'surface');
    this.drawer.container.setVisible(this.mode === 'surface' && !this.ctx.menuOpen);
    this.notices.update(deltaMs / 1000);
  }

  // Los robots tambien gastan semillas: se mira en cada cuadro, se redibuja solo si cambio
  refreshSeeds() {
    const key = JSON.stringify(this.state.seeds) + this.state.selectedCrop;
    if (key === this.seedKey) return;
    this.seedKey = key;
    this.drawer.refresh();
  }

  get moneyIcon() {
    return this.status.moneyIcon;
  }

  get basketIcon() {
    return this.status.basketIcon;
  }
}
