// Menu de la nave: vender la cosecha y comprar semillas, arboles, herramientas, robots y combustible.
// Tres pestañas para que entre en un celular parado: Plantas, Árboles y Equipo.
import { crops, cropOrder, treeOrder, areFriends } from '../config/crops.js';
import { shopItems, shopOrder } from '../config/shop.js';
import { robotByShopId } from '../config/robots.js';
import { palette } from '../art/palette.js';
import { basketCount, basketValue, buyItem, buySeeds, currentPlanetState, isCropUnlocked, isItemUnlocked, sellBasket } from '../model/gameState.js';
import { reservedFor } from '../model/book.js';
import { drawPanel, makeText, PixelButton, uiColors } from './pixelUi.js';
import { haptics } from '../systems/haptics.js';

const tabs = [
  { id: 'seeds', label: 'Plantas', icon: 'icon_sprout' },
  { id: 'trees', label: 'Árboles', icon: 'icon_tree' },
  { id: 'gear', label: 'Equipo', icon: 'icon_robot' },
];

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
    return { seeds: cropOrder, trees: treeOrder, gear: shopOrder }[tab];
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
    const columns = width >= 330 && height < 320 ? 2 : 1;
    const most = Math.ceil(Math.max(...tabs.map((t) => this.entries(t.id).length)) / columns);
    const rowsTop = 66;
    const rowHeight = Math.max(19, Math.min(26, Math.floor((height - 12 - rowsTop) / most)));
    const colWidth = Math.min(204, Math.floor((width - 14) / columns));
    const panelW = colWidth * columns + 6;
    const perColumn = Math.ceil(entries.length / columns);
    const panelH = rowsTop + perColumn * rowHeight + 4;
    const px = Math.round((width - panelW) / 2);
    // arriba queda fijo entre pestañas: solo cambia el largo
    const py = Math.max(3, Math.round((height - rowsTop - most * rowHeight - 4) / 2));

    this.panel = scene.add.container(px, py);
    const g = scene.add.graphics();
    drawPanel(g, 0, 0, panelW, panelH, uiColors.panel, { light: uiColors.panelLight });
    const blocker = scene.add.zone(0, 0, panelW, panelH).setOrigin(0).setInteractive();
    const closeBtn = new PixelButton(scene, { width: 22, height: 20, icon: 'icon_close', fill: uiColors.red, dark: 0xa83440, onPress: () => this.close() });
    closeBtn.setPosition(panelW - 25, 3);
    this.moneyText = makeText(scene, 62, 7, '', { color: palette.Y });
    this.dustIcon = scene.add.image(0, 13, 'icon_stardust');
    this.dustText = makeText(scene, 0, 7, '', { color: palette.Y });
    this.panel.add([blocker, g, makeText(scene, 8, 7, 'NAVE', { color: palette.y }), scene.add.image(53, 13, 'icon_coin'), this.moneyText, this.dustIcon, this.dustText, closeBtn.container]);

    // venta: siempre a la vista
    drawPanel(g, 4, 25, panelW - 8, 21, 0x2f4a6a, { shadow: 0, border: 0x1d1840 });
    this.sellText = makeText(scene, 26, 30, '');
    this.sellBtn = this.button('Vender', 62, uiColors.green, uiColors.greenDark, () => this.sell());
    this.sellBtn.setPosition(panelW - 68, 26);
    this.panel.add([scene.add.image(15, 35, 'icon_basket'), this.sellText, this.sellBtn.container]);

    const tabW = Math.floor((panelW - 12) / tabs.length);
    this.tabButtons = tabs.map((t, i) => {
      const active = t.id === this.tab;
      const b = new PixelButton(scene, { width: tabW, height: 18, text: t.label, fill: active ? uiColors.yellow : uiColors.panelLight, dark: active ? uiColors.yellowDark : 0x1d1840, textColor: active ? palette.k : palette.w, onPress: () => this.showTab(t.id) });
      if (active) b.label.setShadow(0, 0, palette.k, 0, false, false);
      b.setPosition(4 + i * (tabW + 2), 47);
      this.panel.add(b.container);
      return b;
    });
    this.rows = entries.map((id, i) => this.buildRow(id, 4 + Math.floor(i / perColumn) * colWidth, rowsTop + (i % perColumn) * rowHeight, colWidth - 3, rowHeight));
    this.focusGraphics = scene.add.graphics();
    this.panel.add(this.focusGraphics);
    this.focusables = [this.sellBtn, ...this.tabButtons, ...this.rows.flatMap((row) => [...row.buttons].reverse()), closeBtn];
    this.container.add(this.panel);
    this.refresh();
  }

  button(text, width, fill, dark, onPress) {
    return new PixelButton(this.scene, { width, height: 18, text, fill, dark, onPress, onDenied: () => this.denied() });
  }

  buildRow(id, x, y, w, rowHeight) {
    const scene = this.scene;
    const g = scene.add.graphics();
    const h = rowHeight - 1;
    drawPanel(g, x, y, w, h, uiColors.panelLight, { shadow: 0, border: 0x1d1840 });
    const seed = Boolean(crops[id]);
    const mid = y + Math.floor(h / 2);
    const tight = h < 24;
    const icon = scene.add.image(x + 13, mid, seed ? 'icon_' + id : 'icon_' + shopItems[id].icon);
    const name = makeText(scene, x + 25, tight ? mid - 6 : y + 1, '');
    const detail = makeText(scene, x + 25, y + h - 13, '', { color: palette.y }).setVisible(!tight);
    this.panel.add([g, icon, name, detail]);
    const row = { id, seed, icon, name, detail, buttons: [], friends: [], tight };
    const addButton = (text, width, onPress) => {
      const b = this.button(text, width, uiColors.green, uiColors.greenDark, onPress);
      b.setPosition(x + w - 3 - width - row.buttons.reduce((sum, other) => sum + other.width + 1, 0), mid - 9);
      this.panel.add(b.container);
      row.buttons.push(b);
    };
    if (seed) {
      addButton('+5', 24, () => this.buySeed(id, 5));
      addButton('+1', 24, () => this.buySeed(id, 1));
      // amigas: se ven al lado del precio
      if (!tight && crops[id].slot === 'bed') {
        const mates = cropOrder.filter((other) => areFriends(id, other)).slice(0, 3);
        row.friends = [scene.add.image(0, y + h - 7, 'icon_heart'), ...mates.map((other) => scene.add.image(0, y + h - 7, 'icon_' + other))];
        this.panel.add(row.friends);
      }
    } else addButton('Comprar', 56, () => this.buyItem(id));
    return row;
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
    const g = this.focusGraphics.clear();
    const button = this.focusables[this.focusIndex];
    if (!button || !this.keyboardUsed) return;
    const c = button.container;
    g.fillStyle(0xffe98a, 1).fillRect(c.x - 1, c.y - 2, button.width + 2, 1).fillRect(c.x - 1, c.y + button.height, button.width + 2, 1).fillRect(c.x - 2, c.y - 1, 1, button.height + 1).fillRect(c.x + button.width + 1, c.y - 1, 1, button.height + 1);
  }

  refresh() {
    const { state } = this.ctx;
    this.moneyText.setText(String(state.money));
    const dustX = 62 + this.moneyText.width + 12;
    this.dustIcon.setX(dustX).setVisible(state.stardust > 0);
    this.dustText.setX(dustX + 8).setText(state.stardust > 0 ? String(state.stardust) : '');
    const keep = reservedFor(state);
    const kept = Object.values(keep).reduce((sum, n) => sum + n, 0);
    const value = basketValue(state, keep);
    const count = basketCount(state);
    this.sellText.setText(!count ? 'Canasta vacía' : value ? '+$' + value + (kept ? ' (guarda ' + kept + ')' : '') : kept + ' para pedidos').setColor(value ? palette.Y : palette.s);
    this.sellBtn.setEnabled(value > 0);
    for (const row of this.rows) (row.seed ? this.refreshSeed : this.refreshItem).call(this, row, state);
    this.drawFocus();
    this.ctx.bus.emit('money');
  }

  refreshSeed(row, state) {
    const crop = crops[row.id];
    const unlocked = isCropUnlocked(state, row.id);
    const owned = state.seeds[row.id] || 0;
    const price = unlocked ? (crop.stardust ? crop.stardust + ' de polvo' : '$' + crop.cost) : 'vida ' + Math.round(crop.unlockLife * 100) + '%';
    row.name.setText(crop.name + (owned ? ' x' + owned : '') + (row.tight ? ' ' + price : '')).setColor(unlocked ? palette.w : palette.s);
    row.detail.setText(price).setColor(unlocked ? palette.y : palette.s);
    row.icon.setTexture(unlocked ? 'icon_' + row.id : 'icon_lock');
    row.friends.forEach((image, i) => image.setVisible(unlocked).setX(row.detail.x + row.detail.width + 11 + i * 14));
    const purse = crop.stardust ? state.stardust : state.money;
    const cost = crop.stardust || crop.cost;
    row.buttons[0].setEnabled(unlocked && purse >= cost * 5);
    row.buttons[1].setEnabled(unlocked && purse >= cost);
  }

  refreshItem(row, state) {
    const item = shopItems[row.id];
    const planet = currentPlanetState(state);
    const unlocked = isItemUnlocked(state, row.id);
    const have = item.robot ? planet.robots[item.robot] : 0;
    const done = (row.id === 'bigCan' && state.canCapacity >= 10) || (item.robot && have >= item.maxPerPlanet);
    const extra = item.robot ? ' ' + have + '/' + item.maxPerPlanet : row.id === 'fuel' ? ' tenés ' + state.fuel : '';
    const price = !unlocked ? 'vida ' + Math.round(item.unlockLife * 100) + '%' : done ? 'listo' + extra : '$' + item.price + extra;
    row.name.setText(item.name + (row.tight ? ' ' + price : '')).setColor(unlocked ? palette.w : palette.s);
    row.detail.setText(price).setColor(unlocked && !done ? palette.y : palette.s);
    row.icon.setTexture(unlocked ? 'icon_' + item.icon : 'icon_lock');
    row.buttons[0].setEnabled(unlocked && !done && state.money >= item.price);
  }

  denied() {
    this.ctx.sfx.play('denied');
    haptics.play('denied');
  }

  sell() {
    const amount = sellBasket(this.ctx.state, reservedFor(this.ctx.state));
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
