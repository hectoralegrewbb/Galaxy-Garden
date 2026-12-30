// Dithering ordenado (matrices de Bayer). Entre dos tonos vecinos no hay corte ni degrade liso: hay trama.
//   Sprites: trama de 2x2 (25, 50 y 75%). Se guarda como "tono mezclado" y se resuelve recien al pasar a
//   canvas, DESPUES de girar el dibujo, asi la trama queda siempre derecha.
//   Superficies grandes (cielo, planeta): trama de 4x4, pintada en la grilla de la pantalla.
// ?arte=plano (o #plano) dibuja todo con un solo color por pieza, para comparar
export const flatArt = typeof location !== 'undefined' && (/[?&]arte=plano/.test(location.search) || location.hash === '#plano');

const packed = new Map();

// '#rrggbb' a entero de ImageData (little endian: ABGR)
export function pack(hex) {
  let value = packed.get(hex);
  if (value === undefined) {
    const n = parseInt(hex.slice(1), 16);
    value = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    if (packed.size > 6000) packed.clear();
    packed.set(hex, value);
  }
  return value;
}

export const unpack = (value) => [value & 255, (value >> 8) & 255, (value >> 16) & 255];
export const repack = (r, g, b) => (0xff000000 | (Math.round(b) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0;

const order2 = [0, 2, 3, 1];
const order4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export const bayer4 = Float32Array.from(order4, (v) => (v + 0.5) / 16);
export const threshold = (x, y) => bayer4[(y & 3) * 4 + (x & 3)];

// ---- tonos mezclados (sprites) ----

const mark = 0x7f; // en el canal alfa: no es un color, es una mezcla
const blends = [];
const known = new Map();

// quarters: 1, 2 o 3 cuartos de b sobre a (colores ya empaquetados)
export function blend(a, b, quarters) {
  if (a === b) return a;
  const key = a + ':' + b + ':' + quarters;
  let id = known.get(key);
  if (id === undefined) {
    id = blends.push({ a, b, quarters }) - 1;
    known.set(key, id);
  }
  return ((mark << 24) | id) >>> 0;
}

export const isBlend = (value) => value >>> 24 === mark;

// Cambia un color, o los dos de una mezcla, con fn(r, g, b) -> [r, g, b]
export function mapColor(value, fn) {
  if (!isBlend(value)) return repack(...fn(...unpack(value)));
  const { a, b, quarters } = blends[value & 0xffffff];
  return blend(repack(...fn(...unpack(a))), repack(...fn(...unpack(b))), quarters);
}

// Convierte las mezclas en trama. ox, oy: ancla del sprite, para que la trama no salte al girar
export function resolveBlends(data, width, ox = 0, oy = 0) {
  const out = new Uint32Array(data.length);
  for (let i = 0; i < data.length; i += 1) {
    const value = data[i];
    if (!isBlend(value)) {
      out[i] = value;
      continue;
    }
    const { a, b, quarters } = blends[value & 0xffffff];
    const x = (i % width) - ox;
    const y = Math.floor(i / width) - oy;
    out[i] = order2[(y & 1) * 2 + (x & 1)] < quarters ? b : a;
  }
  return out;
}

// Tono v (0 a 3, con decimales) de una rampa. grain: 0 sin trama, 1 solo ajedrez, 2 trama completa
export function tone(ramp, v, grain = 2) {
  const top = ramp.length - 1;
  const at = Math.max(0, Math.min(top, v));
  const i = Math.min(top - 1, Math.floor(at));
  const f = at - i;
  if (flatArt) return ramp[1];
  if (grain === 0) return ramp[f < 0.5 ? i : i + 1];
  const quarters = grain === 1 ? (f < 0.32 ? 0 : f < 0.68 ? 2 : 4) : Math.floor(Math.max(0, Math.min(4.99, (f - 0.5) * 7 + 2.5)));
  if (quarters === 0) return ramp[i];
  if (quarters === 4) return ramp[i + 1];
  return blend(pack(ramp[i]), pack(ramp[i + 1]), quarters);
}

// Pincel en degrade: sirve como color en cualquier pieza del kit. Va del tono from al tono to entre dos puntos
export function slope(ramp, x0, y0, x1, y1, from = 1, to = 3, grain = 2) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const size = dx * dx + dy * dy || 1;
  return (x, y) => tone(ramp, from + (to - from) * Math.max(0, Math.min(1, ((x + 0.5 - x0) * dx + (y + 0.5 - y0) * dy) / size)), grain);
}

// ---- superficies grandes ----

// Elige entre tonos empaquetados vecinos con la trama de 4x4. sharp > 1 deja zonas lisas entre tramas
export function pick(tones, v, x, y, sharp = 1.5) {
  const top = tones.length - 1;
  const at = v < 0 ? 0 : v > top ? top : v;
  const i = at >= top ? top - 1 : Math.floor(at);
  if (flatArt) return tones[Math.round(at)];
  return (at - i - 0.5) * sharp + 0.5 > bayer4[(y & 3) * 4 + (x & 3)] ? tones[i + 1] : tones[i];
}
