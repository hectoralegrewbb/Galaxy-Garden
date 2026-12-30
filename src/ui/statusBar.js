// Arriba de la pantalla: monedas, canasta y agua; planeta, vida, hora y clima.
import { planets } from '../config/planets.js';
import { weatherKinds } from '../config/weather.js';
import { palette } from '../art/palette.js';
import { basketCount } from '../model/gameState.js';
import { drawBar, drawPanel, makeText, uiColors } from './pixelUi.js';

const weatherColor = { rain: palette.b, dust: palette.T, wind: '#cfeee6', snow: '#e6f0ff', stars: palette.Y };

export class StatusBar {
  constructor(scene, ctx) {
    this.scene = scene;
    this.ctx = ctx;
    this.wallet = scene.add.graphics();
    this.panel = scene.add.graphics();
    this.moneyIcon = scene.add.image(0, 0, 'icon_coin');
    this.moneyText = makeText(scene, 0, 0, '', { color: palette.Y });
    this.basketIcon = scene.add.image(0, 0, 'icon_basket');
    this.basketText = makeText(scene, 0, 0, '');
    this.waterIcon = scene.add.image(0, 0, 'icon_drop');
    this.waterText = makeText(scene, 0, 0, '', { color: '#bfe4ff' });
    this.name = makeText(scene, 0, 0, '');
    this.life = makeText(scene, 0, 0, '', { color: palette.l }).setOrigin(1, 0);
    this.leaf = scene.add.image(0, 0, 'icon_leaf');
    this.hourIcon = scene.add.image(0, 0, 'icon_sun');
    this.weatherIcon = scene.add.image(0, 0, 'icon_rain');
    this.weatherText = makeText(scene, 0, 0, '').setOrigin(1, 0);
    this.key = '';
  }

  layout(width, height) {
    const portrait = height > width;
    this.walletW = 0;
    this.box = portrait ? { x: 3, y: 26, w: width - 6 } : { x: Math.round(width / 2 - 78), y: 3, w: 156 };
    this.key = '';
    this.walletKey = '';
    this.refreshWallet();
    return this.box.y + 29;
  }

  refreshWallet() {
    const s = this.ctx.state;
    const key = [s.money, basketCount(s), s.water, s.canCapacity].join(':');
    if (key === this.walletKey) return;
    this.walletKey = key;
    this.moneyText.setText(String(s.money));
    this.basketText.setText(String(basketCount(s)));
    this.waterText.setText(s.water + '/' + s.canCapacity);
    let x = 6;
    for (const [icon, text] of [[this.moneyIcon, this.moneyText], [this.basketIcon, this.basketText], [this.waterIcon, this.waterText]]) {
      icon.setPosition(x + Math.round(icon.width / 2), 14);
      text.setPosition(x + icon.width + 1, 8);
      x += icon.width + text.width + 6;
    }
    this.waterIcon.setTexture(s.water ? 'icon_drop' : 'icon_dropEmpty');
    this.wallet.clear();
    drawPanel(this.wallet, 3, 3, x - 4, 21, uiColors.panel, { light: uiColors.panelLight });
  }

  weatherLine(weather) {
    const seconds = Math.max(0, Math.ceil(weather.timeLeft));
    if (weather.kind !== 'clear') return { icon: weather.kind, text: weatherKinds[weather.kind].name + ' ' + seconds + 's', color: weatherColor[weather.kind] };
    if (weather.warned) return { icon: weather.next, text: 'en ' + seconds + 's', color: palette.e };
    if (weather.rainbow > 0) return { icon: 'rainbow', text: 'Arcoíris', color: palette.e };
    return null;
  }

  update(frame) {
    this.refreshWallet();
    if (!frame) return;
    const line = this.weatherLine(frame.weather);
    const pct = Math.floor(frame.life * 100 + 0.001);
    const key = [this.ctx.state.currentPlanet, pct, frame.sky.name, line && line.icon + line.text].join(':');
    if (key === this.key) return;
    this.key = key;
    const { x, y, w } = this.box;
    this.panel.clear();
    drawPanel(this.panel, x, y, w, 27, uiColors.panel, { light: uiColors.panelLight });
    this.name.setText(planets[this.ctx.state.currentPlanet].name.toUpperCase()).setPosition(x + 6, y + 2);
    this.hourIcon.setTexture(frame.sky.night ? 'icon_moon' : 'icon_sun').setPosition(x + this.name.width + 17, y + 8);
    this.weatherText.setText(line ? line.text : frame.sky.name).setColor(line ? line.color : palette.y).setPosition(x + w - 5, y + 2);
    this.weatherIcon.setVisible(Boolean(line));
    if (line) this.weatherIcon.setTexture('icon_' + line.icon).setPosition(x + w - 14 - this.weatherText.width, y + 8);
    this.leaf.setPosition(x + 11, y + 19);
    this.life.setText(pct + '%').setPosition(x + w - 5, y + 13);
    drawBar(this.panel, x + 20, y + 17, w - 52, frame.life);
  }
}
