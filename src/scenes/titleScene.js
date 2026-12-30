// Pantalla de titulo: el planeta girando con su granjita, el nombre del juego y las 3 partidas guardadas.
import { palette } from '../art/palette.js';
import { getLayout, createState, loadState, clearSave, saveState, simulateOffline, planetLife, listSlots } from '../model/gameState.js';
import { createDemoState } from '../model/demoState.js';
import { PlanetViewRenderer } from '../view/planetViewRenderer.js';
import { Starfield } from '../view/starfield.js';
import { drawPanel, makeText, PixelButton, uiColors } from '../ui/pixelUi.js';
import { haptics } from '../systems/haptics.js';

const isDemo = () => /[?&]demo/.test(window.location.search);
const slotH = 42;

export class TitleScene extends Phaser.Scene {
  constructor() {
    super('title');
  }

  create() {
    this.ctx = this.registry.get('ctx');
    this.starting = false; // la escena se reusa al volver desde el juego
    this.preview = createDemoState();
    this.starfield = new Starfield(this, 110);
    this.planet = new PlanetViewRenderer(this, this.ctx.bank, 'brote', getLayout('brote'), { keySuffix: '_title', showFarmer: true });
    this.angle = 0;
    this.farmerStub = { angle: 0, height: 0, moving: true };
    this.logo = this.add.image(0, 0, 'logo').setDepth(20);
    this.subtitle = makeText(this, 0, 0, 'granja espacial', { color: palette.u }).setOrigin(0.5).setDepth(20);
    this.playBtn = new PixelButton(this, {
      width: 124,
      height: 28,
      text: 'Jugar',
      fill: uiColors.green,
      dark: uiColors.greenDark,
      onPress: () => (isDemo() ? this.start(1, false) : this.openSlots()),
    });
    this.playBtn.container.setDepth(20);
    this.slotsBox = this.add.container(0, 0).setDepth(30).setVisible(false);
    this.scale.on('resize', this.layout, this);
    this.events.once('shutdown', () => this.scale.off('resize', this.layout, this));
    this.layout();
    this.input.keyboard.on('keydown', (event) => this.onKey(event.code));
    this.ctx.music.playTitle();
    // el navegador recien deja sonar con el primer toque o tecla
    this.input.once('pointerdown', () => this.ctx.music.start());
    this.input.keyboard.once('keydown', () => this.ctx.music.start());
    this.cameras.main.fadeIn(400, 20, 16, 41);
  }

  layout() {
    const { width, height } = this.scale.gameSize;
    this.width = width;
    this.height = height;
    const landscape = width > height;
    if (landscape) {
      const radius = Math.min(height * 0.32, width * 0.2);
      this.planet.resize(width, height, radius);
      this.planet.container.setPosition(Math.round(width * 0.7), Math.round(height * 0.55));
      const cx = Math.round(width * 0.3);
      this.logo.setPosition(cx, Math.round(height * 0.32));
      this.subtitle.setPosition(cx, Math.round(height * 0.32) + 38);
      this.playBtn.setPosition(cx - 62, Math.round(height * 0.32) + 58);
    } else {
      const radius = Math.min(width * 0.32, height * 0.2);
      this.planet.resize(width, height, radius);
      this.planet.container.setPosition(Math.round(width / 2), Math.round(height * 0.5));
      this.logo.setPosition(Math.round(width / 2), Math.round(height * 0.15));
      this.subtitle.setPosition(Math.round(width / 2), Math.round(height * 0.15) + 38);
      this.playBtn.setPosition(Math.round(width / 2) - 62, Math.round(height * 0.78));
    }
    if (this.slotsBox.visible) this.buildSlots();
  }

  // ---- partidas guardadas ----

  openSlots() {
    if (this.starting) return;
    this.ctx.sfx.unlock();
    this.ctx.sfx.play('click');
    this.focus = 0;
    this.confirmDelete = null;
    this.slotsBox.setVisible(true);
    this.buildSlots();
  }

  closeSlots() {
    this.ctx.sfx.play('click');
    this.slotsBox.setVisible(false).removeAll(true);
  }

  buildSlots() {
    const box = this.slotsBox;
    box.removeAll(true);
    const { width, height } = this;
    const dim = this.add.rectangle(0, 0, width, height, 0x0d0a1c, 0.7).setOrigin(0).setInteractive();
    dim.on('pointerdown', () => this.closeSlots());
    const panelW = Math.min(232, width - 12);
    const panelH = 26 + 3 * (slotH + 4) + 2;
    const px = Math.round((width - panelW) / 2);
    const py = Math.round((height - panelH) / 2);
    const g = this.add.graphics();
    drawPanel(g, px, py, panelW, panelH, uiColors.panel, { light: uiColors.panelLight });
    const blocker = this.add.zone(px, py, panelW, panelH).setOrigin(0).setInteractive();
    box.add([dim, blocker, g, makeText(this, px + 8, py + 7, 'PARTIDAS', { color: palette.y })]);
    const close = new PixelButton(this, { width: 22, height: 20, icon: 'icon_close', fill: uiColors.red, dark: 0xa83440, onPress: () => this.closeSlots() });
    close.setPosition(px + panelW - 25, py + 2);
    box.add(close.container);
    this.slotButtons = [];
    listSlots().forEach((info, i) => {
      const slot = i + 1;
      const x = px + 4;
      const y = py + 24 + i * (slotH + 4);
      const w = panelW - 8;
      const rowG = this.add.graphics();
      drawPanel(rowG, x, y, w, slotH, i === this.focus ? 0x4a4090 : uiColors.panelLight, { shadow: 0, border: i === this.focus ? 0xf6c945 : 0x1d1840 });
      box.add(rowG);
      box.add(makeText(this, x + 6, y + 4, 'PARTIDA ' + slot, { color: info ? palette.w : palette.s }));
      const line = info ? info.planet + ' ' + info.life + '% $' + info.money : 'Vacía';
      const plural = (n, one, many) => n + ' ' + (n === 1 ? one : many);
      const line2 = info ? plural(info.planets, 'planeta', 'planetas') + ', ' + plural(info.achievements, 'logro', 'logros') : 'Galaxia nueva al azar';
      box.add(makeText(this, x + 6, y + 15, line, { color: info ? palette.l : palette.s }));
      box.add(makeText(this, x + 6, y + 27, line2, { color: palette.s }));
      const play = new PixelButton(this, {
        width: 52,
        height: 20,
        text: info ? 'Jugar' : 'Nueva',
        fill: uiColors.green,
        dark: uiColors.greenDark,
        onPress: () => this.start(slot, !info),
      });
      play.setPosition(x + w - 55, y + 2);
      box.add(play.container);
      const buttons = { play, info, slot };
      if (info) {
        const asking = this.confirmDelete === slot;
        const del = new PixelButton(this, {
          width: asking ? 60 : 24,
          height: 18,
          text: asking ? '¿Borrar?' : undefined,
          icon: asking ? undefined : 'icon_close',
          fill: uiColors.red,
          dark: 0xa83440,
          onPress: () => this.askDelete(slot),
        });
        del.setPosition(x + w - (asking ? 63 : 27), y + 23);
        box.add(del.container);
        buttons.del = del;
      }
      this.slotButtons.push(buttons);
    });
  }

  askDelete(slot) {
    if (this.confirmDelete !== slot) {
      this.confirmDelete = slot;
      this.ctx.sfx.play('click');
      this.buildSlots();
      return;
    }
    clearSave(slot);
    this.confirmDelete = null;
    this.ctx.sfx.play('denied');
    haptics.play('denied');
    this.buildSlots();
  }

  onKey(code) {
    if (this.starting) return;
    if (!this.slotsBox.visible) {
      if (code === 'Enter' || code === 'Space') this.playBtn.options.onPress();
      return;
    }
    if (code === 'Escape') return this.closeSlots();
    if (code === 'ArrowDown' || code === 'KeyS') this.focus = (this.focus + 1) % 3;
    else if (code === 'ArrowUp' || code === 'KeyW') this.focus = (this.focus + 2) % 3;
    else if (['Digit1', 'Digit2', 'Digit3'].includes(code)) this.focus = Number(code.slice(-1)) - 1;
    else if (code === 'Enter' || code === 'Space') {
      const row = this.slotButtons[this.focus];
      return this.start(row.slot, !row.info);
    } else if (code === 'Delete' || code === 'Backspace') {
      const row = this.slotButtons[this.focus];
      if (row.info) this.askDelete(row.slot);
      return;
    } else return;
    this.confirmDelete = null;
    this.ctx.sfx.play('click');
    this.buildSlots();
  }

  start(slot, fresh) {
    if (this.starting) return;
    this.starting = true;
    const ctx = this.ctx;
    ctx.sfx.unlock();
    ctx.sfx.play('unlock');
    haptics.play('tap');
    const saved = fresh || isDemo() ? null : loadState(slot);
    if (isDemo()) {
      ctx.state = createDemoState();
      // ?clima=lluvia, polvo, viento, nieve, estrellas o arcoiris arranca la demo con eso en curso
      const forced = (window.location.search.match(/clima=(\w+)/) || [])[1];
      const kinds = { lluvia: 'rain', polvo: 'dust', viento: 'wind', nieve: 'snow', estrellas: 'stars' };
      const { weather } = ctx.state.planets.brote;
      if (kinds[forced]) Object.assign(weather, { kind: kinds[forced], duration: 90, timeLeft: 85 });
      if (forced === 'arcoiris') Object.assign(weather, { rainbow: 27, timeLeft: 60, warned: false });
      // ?hora=0 a 1: amanecer 0, dia 0.3, atardecer 0.62, noche 0.8
      const hour = Number((window.location.search.match(/hora=([\d.]+)/) || [])[1]);
      if (hour >= 0) ctx.state.clock = hour % 1;
    } else if (saved) {
      ctx.state = saved;
      ctx.offlineSeconds = simulateOffline(ctx.state, (Date.now() - (ctx.state.savedAt || Date.now())) / 1000);
    } else {
      clearSave(slot);
      ctx.state = createState({ slot });
      saveState(ctx.state);
    }
    this.cameras.main.fadeOut(350, 20, 16, 41);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('farm'));
  }

  update(time, deltaMs) {
    const dt = deltaMs / 1000;
    this.angle += dt * 0.25;
    this.farmerStub.angle = this.angle;
    const plots = this.preview.planets.brote.plots;
    this.starfield.update(dt, this.width, this.height, -this.angle * 0.2);
    this.planet.update({ dt, camAngle: this.angle, plots, planetLife: planetLife(this.preview.planets.brote), farmer: this.farmerStub, bots: [] });
  }
}
