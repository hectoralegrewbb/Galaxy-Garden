// Avisos en pantalla: pista del tutorial, mensajes cortos, desbloqueos y cosas que vuelan al contador.
import { palette } from '../art/palette.js';
import { drawPanel, makeText, uiColors } from './pixelUi.js';

export class Notices {
  constructor(scene, ctx) {
    this.scene = scene;
    this.ctx = ctx;
    this.hintBox = scene.add.container(0, 0).setDepth(50).setVisible(false);
    this.flyDepth = 120;
    this.hintGraphics = scene.add.graphics();
    this.hintText = makeText(scene, 0, 0, '', { color: palette.w, lineSpacing: 2 });
    this.hintBox.add([this.hintGraphics, this.hintText]);
    this.toastBox = scene.add.container(0, 0).setDepth(110).setVisible(false);
    this.toastGraphics = scene.add.graphics();
    this.toastText = makeText(scene, 0, 0, '', { color: palette.Y, align: 'center', lineSpacing: 2 });
    this.toastBox.add([this.toastGraphics, this.toastText]);
    this.toastTime = 0;
    const bus = ctx.bus;
    const on = (name, fn) => {
      bus.on(name, fn, this);
      scene.events.once('shutdown', () => bus.off(name, fn, this));
    };
    on('hint', (text) => this.setHint(text));
    on('toast', (text) => this.toast(text, palette.Y));
    on('unlock', (text) => this.toast(text, palette.l, 3.6, true));
    on('harvestFly', (info) => this.fly(info.icon, info.x, info.y, 'basket', info.amount));
    on('coinBurst', (amount, text) => this.coinBurst(amount, text));
  }

  layout(width, height, top) {
    this.width = width;
    this.height = height;
    this.top = top;
    this.maxW = Math.min(width - 16, 300);
    this.setHint(this.hint, true);
  }

  setMode(mode) {
    this.mode = mode;
  }

  setHintAllowed(allowed) {
    this.hintAllowed = allowed;
    this.setHint(this.hint, true);
  }

  hintVisible() {
    return this.hintBox.visible;
  }

  setHint(text, silent = false) {
    this.hint = text;
    if (!text || this.hintAllowed === false) {
      this.hintBox.setVisible(false);
      return;
    }
    this.hintText.setWordWrapWidth(this.maxW - 14).setText(text);
    const w = Math.min(this.maxW, this.hintText.width + 14);
    const h = this.hintText.height + 8;
    this.hintGraphics.clear();
    drawPanel(this.hintGraphics, 0, 0, w, h, 0x24305e, { light: 0x3f5a9a });
    this.hintText.setPosition(7, 3);
    this.hintBox.setPosition(Math.round((this.width - w) / 2), this.top).setVisible(true);
    if (!silent) {
      this.hintBox.setAlpha(0);
      this.scene.tweens.add({ targets: this.hintBox, alpha: 1, duration: 300 });
    }
  }

  toast(text, color, seconds = 2.4, big = false) {
    this.toastText.setColor(color).setWordWrapWidth(this.maxW - 14).setText(text);
    const w = Math.min(this.maxW, this.toastText.width + 14);
    const h = this.toastText.height + 8;
    this.toastGraphics.clear();
    drawPanel(this.toastGraphics, 0, 0, w, h, big ? 0x2f6b3a : uiColors.panel, { light: big ? 0x4a9a48 : uiColors.panelLight });
    this.toastText.setPosition(7, 3);
    let y = this.ctx.menuOpen ? Math.round(this.height - h - 8) : this.hintBox.visible ? Math.round(this.hintBox.y + this.hintText.height + 14) : this.top;
    if (this.mode === 'galaxy' && !this.ctx.menuOpen) y = Math.round(this.height - h - 10);
    else if (this.mode === 'planet' && !this.ctx.menuOpen) y = Math.round(this.height - h - (this.height > this.width ? 64 : 10));
    this.toastBox.setPosition(Math.round((this.width - w) / 2), y).setVisible(true).setAlpha(1);
    this.scene.tweens.killTweensOf(this.toastBox);
    this.toastBox.y += 6;
    this.scene.tweens.add({ targets: this.toastBox, y, duration: 200, ease: 'Back.Out' });
    this.toastTime = seconds;
  }

  update(dt) {
    if (this.toastTime > 0) {
      this.toastTime -= dt;
      if (this.toastTime <= 0) this.scene.tweens.add({ targets: this.toastBox, alpha: 0, duration: 250, onComplete: () => this.toastBox.setVisible(false) });
    }
  }

  // Un icono vuela desde el mundo hasta el contador (canasta o plata)
  fly(icon, x, y, target, amount = 1) {
    const hud = this.scene;
    const dest = target === 'basket' ? hud.basketIcon : hud.moneyIcon;
    for (let i = 0; i < Math.min(amount, 4); i += 1) {
      const image = hud.add.image(x, y, icon).setDepth(this.flyDepth);
      const midX = x + (Math.random() - 0.5) * 30;
      const midY = y - 18 - Math.random() * 10;
      hud.tweens.add({
        targets: image,
        x: midX,
        y: midY,
        duration: 220,
        delay: i * 70,
        ease: 'Quad.Out',
        onComplete: () =>
          hud.tweens.add({
            targets: image,
            x: dest.x,
            y: dest.y,
            duration: 380,
            ease: 'Quad.In',
            onComplete: () => {
              image.destroy();
              this.bump(dest);
            },
          }),
      });
    }
    const label = makeText(hud, x, y - 10, '+' + amount, { color: palette.l }).setOrigin(0.5).setDepth(this.flyDepth);
    hud.tweens.add({ targets: label, y: y - 26, alpha: 0, duration: 800, onComplete: () => label.destroy() });
  }

  // text: aviso propio; false = sin aviso (lo da otro, como un logro)
  coinBurst(amount, text) {
    const hud = this.scene;
    const coins = Math.min(10, 3 + Math.floor(amount / 15));
    for (let i = 0; i < coins; i += 1) {
      const x = this.width / 2 + (Math.random() - 0.5) * 60;
      const y = this.height / 2 + (Math.random() - 0.5) * 30;
      hud.time.delayedCall(i * 50, () => this.fly('icon_coin', x, y, 'money', 1));
    }
    if (text !== false) this.toast(text || 'Vendiste la cosecha: +$' + amount, palette.Y, 2);
  }

  bump(target) {
    this.scene.tweens.killTweensOf(target);
    // saltito en pixeles enteros, sin agrandar el icono
    target.setY(10);
    this.scene.tweens.add({ targets: target, y: 14, duration: 180, ease: 'Bounce.Out' });
    if (target === this.scene.moneyIcon) this.ctx.sfx.play('coin');
  }
}
