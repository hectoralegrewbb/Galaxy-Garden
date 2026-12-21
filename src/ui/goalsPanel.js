// Panel de logros y metas: la proxima meta arriba y la lista con su progreso.
import { achievements } from '../config/achievements.js';
import { palette } from '../art/palette.js';
import { progressOf, targetOf, nextGoal } from '../model/achievements.js';
import { drawPanel, makeText, PixelButton, uiColors } from './pixelUi.js';

const rowHeight = 18;

export class GoalsPanel {
  constructor(scene, ctx) {
    this.scene = scene;
    this.ctx = ctx;
    this.container = scene.add.container(0, 0).setDepth(100).setVisible(false);
  }

  isOpen() {
    return this.container.visible;
  }

  toggle() {
    if (this.isOpen()) this.close();
    else if (!this.ctx.menuOpen) this.open();
  }

  open() {
    this.ctx.menuOpen = true;
    this.ctx.sfx.play('click');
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
    if (code === 'Escape' || code === 'KeyL' || code === 'Enter') this.close();
  }

  build() {
    const scene = this.scene;
    const state = this.ctx.state;
    const { width, height } = scene.scale.gameSize;
    this.container.removeAll(true);
    const dim = scene.add.rectangle(0, 0, width, height, 0x0d0a1c, 0.6).setOrigin(0).setInteractive();
    dim.on('pointerdown', () => this.close());
    this.container.add(dim);

    const columns = width >= 330 && height < 300 ? 2 : 1;
    const perColumn = Math.ceil(achievements.length / columns);
    const colWidth = Math.min(196, Math.floor((width - 14) / columns));
    const panelW = colWidth * columns + 8;
    const top = 34;
    const panelH = top + perColumn * rowHeight + 4;
    const px = Math.round((width - panelW) / 2);
    const py = Math.max(4, Math.round((height - panelH) / 2));
    const panel = scene.add.container(px, py);
    const g = scene.add.graphics();
    drawPanel(g, 0, 0, panelW, panelH, uiColors.panel, { light: uiColors.panelLight });
    const blocker = scene.add.zone(0, 0, panelW, panelH).setOrigin(0).setInteractive();
    panel.add([blocker, g]);
    const done = state.achievements.length;
    panel.add(scene.add.image(11, 10, 'icon_trophy'));
    panel.add(makeText(scene, 19, 6, 'LOGROS ' + done + '/' + achievements.length, { color: palette.y }));
    const next = nextGoal(state);
    const meta = makeText(scene, 8, 21, next ? 'Meta: ' + next.name : '¡Todos los logros!', { color: palette.l });
    panel.add(meta);
    const closeBtn = new PixelButton(scene, { width: 18, height: 16, icon: 'icon_close', fill: uiColors.red, dark: 0xa83440, onPress: () => this.close() });
    closeBtn.setPosition(panelW - 22, 3);
    // Volver a la pantalla de partidas (guarda antes)
    const slotsBtn = new PixelButton(scene, {
      width: 44,
      height: 16,
      text: 'Menú',
      textSize: 8,
      fill: uiColors.grey,
      dark: uiColors.greyDark,
      onPress: () => {
        this.close();
        this.ctx.bus.emit('cmd:toTitle');
      },
    });
    slotsBtn.setPosition(panelW - 22 - 48, 3);
    panel.add([closeBtn.container, slotsBtn.container]);

    achievements.forEach((item, i) => {
      const col = Math.floor(i / perColumn);
      const row = i % perColumn;
      const x = 4 + col * colWidth;
      const y = top + row * rowHeight;
      const w = colWidth - 4;
      const owned = state.achievements.includes(item.id);
      const target = targetOf(item, state);
      const value = progressOf(item, state);
      const rowG = scene.add.graphics();
      drawPanel(rowG, x, y, w, rowHeight - 2, owned ? 0x2f6b3a : uiColors.panelLight, { shadow: 0, border: 0x1d1840 });
      const barW = w - 26 - 44;
      rowG.fillStyle(0x1d1840, 1);
      rowG.fillRect(x + 20, y + 12, barW, 2);
      rowG.fillStyle(owned ? 0xb5e36a : 0xf6c945, 1);
      rowG.fillRect(x + 20, y + 12, Math.round(barW * (owned ? 1 : value / target)), 2);
      const star = scene.add.image(x + 10, y + 8, owned ? 'icon_starDone' : 'icon_starTodo');
      const name = makeText(scene, x + 20, y + 2, item.name, { color: owned ? palette.l : palette.w });
      const info = makeText(scene, x + w - 4, y + 2, owned ? '+$' + item.reward : value + '/' + target, { color: owned ? palette.Y : palette.s });
      info.setOrigin(1, 0);
      panel.add([rowG, star, name, info]);
    });
    this.container.add(panel);
  }
}
