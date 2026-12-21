// Pantalla de titulo: el planeta girando con su granjita, el nombre del juego y los botones.
import { palette } from '../art/palette.js';
import { getLayout, createState, loadState, clearSave, saveState, simulateOffline, planetLife } from '../model/gameState.js';
import { createDemoState } from '../model/demoState.js';
import { PlanetViewRenderer } from '../view/planetViewRenderer.js';
import { Starfield } from '../view/starfield.js';
import { makeText, PixelButton, uiColors } from '../ui/pixelUi.js';
import { haptics } from '../systems/haptics.js';

const isDemo = () => /[?&]demo/.test(window.location.search);

export class TitleScene extends Phaser.Scene {
  constructor() {
    super('title');
  }

  create() {
    this.ctx = this.registry.get('ctx');
    this.saved = isDemo() ? null : loadState();
    this.preview = createDemoState();
    this.starfield = new Starfield(this, 110);
    this.planet = new PlanetViewRenderer(this, 'brote', getLayout('brote'), { keySuffix: '_title', showFarmer: true });
    this.angle = 0;
    this.farmerStub = { angle: 0, height: 0, facing: 1, frameKey: () => (Math.floor(this.time.now / 400) % 2 ? 'farmerIdle0' : 'farmerIdle1') };
    this.titleA = makeText(this, 0, 0, 'GALAXY', { size: 24, color: palette.y }).setOrigin(0.5).setDepth(20);
    this.titleB = makeText(this, 0, 0, 'GARDEN', { size: 24, color: palette.g }).setOrigin(0.5).setDepth(20);
    this.titleA.setShadow(2, 2, palette.k, 0, false, true);
    this.titleB.setShadow(2, 2, palette.k, 0, false, true);
    this.subtitle = makeText(this, 0, 0, 'granja espacial', { color: palette.u }).setOrigin(0.5).setDepth(20);
    this.playBtn = new PixelButton(this, {
      width: 124,
      height: 22,
      text: this.saved ? 'Continuar' : 'Jugar',
      fill: uiColors.green,
      dark: uiColors.greenDark,
      onPress: () => this.start(false),
    });
    this.newBtn = new PixelButton(this, {
      width: 124,
      height: 18,
      text: 'Nueva partida',
      fill: uiColors.grey,
      dark: uiColors.greyDark,
      onPress: () => this.askNew(),
    });
    this.newBtn.setVisible(Boolean(this.saved));
    [this.playBtn, this.newBtn].forEach((b) => b.container.setDepth(20));
    this.scale.on('resize', this.layout, this);
    this.events.once('shutdown', () => this.scale.off('resize', this.layout, this));
    this.layout();
    this.tweens.add({ targets: [this.titleA, this.titleB], y: '-=2', duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    this.input.keyboard.once('keydown-ENTER', () => this.start(false));
    this.input.keyboard.once('keydown-SPACE', () => this.start(false));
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
      this.titleA.setPosition(cx, 46);
      this.titleB.setPosition(cx, 74);
      this.subtitle.setPosition(cx, 96);
      this.playBtn.setPosition(cx - 62, 120);
      this.newBtn.setPosition(cx - 62, 148);
    } else {
      const radius = Math.min(width * 0.32, height * 0.2);
      this.planet.resize(width, height, radius);
      this.planet.container.setPosition(Math.round(width / 2), Math.round(height * 0.5));
      this.titleA.setPosition(width / 2, Math.round(height * 0.12));
      this.titleB.setPosition(width / 2, Math.round(height * 0.12) + 28);
      this.subtitle.setPosition(width / 2, Math.round(height * 0.12) + 50);
      this.playBtn.setPosition(Math.round(width / 2) - 62, Math.round(height * 0.76));
      this.newBtn.setPosition(Math.round(width / 2) - 62, Math.round(height * 0.76) + 28);
    }
  }

  askNew() {
    if (!this.confirmNew) {
      this.confirmNew = true;
      this.newBtn.setText('¿Seguro?').setColors(uiColors.red, 0xa83440);
      this.ctx.sfx.play('click');
      return;
    }
    clearSave();
    this.saved = null;
    this.start(true);
  }

  start(fresh) {
    if (this.starting) return;
    this.starting = true;
    const ctx = this.ctx;
    ctx.sfx.unlock();
    ctx.sfx.play('unlock');
    ctx.music.start();
    haptics.play('tap');
    if (isDemo()) {
      ctx.state = createDemoState();
      // ?clima=lluvia o ?clima=polvo arranca la demo con ese clima en curso (para probar)
      const forced = (window.location.search.match(/clima=(lluvia|polvo)/) || [])[1];
      if (forced) {
        const weather = ctx.state.planets.brote.weather;
        weather.kind = forced === 'lluvia' ? 'rain' : 'dust';
        weather.duration = 40;
        weather.timeLeft = 40;
      }
    } else if (!fresh && this.saved) {
      ctx.state = this.saved;
      ctx.offlineSeconds = simulateOffline(ctx.state, (Date.now() - (ctx.state.savedAt || Date.now())) / 1000);
    } else {
      ctx.state = createState();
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
