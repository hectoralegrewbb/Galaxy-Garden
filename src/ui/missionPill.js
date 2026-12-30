// La carta en curso, siempre a mano: quien la mando, que pide y cuanto falta. Tocarla abre el cuaderno.
import { neighbors } from '../config/neighbors.js';
import { palette } from '../art/palette.js';
import { letterProgress, readyOrders } from '../model/book.js';
import { drawBar, drawPanel, makeText, uiColors } from './pixelUi.js';

const height = 30;
const homeX = 3;

export class MissionPill {
  constructor(scene, ctx, onOpen) {
    this.scene = scene;
    this.ctx = ctx;
    this.container = scene.add.container(0, 0).setDepth(35);
    this.graphics = scene.add.graphics();
    this.face = scene.add.image(16, 15, 'face_abuela');
    this.text = makeText(scene, 32, 3, '');
    this.count = makeText(scene, 0, 0, '', { color: palette.Y }).setOrigin(1, 0);
    this.zone = scene.add.zone(0, 0, 10, height).setOrigin(0).setInteractive();
    this.zone.on('pointerdown', () => onOpen(this.tab));
    this.container.add([this.graphics, this.face, this.text, this.count, this.zone]);
    this.allowed = true;
    this.key = '';
  }

  layout(width, screenHeight, top) {
    const portrait = screenHeight > width;
    this.width = portrait ? width - 6 : Math.min(176, Math.round(width * 0.42));
    this.container.setPosition(homeX, portrait ? top + 2 : 27);
    this.zone.setSize(this.width, height);
    this.zone.input.hitArea.setTo(0, 0, this.width, height);
    this.key = '';
  }

  // Lo que hay para mostrar, o null
  content() {
    const { state } = this.ctx;
    const progress = letterProgress(state);
    const orders = readyOrders(state);
    if (progress && state.book.status !== 'incoming') {
      const { letter, value, target } = progress;
      const { status } = state.book;
      if (status === 'unread') return { from: letter.from, text: 'Carta nueva de\n' + neighbors[letter.from].name, tone: 'new' };
      if (status === 'ready') return { from: letter.from, text: '¡Cumpliste!\nTocá para cobrar', tone: 'ready' };
      return { from: letter.from, text: letter.goal.text, count: value + '/' + target, ratio: value / target, tone: 'active' };
    }
    if (orders) return { from: state.book.orders.find((o) => o).from, text: 'Pedido listo\npara entregar', tone: 'ready', tab: 'orders' };
    return null;
  }

  update() {
    const data = this.allowed && !this.ctx.menuOpen ? this.content() : null;
    this.container.setVisible(Boolean(data));
    if (!data) return;
    this.tab = data.tab || 'letter';
    const key = [data.from, data.text, data.count, data.tone, this.width].join('|');
    if (key === this.key) return;
    const changed = this.key && this.key.split('|')[3] !== data.tone;
    this.key = key;
    const g = this.graphics.clear();
    const look = { new: [0x7a4a9a, 0xb79ae0], ready: [0x2f6b3a, 0x7cc65a], active: [uiColors.panel, uiColors.panelLight] }[data.tone];
    drawPanel(g, 0, 0, this.width, height, look[0], { light: look[1] });
    this.face.setTexture('face_' + data.from);
    this.count.setText(data.count || '').setPosition(this.width - 6, 3);
    this.text.setWordWrapWidth(this.width - 40 - (data.count ? this.count.width + 2 : 0)).setText(data.text).setColor(data.tone === 'active' ? palette.w : palette.Y);
    if (data.tone === 'active' && this.text.height < 14) drawBar(g, 32, 18, this.width - 40, data.ratio, uiColors.yellow, 0xffe98a);
    if (changed) {
      this.scene.tweens.killTweensOf(this.container);
      this.scene.tweens.add({ targets: this.container, x: { from: homeX, to: homeX + 3 }, duration: 60, yoyo: true, repeat: 3, onComplete: () => this.container.setX(homeX) });
    }
  }

  get bottom() {
    return this.container.visible ? this.container.y + height : this.container.y;
  }

  contains(x, y) {
    const c = this.container;
    return c.visible && x >= c.x && x <= c.x + this.width && y >= c.y && y <= c.y + height;
  }
}
