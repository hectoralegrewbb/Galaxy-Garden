// Menu de semillas plegable (segun el boceto): en vertical sale del borde derecho,
// en horizontal sube desde abajo al centro. Cerrado queda una pestañita con flecha.
import { crops, cropOrder } from '../config/crops.js';
import { palette } from '../art/palette.js';
import { isCropUnlocked } from '../model/gameState.js';
import { drawPanel, makeText, uiColors } from './pixelUi.js';

const slotSize = 22;
const storageKey = 'galaxyGarden.drawer';

export class SeedDrawer {
  constructor(scene, ctx) {
    this.scene = scene;
    this.ctx = ctx;
    this.open = this.readOpen();
    this.container = scene.add.container(0, 0).setDepth(40);
    this.panel = scene.add.container(0, 0);
    this.panelGraphics = scene.add.graphics();
    this.panel.add(this.panelGraphics);
    this.slots = cropOrder.map((id) => {
      const g = scene.add.graphics();
      const icon = scene.add.image(0, 0, 'icon_' + crops[id].icon);
      const count = makeText(scene, 0, 0, '', { size: 8, color: palette.w });
      const zone = scene.add.zone(0, 0, slotSize, slotSize).setOrigin(0).setInteractive();
      zone.on('pointerdown', () => this.choose(id));
      this.panel.add([g, icon, count, zone]);
      return { id, g, icon, count, zone };
    });
    this.tab = scene.add.container(0, 0);
    this.tabGraphics = scene.add.graphics();
    this.tabArrow = scene.add.image(0, 0, 'icon_arrowLeft');
    this.tabIcon = scene.add.image(0, 0, 'icon_radish');
    this.tabZone = scene.add.zone(0, 0, 10, 10).setOrigin(0).setInteractive();
    this.tabZone.on('pointerdown', () => this.toggle());
    this.tab.add([this.tabGraphics, this.tabArrow, this.tabIcon, this.tabZone]);
    this.container.add([this.panel, this.tab]);
  }

  readOpen() {
    try {
      return localStorage.getItem(storageKey) === 'open';
    } catch (error) {
      return false;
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

  choose(id) {
    const state = this.ctx.state;
    if (!isCropUnlocked(state, id)) {
      this.ctx.sfx.play('denied');
      this.ctx.bus.emit('toast', crops[id].name + ': se desbloquea con más vida en el planeta');
      return;
    }
    this.ctx.bus.emit('cmd:selectCrop', id);
    if ((state.seeds[id] || 0) === 0) this.ctx.bus.emit('toast', 'No tenés semillas de ' + crops[id].name + ': comprá en la nave');
  }

  // vertical: borde derecho (celular parado). horizontal: abajo al centro (PC o apaisado)
  layout(width, height, bottomReserved) {
    this.width = width;
    this.height = height;
    this.vertical = height > width;
    const n = this.slots.length;
    const pad = 3;
    this.panelW = this.vertical ? slotSize + pad * 2 : n * slotSize + pad * 2;
    this.panelH = this.vertical ? n * slotSize + pad * 2 : slotSize + pad * 2;
    this.tabW = this.vertical ? 14 : 26;
    this.tabH = this.vertical ? 26 : 14;
    this.anchorY = this.vertical ? Math.round(height * 0.5 - this.panelH / 2) : height - this.panelH - bottomReserved;
    drawPanel(this.panelGraphics, 0, 0, this.panelW, this.panelH, uiColors.panel, { light: uiColors.panelLight });
    this.slots.forEach((slot, i) => {
      const sx = this.vertical ? pad : pad + i * slotSize;
      const sy = this.vertical ? pad + i * slotSize : pad;
      slot.x = sx;
      slot.y = sy;
      slot.icon.setPosition(sx + slotSize / 2, sy + slotSize / 2 - 2);
      slot.count.setPosition(sx + slotSize - 9, sy + slotSize - 10);
      slot.zone.setPosition(sx, sy);
    });
    this.tabGraphics.clear();
    drawPanel(this.tabGraphics, 0, 0, this.tabW, this.tabH, uiColors.panelLight, { light: 0x5a50a0 });
    this.tabZone.setSize(this.tabW + 8, this.tabH + 8).setPosition(-4, -4);
    if (this.tabZone.input) this.tabZone.input.hitArea.setTo(0, 0, this.tabW + 8, this.tabH + 8);
    this.place(false);
    this.refresh();
  }

  place(animate) {
    const w = this.width;
    const h = this.height;
    let panelX;
    let panelY;
    let tabX;
    let tabY;
    if (this.vertical) {
      panelY = this.anchorY;
      panelX = this.open ? w - this.panelW - 2 : w + 4;
      tabX = (this.open ? panelX : w) - this.tabW + 1;
      tabY = Math.round(h * 0.5 - this.tabH / 2);
      this.tabArrow.setTexture(this.open ? 'icon_arrowRight' : 'icon_arrowLeft');
      this.tabArrow.setPosition(5, 7);
      this.tabIcon.setPosition(7, 18);
    } else {
      panelX = Math.round((w - this.panelW) / 2);
      panelY = this.open ? this.anchorY : h + 4;
      tabX = Math.round((w - this.tabW) / 2);
      tabY = (this.open ? panelY : h) - this.tabH + 1;
      this.tabArrow.setTexture(this.open ? 'icon_arrowDown' : 'icon_arrowUp');
      this.tabArrow.setPosition(7, 7);
      this.tabIcon.setPosition(18, 7);
    }
    const targets = [
      [this.panel, panelX, panelY],
      [this.tab, tabX, tabY],
    ];
    for (const [obj, x, y] of targets) {
      this.scene.tweens.killTweensOf(obj);
      if (animate) this.scene.tweens.add({ targets: obj, x, y, duration: 220, ease: 'Back.Out' });
      else obj.setPosition(x, y);
    }
  }

  refresh() {
    const state = this.ctx.state;
    this.slots.forEach((slot) => {
      const unlocked = isCropUnlocked(state, slot.id);
      const count = state.seeds[slot.id] || 0;
      const selected = state.selectedCrop === slot.id;
      slot.g.clear();
      if (selected) {
        slot.g.fillStyle(uiColors.yellow, 1);
        slot.g.fillRect(slot.x, slot.y, slotSize, slotSize);
        slot.g.fillStyle(uiColors.panelLight, 1);
        slot.g.fillRect(slot.x + 2, slot.y + 2, slotSize - 4, slotSize - 4);
      }
      slot.icon.setTexture(unlocked ? 'icon_' + crops[slot.id].icon : 'icon_lock');
      slot.icon.setAlpha(unlocked && count > 0 ? 1 : 0.45);
      slot.count.setText(unlocked ? String(Math.min(99, count)) : '');
      slot.count.setX(slot.x + slotSize - 1 - slot.count.width);
    });
    this.tabIcon.setTexture('icon_' + crops[state.selectedCrop].icon);
  }

  // Area ocupada (para no tomar toques del mundo)
  contains(x, y) {
    const inPanel = x >= this.panel.x && x <= this.panel.x + this.panelW && y >= this.panel.y && y <= this.panel.y + this.panelH;
    const inTab = x >= this.tab.x - 4 && x <= this.tab.x + this.tabW + 4 && y >= this.tab.y - 4 && y <= this.tab.y + this.tabH + 4;
    return inPanel || inTab;
  }
}
