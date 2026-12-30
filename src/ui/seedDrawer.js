// Bolsa de semillas: muestra solo las que tenes. En vertical sale del borde derecho; apaisado, desde
// abajo al centro. Cerrada queda una pestaña con la semilla elegida y cuantas quedan.
import { seedOrder } from '../config/crops.js';
import { palette } from '../art/palette.js';
import { drawPanel, makeText, uiColors } from './pixelUi.js';

const cell = 25;
const pad = 3;
const storageKey = 'galaxyGarden.drawer';

export class SeedDrawer {
  constructor(scene, ctx) {
    this.scene = scene;
    this.ctx = ctx;
    this.open = this.readOpen();
    this.container = scene.add.container(0, 0).setDepth(40);
    this.panel = scene.add.container(0, 0);
    this.panelGraphics = scene.add.graphics();
    this.empty = makeText(scene, 6, 6, 'Sin semillas:\ncomprá en la nave', { color: palette.s });
    this.panel.add([this.panelGraphics, this.empty]);
    this.slots = seedOrder.map((id) => {
      const icon = scene.add.image(0, 0, 'icon_' + id);
      const count = makeText(scene, 0, 0, '').setOrigin(1, 0);
      const zone = scene.add.zone(0, 0, cell, cell).setOrigin(0).setInteractive();
      zone.on('pointerdown', () => ctx.bus.emit('cmd:selectCrop', id));
      this.panel.add([icon, count, zone]);
      return { id, icon, count, zone };
    });
    this.tab = scene.add.container(0, 0);
    this.tabGraphics = scene.add.graphics();
    this.tabArrow = scene.add.image(0, 0, 'icon_arrowLeft');
    this.tabIcon = scene.add.image(0, 0, 'icon_radish');
    this.tabCount = makeText(scene, 0, 0, '').setOrigin(0.5, 0);
    this.tabZone = scene.add.zone(0, 0, 10, 10).setOrigin(0).setInteractive();
    this.tabZone.on('pointerdown', () => this.toggle());
    this.tab.add([this.tabGraphics, this.tabArrow, this.tabIcon, this.tabCount, this.tabZone]);
    this.container.add([this.panel, this.tab]);
  }

  readOpen() {
    try {
      return localStorage.getItem(storageKey) !== 'closed';
    } catch (error) {
      return true;
    }
  }

  toggle() {
    this.open = !this.open;
    try {
      localStorage.setItem(storageKey, this.open ? 'open' : 'closed');
    } catch (error) {
      // sin almacenamiento
    }
    this.ctx.sfx.play('click');
    this.place(true);
  }

  owned() {
    return this.slots.filter((slot) => (this.ctx.state.seeds[slot.id] || 0) > 0);
  }

  layout(width, height) {
    this.width = width;
    this.height = height;
    this.vertical = height > width;
    const shown = this.owned();
    this.shownKey = shown.map((slot) => slot.id).join(',');
    this.slots.forEach((slot) => [slot.icon, slot.count, slot.zone].forEach((o) => o.setVisible(shown.includes(slot))));
    this.empty.setVisible(!shown.length);
    // en vertical entran entre los avisos y los botones; despues abre otra columna
    const perLine = this.vertical ? Math.max(4, Math.floor((height - 215) / cell)) : Math.max(5, Math.floor((width - 210) / cell));
    const lines = Math.max(1, Math.ceil(shown.length / perLine));
    const longest = Math.min(perLine, Math.max(1, shown.length));
    this.panelW = shown.length ? (this.vertical ? lines : longest) * cell + pad * 2 : this.empty.width + 12;
    this.panelH = shown.length ? (this.vertical ? longest : lines) * cell + pad * 2 : this.empty.height + 11;
    shown.forEach((slot, i) => {
      const along = (i % perLine) * cell;
      const across = Math.floor(i / perLine) * cell;
      slot.x = pad + (this.vertical ? across : along);
      slot.y = pad + (this.vertical ? along : across);
      slot.icon.setPosition(slot.x + 11, slot.y + 11);
      slot.count.setPosition(slot.x + cell - 2, slot.y + 13);
      slot.zone.setPosition(slot.x, slot.y);
    });
    this.tabW = this.vertical ? 22 : 40;
    this.tabH = this.vertical ? 42 : 22;
    this.tabGraphics.clear();
    drawPanel(this.tabGraphics, 0, 0, this.tabW, this.tabH, uiColors.panelLight, { light: 0x5a50a0 });
    this.tabZone.setSize(this.tabW + 8, this.tabH + 8).setPosition(-4, -4);
    this.tabZone.input.hitArea.setTo(0, 0, this.tabW + 8, this.tabH + 8);
    this.place(false);
    this.refresh();
  }

  place(animate) {
    const { width: w, height: h } = this;
    let targets;
    if (this.vertical) {
      const middle = Math.round(h * 0.46);
      const panelX = this.open ? w - this.panelW + 2 : w + 4;
      targets = [[this.panel, panelX, Math.round(middle - this.panelH / 2)], [this.tab, (this.open ? panelX : w + 2) - this.tabW + 2, Math.round(middle - this.tabH / 2)]];
      this.tabArrow.setTexture(this.open ? 'icon_arrowRight' : 'icon_arrowLeft').setPosition(10, 7);
      this.tabIcon.setPosition(10, 20);
      this.tabCount.setPosition(11, 28);
    } else {
      const panelY = this.open ? h - this.panelH + 2 : h + 4;
      targets = [[this.panel, Math.round((w - this.panelW) / 2), panelY], [this.tab, Math.round((w - this.tabW) / 2), (this.open ? panelY : h + 2) - this.tabH + 2]];
      this.tabArrow.setTexture(this.open ? 'icon_arrowDown' : 'icon_arrowUp').setPosition(8, 10);
      this.tabIcon.setPosition(21, 10);
      this.tabCount.setPosition(33, 5);
    }
    for (const [obj, x, y] of targets) {
      this.scene.tweens.killTweensOf(obj);
      if (animate) this.scene.tweens.add({ targets: obj, x, y, duration: 220, ease: 'Back.Out' });
      else obj.setPosition(x, y);
    }
  }

  refresh() {
    if (!this.width) return;
    const { state } = this.ctx;
    const shown = this.owned();
    if (shown.map((slot) => slot.id).join(',') !== this.shownKey) {
      this.layout(this.width, this.height);
      return;
    }
    const g = this.panelGraphics.clear();
    drawPanel(g, 0, 0, this.panelW, this.panelH, uiColors.panel, { light: uiColors.panelLight });
    shown.forEach((slot) => {
      const selected = state.selectedCrop === slot.id;
      if (selected) g.fillStyle(uiColors.yellow, 1).fillRect(slot.x + 1, slot.y, cell - 2, cell).fillRect(slot.x, slot.y + 1, cell, cell - 2).fillStyle(0x5a4a9a, 1).fillRect(slot.x + 1, slot.y + 1, cell - 2, cell - 2);
      slot.count.setText(String(Math.min(99, state.seeds[slot.id]))).setColor(selected ? palette.Y : palette.w);
    });
    const left = state.seeds[state.selectedCrop] || 0;
    this.tabIcon.setTexture('icon_' + state.selectedCrop).setAlpha(left ? 1 : 0.4);
    this.tabCount.setText(String(Math.min(99, left)));
  }

  // Area ocupada (para no tomar toques del mundo)
  contains(x, y) {
    const inside = (o, w, h, m) => x >= o.x - m && x <= o.x + w + m && y >= o.y - m && y <= o.y + h + m;
    return this.container.visible && (inside(this.panel, this.panelW, this.panelH, 0) || inside(this.tab, this.tabW, this.tabH, 4));
  }
}
