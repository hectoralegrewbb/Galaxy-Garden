// El cuaderno: la carta en curso, los pedidos de los vecinos y los logros. Se abre desde el buzon,
// el boton del libro, la tarjeta de mision o la tecla L.
import { crops } from '../config/crops.js';
import { achievements } from '../config/achievements.js';
import { neighbors, neighborOrder } from '../config/neighbors.js';
import { palette } from '../art/palette.js';
import { progressOf, targetOf } from '../model/achievements.js';
import { canDeliver, claimLetter, currentLetter, deliverOrder, letterProgress, ordersOpen, readLetter, readyOrders, swapOrder } from '../model/book.js';
import { drawBar, drawPanel, makeText, PixelButton, uiColors } from './pixelUi.js';
import { haptics } from '../systems/haptics.js';

const tabs = [
  { id: 'letter', label: 'Cartas' },
  { id: 'orders', label: 'Pedidos' },
  { id: 'goals', label: 'Logros' },
];
const paper = 0xf6eccb;
const inkColor = '#4a3548';
const ink = (scene, x, y, text, options = {}) => makeText(scene, x, y, text, { color: inkColor, shadow: false, ...options });

export class BookPanel {
  constructor(scene, ctx) {
    this.scene = scene;
    this.ctx = ctx;
    this.container = scene.add.container(0, 0).setDepth(100).setVisible(false);
    this.tab = 'letter';
    this.page = 0;
  }

  isOpen() {
    return this.container.visible;
  }

  toggle(tab) {
    if (this.isOpen()) this.close();
    else if (!this.ctx.menuOpen) this.open(tab);
  }

  open(tab) {
    const { state } = this.ctx;
    this.ctx.menuOpen = true;
    this.ctx.sfx.play('click');
    this.tab = tab || (['unread', 'ready'].includes(state.book.status) ? 'letter' : readyOrders(state) ? 'orders' : this.tab);
    this.build();
    this.container.setVisible(true).setAlpha(0);
    this.scene.tweens.add({ targets: this.container, alpha: 1, duration: 140 });
  }

  close() {
    if (!this.isOpen()) return;
    this.ctx.sfx.play('click');
    this.container.setVisible(false);
    this.container.removeAll(true);
    this.ctx.menuOpen = false;
  }

  handleKey(code) {
    if (!this.isOpen()) return;
    const index = tabs.findIndex((t) => t.id === this.tab);
    if (code === 'Escape' || code === 'KeyL') this.close();
    else if (code === 'ArrowRight' || code === 'KeyD') this.show(tabs[(index + 1) % 3].id);
    else if (code === 'ArrowLeft' || code === 'KeyA') this.show(tabs[(index + 2) % 3].id);
    else if ((code === 'Enter' || code === 'Space') && this.primary) this.primary();
  }

  show(tab) {
    this.tab = tab;
    this.page = 0;
    this.ctx.sfx.play('click');
    this.build();
  }

  build() {
    const { scene } = this;
    const { width, height } = scene.scale.gameSize;
    const { state } = this.ctx;
    this.primary = null;
    this.container.removeAll(true);
    const dim = scene.add.rectangle(0, 0, width, height, 0x0d0a1c, 0.6).setOrigin(0).setInteractive();
    dim.on('pointerdown', () => this.close());
    this.container.add(dim);
    this.w = Math.min(width - 8, height > width ? 230 : 404);
    const full = Math.min(height - 8, height > width ? 356 : 232);
    // en vertical la hoja se ajusta al contenido, con el borde de arriba siempre en el mismo lugar
    this.h = height > width ? Math.min(full, { letter: 262, orders: 32 + Math.max(1, state.book.orders.length) * 100, goals: full }[this.tab]) : full;
    this.panel = scene.add.container(Math.round((width - this.w) / 2), Math.round((height - full) / 2));
    const g = scene.add.graphics();
    drawPanel(g, 0, 0, this.w, this.h, uiColors.panel, { light: uiColors.panelLight });
    this.panel.add([scene.add.zone(0, 0, this.w, this.h).setOrigin(0).setInteractive(), g]);
    this.container.add(this.panel);
    const tabW = Math.floor((this.w - 34) / 3);
    tabs.forEach((t, i) => {
      const active = t.id === this.tab;
      const badge = (t.id === 'letter' && ['unread', 'ready'].includes(state.book.status)) || (t.id === 'orders' && readyOrders(state) > 0);
      const b = this.button({ width: tabW, height: 20, text: t.label, fill: active ? uiColors.yellow : uiColors.panelLight, dark: active ? uiColors.yellowDark : 0x1d1840, textColor: active ? palette.k : palette.w, onPress: () => this.show(t.id) }, 4 + i * (tabW + 1), 4);
      if (active) b.label.setShadow(0, 0, palette.k, 0, false, false);
      if (badge && !active) this.panel.add(scene.add.graphics().fillStyle(0x2b2135, 1).fillRect(i * (tabW + 1) + tabW - 4, 5, 7, 7).fillStyle(0xff6f7d, 1).fillRect(i * (tabW + 1) + tabW - 3, 6, 5, 5));
    });
    this.button({ width: 22, height: 20, icon: 'icon_close', fill: uiColors.red, dark: 0xa83440, onPress: () => this.close() }, this.w - 26, 4);
    ({ letter: this.buildLetter, orders: this.buildOrders, goals: this.buildGoals })[this.tab].call(this, g);
  }

  button(options, x, y) {
    const b = new PixelButton(this.scene, options).setPosition(x, y);
    this.panel.add(b.container);
    return b;
  }

  // Premio en iconos: monedas, semillas, combustible y polvo
  prize(prize, x, y, dark = true) {
    const { scene } = this;
    const list = [];
    if (prize.money) list.push(['icon_coin', prize.money]);
    if (prize.stardust) list.push(['icon_stardust', prize.stardust]);
    if (prize.fuel) list.push(['icon_fuel', prize.fuel]);
    for (const [id, n] of Object.entries(prize.seeds || {})) list.push(['icon_' + id, 'x' + n]);
    let cx = x;
    for (const [icon, amount] of list) {
      const image = scene.add.image(cx + 7, y + 6, icon);
      const text = (dark ? ink : makeText)(scene, cx + 16, y, String(amount));
      this.panel.add([image, text]);
      cx += 20 + text.width;
    }
    return cx;
  }

  // ---- cartas ----

  buildLetter(g) {
    const { scene, ctx } = this;
    const { state } = ctx;
    const letter = currentLetter(state);
    const top = 27;
    const footer = 34;
    const h = this.h - top - footer;
    drawPanel(g, 5, top, this.w - 10, h, paper, { shadow: 0, light: 0xffffff });
    this.buildHearts(g, this.h - footer + 3);
    if (!letter || state.book.status === 'incoming') {
      this.panel.add(ink(scene, this.w / 2, top + h / 2 - 12, letter ? 'La próxima carta\nviene en camino.' : 'Leíste todas las cartas.\nLos pedidos siguen llegando.', { align: 'center' }).setOrigin(0.5, 0));
      return;
    }
    if (state.book.status === 'unread') {
      readLetter(state);
      ctx.sfx.play('mail');
      ctx.bus.emit('book:read', letter);
    }
    const from = neighbors[letter.from];
    drawPanel(g, 10, top + 5, 32, 32, 0xb99be6, { shadow: 0 });
    const { value, target } = letterProgress(state);
    const ready = state.book.status === 'ready';
    const bodyW = this.w - 28;
    const body = ink(scene, 13, top + 42, letter.text, { wrap: bodyW, lineSpacing: 2 });
    this.panel.add([scene.add.image(26, top + 21, 'face_' + letter.from), ink(scene, 47, top + 7, letter.title, { color: '#a8324a' }), ink(scene, 47, top + 20, from.name), body]);
    let y = body.y + body.height + 5;
    if (letter.gift) {
      const label = ink(scene, 13, y, 'Te manda:', { color: '#8a5a3a' });
      this.panel.add(label);
      this.prize(letter.gift, 17 + label.width, y);
      y += 17;
    }
    // la meta y el premio quedan siempre al pie de la hoja
    const boxH = 50;
    y = Math.max(y, top + h - boxH - 5);
    drawPanel(g, 10, y, this.w - 20, boxH, ready ? 0xbfe08a : 0xe8d3a0, { shadow: 0, border: 0xb08d68 });
    this.panel.add([ink(scene, 16, y + 3, ready ? letter.thanks : letter.goal.text, { wrap: this.w - 34 })]);
    if (ready) {
      this.primary = () => this.claim();
      this.button({ width: 74, height: 20, text: 'Cobrar', fill: uiColors.green, dark: uiColors.greenDark, onPress: () => this.claim() }, this.w - 90, y + boxH - 23);
      this.prize(letter.reward, 15, y + boxH - 18);
    } else {
      drawBar(g, 16, y + 19, this.w - 74, value / target, uiColors.yellow, 0xffe98a);
      const amount = ink(scene, this.w - 16, y + 15, value + '/' + target).setOrigin(1, 0);
      const label = ink(scene, 16, y + boxH - 18, 'Premio:', { color: '#8a5a3a' });
      this.panel.add([amount, label]);
      this.prize(letter.reward, 20 + label.width, y + boxH - 18);
    }
  }

  claim() {
    const result = claimLetter(this.ctx.state);
    if (!result) return;
    this.reward(result.letter.reward.money || 0, result.gift, result.letter.from);
    this.build();
  }

  reward(money, gift, from) {
    const { ctx } = this;
    ctx.sfx.play('sell');
    haptics.play('unlock');
    if (money) ctx.bus.emit('coinBurst', money, false);
    if (gift) ctx.bus.emit('unlock', neighbors[from].name + ' te regala: ' + gift.text.toLowerCase());
    ctx.bus.emit('book:changed');
    ctx.bus.emit('selection', ctx.state.selectedCrop);
  }

  // Los cinco vecinos y cuanto te quieren
  buildHearts(g, y) {
    const { scene } = this;
    const step = Math.floor((this.w - 10) / neighborOrder.length);
    neighborOrder.forEach((id, i) => {
      const x = 5 + i * step;
      drawPanel(g, x + 1, y, step - 2, 28, uiColors.panelLight, { shadow: 0, border: 0x1d1840 });
      this.panel.add([scene.add.image(x + 15, y + 14, 'face_' + id), makeText(scene, x + step - 7, y + 14, String(this.ctx.state.book.hearts[id] || 0), { color: palette.e }).setOrigin(1, 0), scene.add.image(x + step - 10, y + 8, 'icon_heart')]);
    });
  }

  // ---- pedidos ----

  buildOrders(g) {
    const { scene, ctx } = this;
    const { state } = ctx;
    const top = 28;
    if (!ordersOpen(state) || !state.book.orders.length) {
      this.panel.add(makeText(scene, this.w / 2, this.h / 2 - 12, ordersOpen(state) ? 'Ahora no hay pedidos.\nEn un ratito llegan más.' : 'Los pedidos empiezan\nun poco más adelante,\ncon la carta del Chef.', { align: 'center', color: palette.s }).setOrigin(0.5, 0));
      return;
    }
    const gap = 4;
    const cardH = Math.min(96, Math.floor((this.h - top - 4) / Math.max(1, this.h > 232 || this.w <= 230 ? state.book.orders.length : 3)) - gap);
    const roomy = cardH >= 86;
    state.book.orders.forEach((order, i) => {
      const y = top + i * (cardH + gap);
      const ready = canDeliver(state, order);
      drawPanel(g, 5, y, this.w - 10, cardH, paper, { shadow: 0, light: 0xffffff });
      drawPanel(g, 9, y + 4, 32, 32, ready ? 0x97d95a : 0xb99be6, { shadow: 0 });
      this.panel.add([scene.add.image(25, y + 20, 'face_' + order.from), ink(scene, 46, y + 4, neighbors[order.from].name, { color: '#a8324a' }), ink(scene, 46, y + 16, neighbors[order.from].lines[order.line], { wrap: this.w - 62 })]);
      let x = roomy ? 14 : 46;
      const itemsY = roomy ? y + 44 : y + cardH - 19;
      for (const [id, n] of Object.entries(order.items)) {
        const have = Math.min(n, state.basket[id] || 0);
        const text = ink(scene, x + 17, itemsY, have + '/' + n, { color: have >= n ? '#2f6b3a' : '#a8324a' });
        this.panel.add([scene.add.image(x + 8, itemsY + 5, 'icon_' + id), text]);
        x += 24 + text.width;
      }
      const buttonY = y + cardH - 23;
      const deliver = this.button({ width: 66, height: 20, text: 'Entregar', fill: uiColors.green, dark: uiColors.greenDark, onPress: () => this.deliver(order.id), onDenied: () => this.missing(order) }, this.w - 100, buttonY);
      deliver.setEnabled(ready);
      if (ready && !this.primary) this.primary = () => this.deliver(order.id);
      this.button({ width: 23, height: 20, icon: 'icon_swap', fill: uiColors.grey, dark: uiColors.greyDark, onPress: () => this.swap(order.id) }, this.w - 33, buttonY);
      if (roomy) this.prize({ money: order.money }, 12, buttonY + 4);
      else this.prize({ money: order.money }, Math.min(x + 2, this.w - 140), itemsY);
    });
  }

  missing(order) {
    this.ctx.sfx.play('denied');
    const lack = Object.entries(order.items).filter(([id, n]) => (this.ctx.state.basket[id] || 0) < n).map(([id]) => crops[id].name.toLowerCase());
    this.ctx.bus.emit('toast', 'Falta ' + lack.join(' y ') + '. No hay apuro');
  }

  deliver(id) {
    const result = deliverOrder(this.ctx.state, id);
    if (!result) return;
    this.reward(result.order.money, result.gift, result.order.from);
    this.build();
  }

  swap(id) {
    swapOrder(this.ctx.state, id);
    this.ctx.sfx.play('click');
    this.build();
  }

  // ---- logros ----

  buildGoals(g) {
    const { scene } = this;
    const { state } = this.ctx;
    const top = 28;
    const footer = 24;
    const columns = this.w > 300 ? 2 : 1;
    const rowH = 21;
    const perColumn = Math.floor((this.h - top - footer) / rowH);
    const perPage = perColumn * columns;
    const pages = Math.ceil(achievements.length / perPage);
    const colW = Math.floor((this.w - 8) / columns);
    achievements.slice(this.page * perPage, (this.page + 1) * perPage).forEach((item, i) => {
      const x = 4 + Math.floor(i / perColumn) * colW;
      const y = top + (i % perColumn) * rowH;
      const owned = state.achievements.includes(item.id);
      const target = targetOf(item, state);
      const value = progressOf(item, state);
      drawPanel(g, x, y, colW - 2, rowH - 1, owned ? 0x2f6b3a : uiColors.panelLight, { shadow: 0, border: 0x1d1840 });
      const info = makeText(scene, x + colW - 7, y + 1, owned ? '+$' + item.reward : value + '/' + target, { color: owned ? palette.Y : palette.s }).setOrigin(1, 0);
      const label = makeText(scene, x + 22, y + 1, owned ? item.name : item.text, { color: owned ? palette.l : palette.w });
      info.setVisible(label.x + label.width + 4 < info.x - info.width); // si no entran los dos, alcanza con la barra
      this.panel.add([scene.add.image(x + 11, y + 10, owned ? 'icon_star' : 'icon_starEmpty'), label, info]);
      drawBar(g, x + 22, y + 13, colW - 32, owned ? 1 : value / target, owned ? uiColors.green : uiColors.yellow, owned ? 0xb5e36a : 0xffe98a);
    });
    const y = this.h - footer + 1;
    this.panel.add([scene.add.image(13, y + 10, 'icon_trophy'), makeText(scene, 23, y + 4, state.achievements.length + '/' + achievements.length, { color: palette.y })]);
    this.button({ width: 96, height: 20, text: 'Guardar y salir', fill: uiColors.grey, dark: uiColors.greyDark, onPress: () => {
      this.close();
      this.ctx.bus.emit('cmd:toTitle');
    } }, this.w - 100, y);
    if (pages > 1) this.button({ width: 40, height: 20, text: this.page + 1 + '/' + pages, icon: 'icon_arrowRight', onPress: () => {
      this.page = (this.page + 1) % pages;
      this.ctx.sfx.play('click');
      this.build();
    } }, this.w - 144, y);
  }
}
