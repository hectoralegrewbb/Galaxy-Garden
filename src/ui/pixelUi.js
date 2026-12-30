// Piezas de interfaz en pixel art: paneles redondeados, botones y textos con la fuente pixel.
import { palette, hexToInt } from '../art/palette.js';
import { fontFamily } from '../config/constants.js';

export const uiColors = {
  panel: hexToInt('#2a2457'),
  panelLight: hexToInt('#3a3274'),
  border: hexToInt(palette.k),
  shadow: hexToInt('#0d0a1c'),
  button: hexToInt('#6cb6f0'),
  buttonDark: hexToInt('#3f7fd0'),
  green: hexToInt(palette.g),
  greenDark: hexToInt(palette.G),
  yellow: hexToInt(palette.y),
  yellowDark: hexToInt(palette.O),
  grey: hexToInt(palette.S),
  greyDark: hexToInt('#4a5068'),
  cream: hexToInt(palette.w),
  red: hexToInt(palette.r),
};

// Panel del juego: esquinas redondeadas de 3 px, contorno, luz arriba, sombra abajo.
export function drawPanel(g, x, y, w, h, fill = uiColors.panel, options = {}) {
  const border = options.border ?? uiColors.border;
  const shadow = options.shadow ?? 2;
  x = Math.round(x);
  y = Math.round(y);
  w = Math.round(w);
  h = Math.round(h);
  if (shadow) g.fillStyle(uiColors.shadow, 0.5).fillRect(x + 3, y + h, w - 6, shadow).fillRect(x + 1, y + h - 1, w - 2, 1);
  g.fillStyle(border, 1).fillRect(x + 3, y, w - 6, h).fillRect(x, y + 3, w, h - 6).fillRect(x + 1, y + 1, w - 2, h - 2);
  g.fillStyle(fill, 1).fillRect(x + 3, y + 1, w - 6, h - 2).fillRect(x + 1, y + 3, w - 2, h - 6).fillRect(x + 2, y + 2, w - 4, h - 4);
  if (options.light !== undefined) g.fillStyle(options.light, 1).fillRect(x + 3, y + 1, w - 6, 1).fillRect(x + 2, y + 2, 1, 1).fillRect(x + w - 3, y + 2, 1, 1);
  if (options.light !== undefined && h > 60) {
    ditherRow(g, x + 3, y + 2, w - 6, 2, 0);
    ditherRow(g, x + 3, y + 3, w - 6, 4, 1);
  }
  if (options.dark !== undefined) g.fillStyle(options.dark, 1).fillRect(x + 3, y + h - 3, w - 6, 2).fillRect(x + 2, y + h - 4, w - 4, 1);
}

// Fila tramada: every 2 = ajedrez, 4 = uno de cada cuatro. phase corre la fila para que la trama encaje
function ditherRow(g, x, y, w, every, phase = 0) {
  for (let i = phase; i < w; i += every) g.fillRect(x + i, y, 1, 1);
}

// Barra de avance redondeada
export function drawBar(g, x, y, w, ratio, color = uiColors.green, light = 0xb5e36a) {
  g.fillStyle(uiColors.border, 1).fillRect(x + 1, y, w - 2, 6).fillRect(x, y + 1, w, 4);
  g.fillStyle(0x4a3f7a, 1).fillRect(x + 1, y + 1, w - 2, 4);
  const full = Math.round((w - 2) * Math.max(0, Math.min(1, ratio)));
  if (full > 0) g.fillStyle(color, 1).fillRect(x + 1, y + 1, full, 4).fillStyle(light, 1).fillRect(x + 1, y + 1, full, 1);
}

export function makeText(scene, x, y, text, options = {}) {
  const t = scene.add.text(Math.round(x), Math.round(y), text, {
    fontFamily,
    fontSize: (options.size || 8) + 'px',
    color: options.color || palette.w,
    align: options.align || 'left',
    wordWrap: options.wrap ? { width: options.wrap } : undefined,
    lineSpacing: options.lineSpacing ?? 1,
  });
  if (options.shadow !== false) t.setShadow(1, 1, palette.k, 0, false, true);
  if (options.origin) t.setOrigin(...options.origin);
  return t;
}

// Boton pixel: fondo, icono y/o texto. onPress se llama al soltar (o al apretar si holdable).
export class PixelButton {
  constructor(scene, options) {
    this.scene = scene;
    this.options = options;
    this.width = options.width;
    this.height = options.height;
    this.enabled = true;
    this.down = false;
    this.container = scene.add.container(0, 0);
    this.graphics = scene.add.graphics();
    this.container.add(this.graphics);
    if (options.icon) {
      this.icon = scene.add.image(0, 0, options.icon);
      if (options.iconScale) this.icon.setScale(options.iconScale);
      this.container.add(this.icon);
    }
    if (options.text !== undefined) {
      this.label = makeText(scene, 0, 0, options.text, { size: options.textSize || 8, color: options.textColor });
      this.label.setOrigin(0.5);
      this.container.add(this.label);
    }
    this.zone = scene.add.zone(0, 0, this.width, this.height).setOrigin(0).setInteractive();
    this.container.add(this.zone);
    this.zone.on('pointerdown', (pointer) => this.press(pointer));
    this.zone.on('pointerup', () => this.release(true));
    this.zone.on('pointerout', () => this.release(false));
    this.redraw();
  }

  press() {
    if (!this.enabled) {
      if (this.options.onDenied) this.options.onDenied();
      return;
    }
    this.down = true;
    this.redraw();
    if (this.options.onDown) this.options.onDown();
    if (this.options.onPress && this.options.fireOnDown) this.options.onPress();
  }

  release(inside) {
    if (!this.down) return;
    this.down = false;
    this.redraw();
    if (this.options.onUp) this.options.onUp();
    if (inside && this.enabled && this.options.onPress && !this.options.fireOnDown) this.options.onPress();
  }

  setEnabled(enabled) {
    if (this.enabled === enabled) return this;
    this.enabled = enabled;
    this.redraw();
    return this;
  }

  setColors(fill, dark) {
    this.options.fill = fill;
    this.options.dark = dark;
    this.redraw();
    return this;
  }

  setIcon(key) {
    if (this.icon && key) this.icon.setTexture(key).setVisible(true);
    else if (this.icon) this.icon.setVisible(false);
    return this;
  }

  setText(text) {
    if (this.label) this.label.setText(text);
    return this;
  }

  setPosition(x, y) {
    this.container.setPosition(Math.round(x), Math.round(y));
    return this;
  }

  setVisible(visible) {
    this.container.setVisible(visible);
    if (!visible) this.release(false);
    return this;
  }

  redraw() {
    const o = this.options;
    const g = this.graphics;
    const press = this.down ? 2 : 0;
    const fill = this.enabled ? o.fill ?? uiColors.button : 0x5a5478;
    const dark = this.enabled ? o.dark ?? uiColors.buttonDark : 0x3d3858;
    const { width: w, height: h } = this;
    // cuerpo con labio de 3 px: al apretar baja 2 y el labio se esconde
    g.clear();
    g.fillStyle(uiColors.border, 1).fillRect(3, press, w - 6, h - press).fillRect(1, press + 1, w - 2, h - press - 2).fillRect(0, press + 3, w, h - press - 6);
    g.fillStyle(dark, 1).fillRect(3, press + 1, w - 6, h - press - 2).fillRect(1, press + 3, w - 2, h - press - 6).fillRect(2, press + 2, w - 4, h - press - 4);
    const face = h - 4 - (press ? 1 : 0);
    g.fillStyle(fill, 1).fillRect(3, press + 1, w - 6, face - press).fillRect(1, press + 3, w - 2, face - press - 4).fillRect(2, press + 2, w - 4, face - press - 2);
    if (this.enabled) {
      // volumen con trama: la cara baja hacia el tono del labio
      g.fillStyle(dark, 1);
      ditherRow(g, 3, face - 1, w - 6, 2, 0);
      ditherRow(g, 2, face - 2, w - 4, 2, 1);
      ditherRow(g, 2, face - 3, w - 4, 4, 0);
      ditherRow(g, 2, face - 5, w - 4, 4, 2);
      g.fillStyle(0xffffff, 0.5).fillRect(3, press + 1, w - 6, 1).fillRect(2, press + 2, 1, 2);
      ditherRow(g, 3, press + 2, w - 6, 2, 0);
    }
    const cx = w / 2;
    const cy = Math.floor((h - 3) / 2) + press;
    let iconX = cx;
    if (this.icon && this.label && o.text) {
      iconX = 4 + this.icon.width / 2 + (o.iconPad || 2);
      this.label.setPosition(Math.round((iconX + this.icon.width / 2 + this.width) / 2), Math.round(cy));
    } else if (this.label) {
      this.label.setPosition(Math.round(cx), Math.round(cy));
    }
    if (this.icon) {
      this.icon.setPosition(Math.round(iconX), Math.round(cy));
      this.icon.setAlpha(this.enabled ? 1 : 0.5);
    }
    if (this.label) this.label.setAlpha(this.enabled ? 1 : 0.6);
  }

  destroy() {
    this.container.destroy();
  }
}
