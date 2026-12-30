// Logo del titulo: letras gordas redondeadas con volumen, dibujadas con el mismo kit.
import { ramps } from './palette.js';
import { PixelArt, scale2x, tone } from './pixelArt.js';

const letters = {
  G: ['.####', '##...', '##.##', '##..#', '.####'],
  A: ['.###.', '##.##', '#####', '##.##', '##.##'],
  L: ['##...', '##...', '##...', '##...', '#####'],
  X: ['##.##', '##.##', '.###.', '##.##', '##.##'],
  Y: ['##.##', '##.##', '.###.', '.##..', '.##..'],
  R: ['####.', '##.##', '####.', '##.##', '##.##'],
  D: ['####.', '##.##', '##.##', '##.##', '####.'],
  E: ['#####', '##...', '####.', '##...', '#####'],
  N: ['##.##', '###.#', '#####', '#.###', '##.##'],
};

function word(text, ramp) {
  const cell = 1;
  const small = new PixelArt(text.length * 6 * cell - 1, 5);
  [...text].forEach((ch, i) => letters[ch].forEach((row, y) => [...row].forEach((c, x) => c === '#' && small.set(i * 6 + x, y, ramp[1]))));
  const big = scale2x(scale2x(small)); // 4 px por celda, con las esquinas suavizadas
  const out = new PixelArt(big.width, big.height + 3);
  const at = (x, y) => big.filled(x, y);
  // canto oscuro abajo
  for (let y = 0; y < big.height; y += 1) for (let x = 0; x < big.width; x += 1) if (at(x, y)) out.rect(x, y + 1, 1, 3, ramp[3]);
  for (let y = 0; y < big.height; y += 1) for (let x = 0; x < big.width; x += 1) {
    if (!at(x, y)) continue;
    out.set(x, y, !at(x, y - 1) || !at(x, y - 2) ? ramp[0] : tone(ramp, 0.7 + (y / big.height) * 1.7));
  }
  return out;
}

export function logoArt() {
  const top = word('GALAXY', ramps.yellow);
  const bottom = word('GARDEN', ramps.leaf);
  const p = new PixelArt(top.width + 8, 56);
  p.stamp(top, 4, 4).stamp(bottom, 4, 30);
  // brote en la Y y estrellita
  p.leaf(top.width - 1, 6, top.width - 9, 0, 6, ramps.leaf).leaf(top.width - 1, 6, top.width + 6, 0, 6, ramps.leaf);
  return p;
}
