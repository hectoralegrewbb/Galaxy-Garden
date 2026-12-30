// El kit de dibujo del juego. Todo el arte (plantas, robots, nave, iconos, retratos) sale de estas
// piezas, asi comparte luz (arriba a la izquierda), rampas de color, contorno y tamaño de pixel.
import { palette } from './palette.js';
import { flatArt, mapColor, pack, resolveBlends, tone } from './dither.js';

export { pack, unpack, slope, tone } from './dither.js';

// Azar fijo por dibujo: el mismo sprite sale siempre igual
export function noise(seed) {
  let a = (seed * 2654435761) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class PixelArt {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.data = new Uint32Array(width * height);
  }

  static fromRows(rows, colors = palette) {
    const art = new PixelArt(Math.max(...rows.map((r) => r.length)), rows.length);
    rows.forEach((row, y) => [...row].forEach((ch, x) => ch !== '.' && colors[ch] && art.set(x, y, colors[ch])));
    return art;
  }

  // color: '#rrggbb', un tono mezclado (numero) o un pincel (x, y) -> color
  set(x, y, color) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 0 || y < 0 || x >= this.width || y >= this.height) return this;
    const value = typeof color === 'function' ? color(x, y) : color;
    this.data[y * this.width + x] = !value ? 0 : typeof value === 'number' ? value : pack(value);
    return this;
  }

  filled(x, y) {
    return x >= 0 && y >= 0 && x < this.width && y < this.height && this.data[y * this.width + x] !== 0;
  }

  rect(x, y, w, h, color) {
    for (let j = 0; j < h; j += 1) for (let i = 0; i < w; i += 1) this.set(x + i, y + j, color);
    return this;
  }

  // Rectangulo con las esquinas comidas (r = 1 o 2)
  round(x, y, w, h, color, r = 1) {
    for (let j = 0; j < h; j += 1) {
      const edge = Math.min(j, h - 1 - j);
      const cut = edge < r ? r - edge : 0;
      this.rect(x + cut, y + j, w - cut * 2, 1, color);
    }
    return this;
  }

  disc(cx, cy, rx, ry, color) {
    return this.eachIn(cx, cy, rx, ry, () => color);
  }

  eachIn(cx, cy, rx, ry, pick) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y += 1) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x += 1) {
        const nx = (x + 0.5 - cx) / rx;
        const ny = (y + 0.5 - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        const color = pick(nx, ny, x, y);
        if (color) this.set(x, y, color);
      }
    }
    return this;
  }

  // Volumen redondo con la luz del juego: el tono baja al alejarse de un foco arriba a la izquierda y
  // entre tono y tono va trama. Los dibujos muy chicos quedan lisos para que se lean.
  // ramp: [brillo, claro, medio, oscuro]. bias > 0 aclara, < 0 oscurece.
  blob(cx, cy, rx, ry, ramp, { gloss = true, bias = 0, grain } = {}) {
    const small = Math.min(rx, ry);
    const level = grain ?? (small < 3.6 ? 0 : small < 6 ? 1 : 2);
    return this.eachIn(cx, cy, rx, ry, (nx, ny) => {
      const away = Math.hypot(nx + 0.38, ny + 0.5) - bias;
      const v = away < 0.86 ? 0.5 + (away - 0.34) * 1.92 : 1.5 + (away - 0.86) * 2.25;
      return tone(ramp, gloss ? v : Math.max(1, v), level);
    });
  }

  line(x0, y0, x1, y1, color, thick = 1) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const x = x0 + (x1 - x0) * t;
      const y = y0 + (y1 - y0) * t;
      if (thick <= 1) this.set(x, y, color);
      else this.rect(Math.round(x - (thick - 1) / 2), Math.round(y - (thick - 1) / 2), thick, thick, color);
    }
    return this;
  }

  // Tallo: linea con el lado izquierdo iluminado
  stem(points, ramp, thick = 2) {
    for (let i = 1; i < points.length; i += 1) {
      const [x0, y0] = points[i - 1];
      const [x1, y1] = points[i];
      this.line(x0, y0, x1, y1, ramp[2], thick);
      if (thick > 1) this.line(x0 - (thick - 1) / 2, y0, x1 - (thick - 1) / 2, y1, ramp[1]);
    }
    return this;
  }

  // Hoja en punta de (x0,y0) a (x1,y1): mitad clara, mitad oscura
  leaf(x0, y0, x1, y1, width, ramp) {
    const length = Math.hypot(x1 - x0, y1 - y0) || 1;
    const ux = (x1 - x0) / length;
    const uy = (y1 - y0) / length;
    const half = width / 2;
    const reach = Math.ceil(length + width);
    const midX = (x0 + x1) / 2;
    const midY = (y0 + y1) / 2;
    // el lado de arriba a la izquierda es el claro
    const side = -uy * -0.55 + ux * -0.83 > 0 ? 1 : -1;
    for (let y = Math.floor(midY - reach); y <= midY + reach; y += 1) {
      for (let x = Math.floor(midX - reach); x <= midX + reach; x += 1) {
        const dx = x - x0;
        const dy = y - y0;
        const along = (dx * ux + dy * uy) / length;
        if (along < -0.02 || along > 1.02) continue;
        const across = -dx * uy + dy * ux;
        const limit = half * Math.sin(Math.PI * Math.min(1, Math.max(0, along)) ** 0.8) + 0.35;
        if (Math.abs(across) > limit) continue;
        // la nervadura corta la luz; a lo largo, la punta recibe mas que la base
        const lit = across * side;
        if (flatArt || width < 4.5 || length < 9) this.set(x, y, lit > 0.3 ? ramp[1] : lit > -limit * 0.45 ? ramp[2] : ramp[3]);
        else this.set(x, y, tone(ramp, lit > 0.3 ? 1.75 - along * 1.35 : 2.9 - along * 0.95 + (lit < -limit * 0.45 ? 0.5 : 0), width < 6 ? 1 : 2));
      }
    }
    return this;
  }

  // Copa de arbol o mata: lobulos redondos de atras hacia adelante y toques de hoja
  canopy(cx, cy, rx, ry, ramp, { lobes = 7, seed = 1, ticks = 10 } = {}) {
    const rnd = noise(seed);
    this.disc(cx, cy + ry * 0.1, rx * 0.86, ry * 0.86, ramp[3]);
    const list = [];
    for (let i = 0; i < lobes; i += 1) {
      const a = (i / lobes) * Math.PI * 2 + 0.35 + rnd() * 0.3;
      list.push([cx + Math.cos(a) * rx * 0.56, cy + Math.sin(a) * ry * 0.54, 0.46 + rnd() * 0.08]);
    }
    list.sort((a, b) => b[1] - a[1]);
    list.push([cx - rx * 0.06, cy - ry * 0.1, 0.56]);
    for (const [x, y, k] of list) {
      const low = (y - cy) / ry;
      this.blob(x, y, rx * k, ry * k * 1.02, ramp, { bias: -low * 0.62 - 0.08, gloss: low < 0.05 });
    }
    // toques: hojitas claras donde da la luz y oscuras abajo
    for (let i = 0; i < ticks; i += 1) {
      const a = rnd() * Math.PI * 2;
      const d = Math.sqrt(rnd()) * 0.74;
      const x = Math.round(cx + Math.cos(a) * d * rx);
      const y = Math.round(cy + Math.sin(a) * d * ry);
      const lit = -(Math.cos(a) * 0.55 + Math.sin(a) * 0.83) * d;
      const color = lit > 0.2 ? ramp[0] : lit > -0.15 ? ramp[1] : ramp[2];
      this.set(x, y, color).set(x + 1, y, color).set(x + (lit > 0 ? -1 : 2), y + 1, color);
    }
    return this;
  }

  stamp(other, x, y, flip = false) {
    for (let j = 0; j < other.height; j += 1) {
      for (let i = 0; i < other.width; i += 1) {
        const value = other.data[j * other.width + (flip ? other.width - 1 - i : i)];
        if (!value) continue;
        const tx = x + i;
        const ty = y + j;
        if (tx >= 0 && ty >= 0 && tx < this.width && ty < this.height) this.data[ty * this.width + tx] = value;
      }
    }
    return this;
  }

  clone() {
    const copy = new PixelArt(this.width, this.height);
    copy.data.set(this.data);
    return copy;
  }

  // Cambia cada color con fn(r, g, b) -> [r, g, b]. La trama se conserva
  recolor(fn) {
    const copy = this.clone();
    const done = new Map();
    for (let i = 0; i < copy.data.length; i += 1) {
      const value = copy.data[i];
      if (!value) continue;
      if (!done.has(value)) done.set(value, mapColor(value, fn));
      copy.data[i] = done.get(value);
    }
    return copy;
  }

  // Contorno de 1 px por fuera. Devuelve un dibujo nuevo con 1 px de aire alrededor.
  outlined(color = palette.k) {
    const out = new PixelArt(this.width + 2, this.height + 2);
    out.stamp(this, 1, 1);
    const ink = pack(color);
    for (let y = 0; y < out.height; y += 1) {
      for (let x = 0; x < out.width; x += 1) {
        if (out.data[y * out.width + x]) continue;
        const ix = x - 1;
        const iy = y - 1;
        if (this.filled(ix - 1, iy) || this.filled(ix + 1, iy) || this.filled(ix, iy - 1) || this.filled(ix, iy + 1)) out.data[y * out.width + x] = ink;
      }
    }
    return out;
  }

  // ox, oy: ancla del dibujo; fija la trama para que no salte entre giros
  toCanvas(ox = 0, oy = 0) {
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, this.width);
    canvas.height = Math.max(1, this.height);
    canvas.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(resolveBlends(this.data, this.width, ox, oy).buffer), this.width, this.height), 0, 0);
    return canvas;
  }
}

// Scale2x: agranda al doble redondeando los escalones (base para girar sin romper el dibujo)
export function scale2x(art) {
  const { width: w, height: h, data } = art;
  const out = new PixelArt(w * 2, h * 2);
  const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : data[y * w + x]);
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      const p = at(x, y);
      const a = at(x, y - 1);
      const r = at(x + 1, y);
      const l = at(x - 1, y);
      const d = at(x, y + 1);
      const i = y * 2 * w * 2 + x * 2;
      out.data[i] = l === a && l !== d && a !== r ? a : p;
      out.data[i + 1] = a === r && a !== l && r !== d ? r : p;
      out.data[i + w * 2] = d === l && d !== r && l !== a ? l : p;
      out.data[i + w * 2 + 1] = r === d && r !== a && d !== l ? d : p;
    }
  }
  return out;
}
