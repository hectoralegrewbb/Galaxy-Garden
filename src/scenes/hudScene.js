// Interfaz encima del juego: plata, agua, cosecha, vida del planeta, zoom, semillas, controles y avisos.
import { planets } from '../config/planets.js';
import { palette } from '../art/palette.js';
import { basketCount, planetLife, currentPlanetState } from '../model/gameState.js';
import { drawPanel, makeText, PixelButton, uiColors } from '../ui/pixelUi.js';
import { ShipMenu } from '../ui/shipMenu.js';
import { SeedDrawer } from '../ui/seedDrawer.js';
import { TouchControls } from '../ui/touchControls.js';
import { Notices } from '../ui/notices.js';
import { TravelDialog } from '../ui/travelDialog.js';
import { GoalsPanel } from '../ui/goalsPanel.js';
import { haptics } from '../systems/haptics.js';

// Boton de sonido: cada toque pasa al modo siguiente
const soundModes = {
  on: { icon: 'icon_soundMusic', text: 'Música y sonidos' },
  fx: { icon: 'icon_soundOn', text: 'Solo sonidos' },
  off: { icon: 'icon_soundOff', text: 'Silencio' },
};

export class HudScene extends Phaser.Scene {
  constructor() {
    super('hud');
  }

  create() {
    this.ctx = this.registry.get('ctx');
    this.state = this.ctx.state;
    this.bus = this.ctx.bus;
    this.statsGraphics = this.add.graphics();
    this.moneyIcon = this.add.image(0, 0, 'icon_coin');
    this.moneyText = makeText(this, 0, 0, '', { color: palette.Y });
    this.basketIcon = this.add.image(0, 0, 'icon_basket');
    this.basketText = makeText(this, 0, 0, '');
    this.drops = Array.from({ length: 10 }, () => this.add.image(0, 0, 'icon_drop'));
    this.lifeGraphics = this.add.graphics();
    this.planetName = makeText(this, 0, 0, '', { color: palette.w });
    this.lifeText = makeText(this, 0, 0, '', { color: palette.l });
    this.leaf = this.add.image(0, 0, 'icon_leaf');
    this.weatherIcon = this.add.image(0, 0, 'icon_sun');
    this.weatherText = makeText(this, 0, 0, '', { color: palette.b });
    this.zoomOutBtn = new PixelButton(this, { width: 20, height: 19, text: '-', onPress: () => this.bus.emit('cmd:zoom', 1) });
    this.zoomInBtn = new PixelButton(this, { width: 20, height: 19, text: '+', onPress: () => this.bus.emit('cmd:zoom', -1) });
    this.soundBtn = new PixelButton(this, {
      width: 20,
      height: 19,
      icon: soundModes[this.ctx.sfx.mode].icon,
      fill: uiColors.panelLight,
      dark: uiColors.panel,
      onPress: () => this.toggleSound(),
    });
    this.goalsBtn = new PixelButton(this, {
      width: 20,
      height: 19,
      icon: 'icon_trophy',
      fill: uiColors.panelLight,
      dark: uiColors.panel,
      onPress: () => this.goals.toggle(),
    });
    this.modeText = makeText(this, 0, 0, '', { color: palette.u });
    this.keyHint = makeText(this, 0, 0, 'A/D mover\nW saltar\nESPACIO usar\nTAB vista\nF semillas\nL logros', { color: palette.S, shadow: false, lineSpacing: 3 });

    this.drawer = new SeedDrawer(this, this.ctx);
    this.controls = new TouchControls(this, this.ctx);
    this.notices = new Notices(this, this.ctx);
    this.shipMenu = new ShipMenu(this, this.ctx);
    this.travelDialog = new TravelDialog(this, this.ctx);
    this.goals = new GoalsPanel(this, this.ctx);

    this.bindBus();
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
      if (this.goals.isOpen()) this.goals.handleKey(event.code);
      else if (event.code === 'KeyL') this.goals.toggle();
      if (event.code === 'KeyF' && !this.ctx.menuOpen) this.drawer.toggle();
    });
    this.scale.on('resize', this.layout, this);
    this.events.once('shutdown', () => this.scale.off('resize', this.layout, this));
    this.layout();
    this.refreshStats();
    this.setMode('surface');
    this.time.delayedCall(16000, () => this.tweens.add({ targets: this.keyHint, alpha: 0, duration: 800 }));
  }

  bindBus() {
    const on = (name, fn) => {
      this.bus.on(name, fn, this);
      this.events.once('shutdown', () => this.bus.off(name, fn, this));
    };
    on('openShip', () => this.shipMenu.open());
    on('askTravel', (id) => this.travelDialog.open(id));
    on('selection', () => this.drawer.refresh());
    on('money', () => this.refreshStats());
    on('mode', (mode) => this.setMode(mode));
    on('shop:bought', () => this.drawer.refresh());
    on('unlock', () => this.drawer.refresh());
    on('achievement', (item) => this.celebrate(item));
  }

  onPointer(pointer, over) {
    if (!this.controls.touchMode && pointer.wasTouch) this.controls.setTouchMode(true);
    this.ctx.sfx.unlock();
    this.ctx.music.start();
    if (over.length || this.ctx.menuOpen) return;
    if (this.drawer.contains(pointer.x, pointer.y) || this.controls.contains(pointer.x, pointer.y)) return;
    if (this.mode !== 'galaxy') {
      this.worldPointer = pointer;
      this.lastWorldTap = pointer.downTime;
    }
    this.bus.emit('cmd:worldTap', pointer.x, pointer.y);
  }

  // Logro conseguido: cartel dorado, sonido, vibracion y monedas que vuelan al contador
  celebrate(item) {
    this.ctx.sfx.play('unlock');
    this.ctx.sfx.play('coin');
    haptics.play('unlock');
    this.bus.emit('unlock', '¡Logro! ' + item.name + '  +$' + item.reward);
    this.bus.emit('coinBurst', item.reward, false);
    if (this.goals.isOpen()) this.goals.build();
    this.tweens.add({ targets: this.goalsBtn.container, y: '-=3', duration: 120, yoyo: true, repeat: 2 });
    this.refreshStats();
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
    const names = { surface: 'SUPERFICIE', planet: 'PLANETA', galaxy: 'GALAXIA' };
    this.modeText.setText(names[mode] || '');
    this.modeText.setX(this.width - 4 - this.modeText.width);
    this.notices.setHintAllowed(mode === 'surface');
    this.notices.setMode(mode);
    if (mode === 'galaxy') this.bus.emit('toast', 'Elegí un planeta para viajar');
  }

  layout() {
    const { width, height } = this.scale.gameSize;
    this.width = width;
    this.height = height;
    const portrait = height > width;
    // estadisticas arriba a la izquierda
    const g = this.statsGraphics;
    g.clear();
    drawPanel(g, 3, 3, 92, 31, uiColors.panel, { light: uiColors.panelLight });
    this.moneyIcon.setPosition(11, 11);
    this.moneyText.setPosition(18, 7);
    this.basketIcon.setPosition(68, 11);
    this.basketText.setPosition(75, 7);
    this.drops.forEach((d, i) => d.setPosition(10 + i * 8, 26));
    // botones arriba a la derecha
    this.zoomInBtn.setPosition(width - 24, 3);
    this.zoomOutBtn.setPosition(width - 46, 3);
    this.soundBtn.setPosition(width - 68, 3);
    this.goalsBtn.setPosition(width - 90, 3);
    this.modeText.setPosition(width - 4 - this.modeText.width, 25);
    // vida del planeta
    const lifeW = portrait ? width - 8 : 118;
    const lifeX = portrait ? 4 : Math.round((width - lifeW) / 2);
    const lifeY = portrait ? 37 : 4;
    this.lifeBox = { x: lifeX, y: lifeY, w: lifeW };
    this.planetName.setPosition(lifeX + 4, lifeY + 3);
    this.leaf.setPosition(lifeX + 6, lifeY + 18);
    this.lifeText.setPosition(lifeX + lifeW - 30, lifeY + 14);
    this.weatherIcon.setPosition(lifeX + 7, lifeY + 31);
    this.weatherText.setPosition(lifeX + 14, lifeY + 27);
    this.drawer.layout(width, height, this.controls.reservedBottom());
    this.controls.layout(width, height);
    this.keyHint.setPosition(5, height - 69).setVisible(!portrait && !this.controls.touchMode);
    this.notices.layout(width, height, portrait ? 76 : 48);
    this.lifeDrawn = false;
  }

  refreshStats() {
    const s = this.state;
    this.moneyText.setText(String(s.money));
    this.basketText.setText(String(basketCount(s)));
    this.drops.forEach((d, i) => {
      d.setVisible(i < s.canCapacity);
      d.setTexture(i < s.water ? 'icon_drop' : 'icon_dropEmpty');
    });
  }

  drawLife(life) {
    const { x, y, w } = this.lifeBox;
    const g = this.lifeGraphics;
    g.clear();
    drawPanel(g, x, y, w, 37, uiColors.panel, { light: uiColors.panelLight });
    const barX = x + 14;
    const barW = w - 50;
    g.fillStyle(uiColors.border, 1);
    g.fillRect(barX, y + 15, barW, 6);
    g.fillStyle(0x4a3f7a, 1);
    g.fillRect(barX + 1, y + 16, barW - 2, 4);
    g.fillStyle(uiColors.green, 1);
    g.fillRect(barX + 1, y + 16, Math.round((barW - 2) * life), 4);
    g.fillStyle(0xb5e36a, 1);
    g.fillRect(barX + 1, y + 16, Math.round((barW - 2) * life), 1);
  }

  update(time, deltaMs) {
    const dt = deltaMs / 1000;
    const s = this.state;
    const frame = this.ctx.frame;
    const life = frame ? frame.life : planetLife(currentPlanetState(s));
    const name = planets[s.currentPlanet].name.toUpperCase();
    if (this.planetName.text !== name) this.planetName.setText(name);
    const pct = Math.round(life * 100) + '%';
    if (this.lifeText.text !== pct || !this.lifeDrawn) {
      this.lifeText.setText(pct);
      this.drawLife(life);
      this.lifeDrawn = true;
    }
    this.refreshStatsLight();
    this.refreshWeather(frame ? frame.weather : null);
    this.controls.update(frame, this.mode === 'galaxy');
    this.zoomOutBtn.setEnabled(this.mode !== 'galaxy');
    this.zoomInBtn.setEnabled(this.mode !== 'surface');
    this.drawer.container.setVisible(this.mode === 'surface');
    this.notices.update(dt);
  }

  refreshWeather(weather) {
    if (!weather) return;
    const names = { rain: 'Lluvia', dust: 'Polvo' };
    const seconds = Math.max(0, Math.ceil(weather.timeLeft));
    let text = 'Despejado';
    let icon = 'icon_sun';
    let color = palette.y;
    if (weather.kind !== 'clear') {
      text = names[weather.kind] + ' ' + seconds + 's';
      icon = 'icon_' + weather.kind;
      color = weather.kind === 'rain' ? palette.b : palette.T;
    } else if (weather.warned) {
      text = names[weather.next] + ' en ' + seconds + 's';
      icon = 'icon_' + weather.next;
      color = palette.e;
    }
    if (this.weatherText.text !== text) this.weatherText.setText(text).setColor(color);
    if (this.weatherIcon.texture.key !== icon) this.weatherIcon.setTexture(icon);
  }

  refreshStatsLight() {
    const s = this.state;
    const key = s.money + ':' + s.water + ':' + s.canCapacity + ':' + basketCount(s) + ':' + s.selectedCrop + ':' + JSON.stringify(s.seeds);
    if (key === this.lastStatsKey) return;
    const seedsChanged = this.lastSeeds !== JSON.stringify(s.seeds) + s.selectedCrop;
    this.lastSeeds = JSON.stringify(s.seeds) + s.selectedCrop;
    this.lastStatsKey = key;
    this.refreshStats();
    if (seedsChanged) this.drawer.refresh();
  }
}
