// Frutos y verduras sueltos. La misma funcion dibuja el icono, el boton grande y la fruta del arbol:
// solo cambia el radio (r).
import { ramps } from '../palette.js';
import { slope, tone } from '../dither.js';

const { leaf, red, orange, yellow, pink, purple, blue, bark, cream, star, leafCool } = ramps;

export const berryBlue = ['#dfe9ff', '#7f97f5', '#4a5bd0', '#2d2f86'];
// Palta chica: mas clara que la copa para que se lea
const avocadoSmall = ['#f4f7a8', '#cfe86a', '#8fb63e', '#2b4a35'];

const topLeaf = (p, x, y, r) => {
  if (r < 3.4) return;
  p.line(x, y, x, y - Math.max(1, r * 0.3), bark[3]);
  p.leaf(x, y - r * 0.2, x + r * 0.8, y - r * 0.55, Math.max(2, r * 0.45), leaf);
};

const crown = (p, x, y, r, ramp = leaf) => {
  const n = r > 5 ? 2 : 1;
  for (let i = -n; i <= n; i += 1) p.leaf(x, y, x + i * r * 0.42, y - r * (0.95 - Math.abs(i) * 0.18), Math.max(1.6, r * 0.34), ramp);
};

export const produce = {
  radish: (p, x, y, r) => {
    crown(p, x, y - r * 0.35, r);
    p.blob(x, y + r * 0.25, r * 0.74, r * 0.68, pink);
    p.line(x, y + r * 0.8, x, y + r, pink[3]);
  },
  lettuce: (p, x, y, r) => {
    p.blob(x - r * 0.42, y + r * 0.1, r * 0.55, r * 0.62, leafCool);
    p.blob(x + r * 0.42, y + r * 0.1, r * 0.55, r * 0.62, leafCool);
    p.blob(x, y + r * 0.1, r * 0.72, r * 0.8, leaf);
    p.line(x, y - r * 0.4, x, y + r * 0.6, leaf[0]);
    if (r > 4) p.line(x, y, x - r * 0.35, y - r * 0.3, leaf[0]).line(x, y + r * 0.2, x + r * 0.35, y - r * 0.1, leaf[0]);
  },
  carrot: (p, x, y, r) => {
    crown(p, x, y - r * 0.4, r);
    for (let j = 0; j <= r * 1.35; j += 1) {
      const w = Math.max(0.6, r * 0.52 * (1 - j / (r * 1.5)));
      for (let i = -Math.ceil(w); i <= Math.ceil(w); i += 1) if (Math.abs(i) <= w) p.set(x + i, y - r * 0.4 + j, tone(orange, 1.7 + (i / Math.max(1, w)) * 1.1 + (j / r) * 0.25, r > 4 ? 2 : 0));
    }
    if (r > 4) p.set(x - 1, y - r * 0.1, orange[0]).set(x, y + r * 0.25, orange[3]).set(x + 1, y + r * 0.25, orange[3]);
  },
  tomato: (p, x, y, r) => {
    p.blob(x, y + r * 0.08, r * 0.94, r * 0.84, red);
    if (r > 3) for (const [dx, dy] of [[-0.5, -0.5], [0, -0.35], [0.5, -0.5], [0, -0.95]]) p.line(x, y - r * 0.68, x + dx * r, y + dy * r, leaf[2]);
    else p.set(x, y - r * 0.8, leaf[2]);
  },
  strawberry: (p, x, y, r) => {
    for (let j = 0; j <= r * 1.6; j += 1) {
      const t = j / (r * 1.6);
      const w = r * 0.86 * Math.sqrt(Math.max(0, 1 - t ** 1.7)) * (0.82 + 0.18 * Math.min(1, j / 2));
      for (let i = -Math.ceil(w); i <= Math.ceil(w); i += 1) if (Math.abs(i) <= w) p.set(x + i, y - r * 0.6 + j, tone(red, 1.2 + (i / Math.max(1, w)) * 0.8 + t * 1.3, r > 4 ? 2 : 0));
    }
    if (r > 3) for (const [dx, dy] of [[-0.4, 0], [0.3, -0.1], [0, 0.4], [-0.1, -0.25], [0.45, 0.3]]) p.set(x + dx * r, y + dy * r, yellow[1]);
    crown(p, x, y - r * 0.45, r * 0.62);
  },
  corn: (p, x, y, r) => {
    p.disc(x, y - r * 0.1, r * 0.46, r * 0.95, yellow[2]);
    p.eachIn(x, y - r * 0.1, r * 0.46, r * 0.95, (nx, ny, px, py) => ((px + py) % 2 === 0 ? (nx < 0.1 ? yellow[1] : yellow[2]) : nx < -0.3 ? yellow[0] : null));
    p.leaf(x, y + r, x - r * 0.75, y - r * 0.35, r * 0.6, leaf);
    p.leaf(x, y + r, x + r * 0.75, y - r * 0.2, r * 0.6, leaf);
  },
  sunflower: (p, x, y, r) => {
    const petals = r > 5 ? 12 : 8;
    for (let i = 0; i < petals; i += 1) {
      const a = (i / petals) * Math.PI * 2;
      p.leaf(x + Math.cos(a) * r * 0.3, y + Math.sin(a) * r * 0.3, x + Math.cos(a) * r, y + Math.sin(a) * r, Math.max(2, r * 0.46), yellow);
    }
    p.blob(x, y, r * 0.5, r * 0.5, bark, { gloss: false });
    if (r > 4) p.set(x - 1, y, bark[3]).set(x + 1, y - 1, bark[3]).set(x, y + 1, bark[1]);
  },
  pumpkin: (p, x, y, r) => {
    p.blob(x - r * 0.52, y + r * 0.12, r * 0.5, r * 0.72, orange);
    p.blob(x + r * 0.52, y + r * 0.12, r * 0.5, r * 0.72, orange, { gloss: false, bias: -0.25 });
    p.blob(x, y + r * 0.12, r * 0.52, r * 0.78, orange);
    p.line(x, y - r * 0.62, x + r * 0.2, y - r * 0.95, leaf[3], r > 5 ? 2 : 1);
  },
  watermelon: (p, x, y, r) => {
    p.blob(x, y + r * 0.05, r, r * 0.86, leafCool);
    p.eachIn(x, y + r * 0.05, r, r * 0.86, (nx, ny) => (Math.abs(Math.sin((nx / Math.sqrt(Math.max(0.08, 1 - ny * ny))) * 4.2)) < 0.42 ? leafCool[3] : null));
    p.set(x - r * 0.45, y - r * 0.4, leafCool[0]).set(x - r * 0.3, y - r * 0.5, leafCool[0]);
  },
  blueberry: (p, x, y, r) => {
    const berry = (bx, by, k) => {
      p.blob(bx, by, r * k, r * k, berryBlue);
      if (r > 3.5) p.set(bx, by - r * k * 0.35, berryBlue[3]).set(bx + 1, by - r * k * 0.35, berryBlue[3]);
    };
    if (r < 3.4) return berry(x, y, 0.9);
    berry(x + r * 0.42, y - r * 0.2, 0.5);
    berry(x - r * 0.42, y - r * 0.05, 0.54);
    berry(x + r * 0.1, y + r * 0.45, 0.54);
    p.leaf(x, y - r * 0.4, x + r * 0.2, y - r, r * 0.4, leaf);
  },
  pineapple: (p, x, y, r) => {
    crown(p, x, y - r * 0.2, r * 1.05, leafCool);
    p.blob(x, y + r * 0.42, r * 0.6, r * 0.66, yellow, { gloss: false });
    p.eachIn(x, y + r * 0.42, r * 0.6, r * 0.66, (nx, ny, px, py) => ((px + py) % 3 === 0 || (px - py + 60) % 3 === 0 ? (nx + ny > 0.3 ? yellow[3] : orange[2]) : null));
  },
  grape: (p, x, y, r) => {
    const k = Math.max(1.2, r * 0.32);
    const rows = r > 3.4 ? [[-0.62, -0.2], [0, -0.28], [0.62, -0.2], [-0.32, 0.25], [0.34, 0.25], [0, 0.72]] : [[-0.5, -0.3], [0.5, -0.3], [0, 0.45]];
    for (const [dx, dy] of rows) p.blob(x + dx * r, y + dy * r, k, k, purple);
    topLeaf(p, x, y - r * 0.4, r);
  },
  starflower: (p, x, y, r) => {
    for (let i = 0; i < 5; i += 1) {
      const a = -Math.PI / 2 + (i / 5) * Math.PI * 2;
      p.leaf(x + Math.cos(a) * r * 0.1, y + Math.sin(a) * r * 0.1, x + Math.cos(a) * r, y + Math.sin(a) * r, Math.max(2, r * 0.62), purple);
    }
    p.blob(x, y, r * 0.36, r * 0.36, star);
  },
  apple: (p, x, y, r) => {
    p.blob(x - r * 0.3, y + r * 0.1, r * 0.66, r * 0.82, red);
    p.blob(x + r * 0.32, y + r * 0.1, r * 0.64, r * 0.82, red, { gloss: false, bias: -0.2 });
    p.eachIn(x, y, r * 0.4, r * 0.7, (nx, ny) => (ny > -0.4 ? tone(red, 1.35 + ny * 0.9 + nx * 0.5, r > 4 ? 2 : 0) : null));
    topLeaf(p, x, y - r * 0.5, r);
  },
  orange: (p, x, y, r) => {
    p.blob(x, y + r * 0.06, r * 0.92, r * 0.9, orange);
    topLeaf(p, x, y - r * 0.7, r);
  },
  banana: (p, x, y, r) => {
    if (r < 3.4) return p.line(x - r * 0.5, y - r, x - r * 0.4, y + r * 0.4, yellow[1], 2).line(x - r * 0.2, y + r * 0.6, x + r * 0.6, y + r * 0.7, yellow[2], 2);
    p.eachIn(x, y, r, r, (nx, ny) => {
      const inner = Math.hypot(nx - 0.55, ny + 0.5);
      if (inner < 0.88) return null;
      return tone(yellow, 1 + (1.42 - inner) * 4);
    });
    p.set(x + r * 0.9, y + r * 0.45, bark[3]).set(x - r * 0.5, y - r * 0.85, bark[3]).set(x - r * 0.45, y - r * 0.95, bark[3]);
    return p;
  },
  lemon: (p, x, y, r) => {
    p.blob(x, y + r * 0.05, r * 0.88, r * 0.72, yellow);
    p.set(x + r * 0.9, y + r * 0.1, yellow[2]).set(x - r * 0.92, y, yellow[1]);
    topLeaf(p, x, y - r * 0.5, r);
  },
  cherry: (p, x, y, r) => {
    if (r < 3.4) return p.blob(x, y, r * 0.8, r * 0.8, red);
    p.line(x + r * 0.2, y - r * 0.95, x - r * 0.45, y + r * 0.1, leaf[3]).line(x + r * 0.2, y - r * 0.95, x + r * 0.5, y + r * 0.2, leaf[3]);
    p.blob(x - r * 0.45, y + r * 0.45, r * 0.5, r * 0.5, red);
    p.blob(x + r * 0.5, y + r * 0.5, r * 0.5, r * 0.5, red);
    p.leaf(x + r * 0.2, y - r * 0.9, x + r * 0.95, y - r * 0.6, r * 0.4, leaf);
    return p;
  },
  peach: (p, x, y, r) => {
    p.blob(x, y + r * 0.08, r * 0.92, r * 0.86, ['#fff0d0', '#ffc78a', '#fa9a72', '#c95f63']);
    if (r > 3.4) p.line(x + r * 0.1, y - r * 0.6, x + r * 0.25, y + r * 0.4, '#e27b66');
    topLeaf(p, x, y - r * 0.6, r);
  },
  avocado: (p, x, y, r) => {
    if (r < 3.4) return p.blob(x, y + 1, r * 0.8, r * 0.8, avocadoSmall).blob(x, y - r * 0.5, r * 0.5, r * 0.6, avocadoSmall);
    p.blob(x, y + r * 0.3, r * 0.76, r * 0.68, leafCool);
    p.blob(x - r * 0.04, y - r * 0.3, r * 0.48, r * 0.62, leafCool, { bias: 0.1 });
    p.disc(x, y + r * 0.28, r * 0.52, r * 0.46, slope(avocadoSmall, x - r * 0.5, y - r * 0.2, x + r * 0.5, y + r * 0.8, 0, 1.3));
    p.disc(x, y - r * 0.22, r * 0.28, r * 0.4, '#eef0a0');
    return p.blob(x, y + r * 0.34, r * 0.3, r * 0.3, bark);
  },
  coconut: (p, x, y, r) => {
    p.blob(x, y, r * 0.9, r * 0.88, bark);
    if (r < 3.4) return p;
    p.disc(x + r * 0.12, y + r * 0.1, r * 0.6, r * 0.56, slope(cream, x - r * 0.4, y - r * 0.4, x + r * 0.6, y + r * 0.6, 0.5, 2));
    return p.disc(x + r * 0.16, y + r * 0.14, r * 0.38, r * 0.34, blue[0]);
  },
  moon: (p, x, y, r) => {
    p.eachIn(x, y, r * 0.95, r * 0.95, (nx, ny) => (Math.hypot(nx - 0.5, ny + 0.22) < 0.78 ? null : tone(star, 0.75 + (nx * 0.55 + ny * 0.83) * 1.7, r > 3.4 ? 2 : 0)));
    if (r > 3.4) p.set(x + r * 0.5, y - r * 0.2, star[1]).set(x + r * 0.75, y + r * 0.25, star[2]);
  },
};
