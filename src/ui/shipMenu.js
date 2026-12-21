// Menu de la nave: vender la cosecha y comprar semillas, arboles, herramientas, robots y combustible.
// Tres pestañas para que entre en un celular parado: Cultivos, Árboles y Equipo.
import { crops, cropOrder, treeOrder } from '../config/crops.js';
import { shopItems, shopOrder } from '../config/shop.js';
import { robotByShopId } from '../config/robots.js';
import { palette } from '../art/palette.js';
import {
  basketValue,
  basketCount,
  sellBasket,
  buySeeds,
  buyItem,
  isCropUnlocked,
  isItemUnlocked,
  currentPlanetState,
} from '../model/gameState.js';
import { drawPanel, makeText, PixelButton, uiColors } from './pixelUi.js';
import { haptics } from '../systems/haptics.js';

const rowHeight = 23;
const tabs = [
  { id: 'seeds', label: 'Plantas' },
  { id: 'trees', label: 'Árboles' },
  { id: 'gear', label: 'Equipo' },
];
const tabTop = 22;
const rowsTop = 40;

export class ShipMenu {
  constructor(scene, ctx) {
    this.scene = scene;
    this.ctx = ctx;
    this.container = scene.add.container(0, 0).setDepth(100).setVisible(false);
    this.rows = [];
    this.tab = 'seeds';
  }

  isOpen() {
    return this.container.visible;
  }

  open() {
    this.ctx.menuOpen = true;
    this.openedAt = this.scene.time.now;
    this.focusIndex = 0;
    this.build();
    this.container.setVisible(true).setAlpha(0);
    this.panel.y += 12;
    this.scene.tweens.add({ targets: this.container, alpha: 1, duration: 140 });
    this.scene.tweens.add({ targets: this.panel, y: this.panel.y - 12, duration: 220, ease: 'Back.Out' });
  }

  close() {
    if (!this.isOpen()) return;
    this.ctx.sfx.play('click');
    this.container.setVisible(false);
    this.container.removeAll(true);
    this.ctx.menuOpen = false;
    this.ctx.bus.emit('shipClosed');
  }

  entries(tab = this.tab) {
    const list = { seeds: cropOrder, trees: treeOrder, gear: shopOrder }[tab];
    return [{ type: 'sell' }, ...list.map((id) => ({ type: tab === 'gear' ? 'item' : 'seed', id }))];
  }

  showTab(id) {
    if (id === this.tab) return;
    this.tab = id;
    this.ctx.sfx.play('click');
    this.build();
    this.focusIndex = tabs.findIndex((t) => t.id === id);
    this.drawFocus();
  }

  build() {
    const scene = this.scene;
    const { width, height } = scene.scale.gameSize;
    this.container.removeAll(true);
    const dim = scene.add.rectangle(0, 0, width, height, 0x0d0a1c, 0.6).setOrigin(0).setInteractive();
    dim.on('pointerdown', () => this.close());
    this.container.add(dim);

    const entries = this.entries();
    const most = Math.max(...tabs.map((t) => this.entries(t.id).length));
    const columns = width >= 330 && height < 300 ? 2 : 1;
    const perColumn = Math.ceil(entries.length / columns);
    const colWidth = Math.min(196, Math.floor((width - 14) / columns));
    const panelW = colWidth * columns + 8;
    const panelH = rowsTop + Math.ceil(most / columns) * rowHeight + 4;
    const px = Math.round((width - panelW) / 2);
    const py = Math.max(4, Math.round((height - panelH) / 2));

    this.panel = scene.add.container(px, py);
    const g = scene.add.graphics();
    drawPanel(g, 0, 0, panelW, panelH, uiColors.panel, { light: uiColors.panelLight });
    const blocker = scene.add.zone(0, 0, panelW, panelH).setOrigin(0).setInteractive();
    this.panel.add([blocker, g]);
    const title = makeText(scene, 8, 7, 'NAVE', { color: palette.y });
    this.moneyText = makeText(scene, 58, 7, '', { color: palette.Y });
    const coin = scene.add.image(51, 10, 'icon_coin');
    const closeBtn = new PixelButton(scene, { width: 18, height: 16, icon: 'icon_close', fill: uiColors.red, dark: 0xa83440, onPress: () => this.close() });
    closeBtn.setPosition(panelW - 22, 3);
    this.panel.add([title, coin, this.moneyText, closeBtn.container]);
    const tabW = Math.floor((panelW - 8 - (tabs.length - 1) * 2) / tabs.length);
    this.tabButtons = tabs.map((t, i) => {
      const active = t.id === this.tab;
      const b = new PixelButton(scene, {
        width: tabW,
        height: 15,
        text: t.label,
        fill: active ? uiColors.yellow : uiColors.panelLight,
        dark: active ? uiColors.yellowDark : 0x1d1840,
        textColor: active ? palette.k : palette.w,
        onPress: () => this.showTab(t.id),
      });
      b.setPosition(4 + i * (tabW + 2), tabTop);
      this.panel.add(b.container);
      return b;
    });

    this.rows = [];
    entries.forEach((entry, i) => {
      const col = Math.floor(i / perColumn);
      const row = i % perColumn;
      const rx = 4 + col * colWidth;
      const ry = rowsTop + row * rowHeight;
      this.rows.push(this.buildRow(entry, rx, ry, colWidth - 4));
    });
    this.focusGraphics = scene.add.graphics();
    this.panel.add(this.focusGraphics);
    this.focusables = [...this.tabButtons, ...this.rows.flatMap((row) => [...row.buttons].reverse()), closeBtn];
    this.container.add(this.panel);
    this.refresh();
  }

  // Teclado (PC): flechas para moverse, Enter o Espacio para apretar, Esc para cerrar
  handleKey(code) {
    this.keyboardUsed = true;
    if (!this.isOpen() || this.scene.time.now - this.openedAt < 200) return;
    const list = this.focusables;
    if (code === 'Escape') return this.close();
    if (['ArrowDown', 'ArrowRight', 'KeyS', 'KeyD'].includes(code)) this.focusIndex = (this.focusIndex + 1) % list.length;
    else if (['ArrowUp', 'ArrowLeft', 'KeyW', 'KeyA'].includes(code)) this.focusIndex = (this.focusIndex - 1 + list.length) % list.length;
    else if (['Enter', 'Space'].includes(code)) {
      const button = list[this.focusIndex];
      if (button.enabled) button.options.onPress();
      else this.denied();
      return;
    } else return;
    this.ctx.sfx.play('click');
    this.drawFocus();
  }

  drawFocus() {
    const g = this.focusGraphics;
    g.clear();
    const button = this.focusables[this.focusIndex];
    if (!button || !this.keyboardUsed) return;
    const c = button.container;
    g.lineStyle(1, 0xf6c945, 1);
    g.strokeRect(c.x - 1.5, c.y - 1.5, button.width + 3, button.height + 2);
  }

  buildRow(entry, x, y, w) {
    const scene = this.scene;
    const g = scene.add.graphics();
    drawPanel(g, x, y, w, rowHeight - 2, uiColors.panelLight, { shadow: 0, border: 0x1d1840 });
    const iconKey = entry.type === 'sell' ? 'icon_star' : entry.type === 'seed' ? 'icon_' + crops[entry.id].icon : 'icon_' + shopItems[entry.id].icon;
    const icon = scene.add.image(x + 10, y + 10, iconKey);
    const name = makeText(scene, x + 20, y + 3, '');
    const detail = makeText(scene, x + 20, y + 12, '', { color: palette.y });
    this.panel.add([g, icon, name, detail]);
    const row = { entry, icon, name, detail, buttons: [] };
    const addButton = (text, bw, onPress) => {
      const b = new PixelButton(scene, {
        width: bw,
        height: 16,
        text,
        fill: uiColors.green,
        dark: uiColors.greenDark,
        onPress,
        onDenied: () => this.denied(),
      });
      b.setPosition(x + w - 3 - bw - row.buttons.reduce((sum, other) => sum + other.width + 2, 0), y + 2);
      this.panel.add(b.container);
      row.buttons.push(b);
      return b;
    };
    if (entry.type === 'sell') addButton('Vender', 56, () => this.sell());
    if (entry.type === 'seed') {
      addButton('+5', 24, () => this.buySeed(entry.id, 5));
      addButton('+1', 24, () => this.buySeed(entry.id, 1));
    }
    if (entry.type === 'item') addButton('Comprar', 64, () => this.buyItem(entry.id));
    return row;
  }

  refresh() {
    const state = this.ctx.state;
    this.moneyText.setText(String(state.money));
    const planet = currentPlanetState(state);
    for (const row of this.rows) {
      const { entry } = row;
      if (entry.type === 'sell') {
        const value = basketValue(state);
        row.name.setText('Cosecha x' + basketCount(state));
        row.detail.setText(value ? '+$' + value : 'vacía');
        row.buttons[0].setEnabled(value > 0);
      } else if (entry.type === 'seed') {
        const crop = crops[entry.id];
        const unlocked = isCropUnlocked(state, entry.id);
        row.name.setText(crop.name + ' x' + (state.seeds[entry.id] || 0));
        row.detail.setText(unlocked ? '$' + crop.cost : 'vida ' + Math.round(crop.unlockLife * 100) + '%');
        row.detail.setColor(unlocked ? palette.y : palette.s);
        row.icon.setTexture(unlocked ? 'icon_' + crop.icon : 'icon_lock');
        row.buttons[0].setEnabled(unlocked && state.money >= crop.cost * 5);
        row.buttons[1].setEnabled(unlocked && state.money >= crop.cost);
      } else {
        const item = shopItems[entry.id];
        const unlocked = isItemUnlocked(state, entry.id);
        let extra = '';
        let done = false;
        if (entry.id === 'bigCan' && state.canCapacity >= 10) done = true;
        if (item.robot) extra = ' ' + planet.robots[item.robot] + '/' + item.maxPerPlanet;
        if (entry.id === 'fuel') extra = ' tenés ' + state.fuel;
        if (item.robot && planet.robots[item.robot] >= item.maxPerPlanet) done = true;
        row.name.setText(item.name);
        row.detail.setText(!unlocked ? 'vida ' + Math.round(item.unlockLife * 100) + '%' : done ? 'listo' + extra : '$' + item.price + extra);
        row.detail.setColor(unlocked && !done ? palette.y : palette.s);
        row.icon.setTexture(unlocked ? 'icon_' + item.icon : 'icon_lock');
        row.buttons[0].setEnabled(unlocked && !done && state.money >= item.price);
      }
    }
    this.drawFocus();
    this.ctx.bus.emit('money');
  }

  denied() {
    this.ctx.sfx.play('denied');
    haptics.play('denied');
  }

  sell() {
    const amount = sellBasket(this.ctx.state);
    if (!amount) return this.denied();
    this.ctx.sfx.play('sell');
    haptics.play('sell');
    this.ctx.bus.emit('shop:sold', amount);
    this.ctx.bus.emit('coinBurst', amount);
    this.refresh();
    return true;
  }

  buySeed(cropId, quantity) {
    if (!buySeeds(this.ctx.state, cropId, quantity)) return this.denied();
    this.ctx.state.selectedCrop = cropId;
    this.ctx.sfx.play('buy');
    haptics.play('tap');
    this.ctx.bus.emit('shop:bought', cropId);
    this.ctx.bus.emit('selection', cropId);
    this.refresh();
    return true;
  }

  buyItem(itemId) {
    const problem = buyItem(this.ctx.state, itemId);
    if (problem) return this.denied();
    this.ctx.sfx.play('buy');
    haptics.play('tap');
    this.ctx.bus.emit('shop:bought', itemId);
    if (itemId === 'fuel') this.ctx.bus.emit('toast', 'Combustible cargado: elegí destino en la vista galaxia');
    const robot = robotByShopId(itemId);
    if (robot) this.ctx.bus.emit('toast', robot.toast);
    this.refresh();
    return true;
  }
}
