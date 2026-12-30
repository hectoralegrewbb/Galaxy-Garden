// Teoria del color del juego. Todo se mezcla en OKLab/OKLCH, donde los pasos se ven parejos, y no en RGB:
//   mixHex -> mezcla perceptual (para el paso del tiempo)
//   mixHue -> viaja por el circulo cromatico sin pasar por gris (para degrades en el espacio)
//   hueRamp -> rampa con giro de tono: la luz va hacia el amarillo y la sombra hacia el violeta
const lightHue = 100;
const shadowHue = 292;

export function hexToInt(hex) {
  return parseInt(hex.slice(1), 16);
}

export function hexToRgb(hex) {
  const value = hexToInt(hex);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

export const rgbToHex = (rgb) => '#' + rgb.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');

const toLinear = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const toGamma = (v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);

const labs = new Map();
export function toLab(hex) {
  let lab = labs.get(hex);
  if (lab) return lab;
  const [r, g, b] = hexToRgb(hex).map((v) => toLinear(v / 255));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  lab = [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
  if (labs.size > 4000) labs.clear();
  labs.set(hex, lab);
  return lab;
}

function labToLinear([L, a, b]) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
}

export const fromLab = (lab) => rgbToHex(labToLinear(lab).map((v) => toGamma(Math.max(0, Math.min(1, v))) * 255));

export function toLch(hex) {
  const [L, a, b] = toLab(hex);
  return [L, Math.hypot(a, b), ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360];
}

// Si el color no existe en pantalla se le baja la saturacion, nunca el tono
export function fromLch([L, C, h]) {
  const rad = (h * Math.PI) / 180;
  const light = Math.max(0, Math.min(1, L));
  for (let c = Math.max(0, C); ; c -= 0.006) {
    const lab = [light, Math.cos(rad) * Math.max(0, c), Math.sin(rad) * Math.max(0, c)];
    if (c <= 0 || labToLinear(lab).every((v) => v > -0.002 && v < 1.002)) return fromLab(lab);
  }
}

const turn = (from, to) => ((to - from + 540) % 360) - 180;
const approach = (hue, goal, degrees) => hue + Math.sign(turn(hue, goal)) * Math.min(Math.abs(turn(hue, goal)), degrees);

export function mixHex(a, b, t) {
  if (t <= 0) return a;
  if (t >= 1) return b;
  const la = toLab(a);
  const lb = toLab(b);
  return fromLab(la.map((v, i) => v + (lb[i] - v) * t));
}

export function mixHue(a, b, t) {
  const [la, ca, ha] = toLch(a);
  const [lb, cb, hb] = toLch(b);
  // un gris no tiene tono propio: toma el del otro
  const from = ca < 0.02 ? hb : ha;
  const to = cb < 0.02 ? ha : hb;
  return fromLch([la + (lb - la) * t, ca + (cb - ca) * t, from + turn(from, to) * t]);
}

// Gira cada tono de una rampa [brillo, claro, medio, oscuro] segun cuanta luz recibe
const twist = [11, 4, 5, 17]; // grados
const richness = [1.05, 1.1, 1.12, 1.05]; // la saturacion maxima queda en los medios
const depth = [0.005, 0, -0.012, -0.03];
export function hueRamp(tones) {
  return tones.map((hex, i) => {
    const [L, C, h] = toLch(hex);
    const goal = i < 2 ? lightHue : shadowHue;
    if (C < 0.045 && i > 1) return fromLch([L + depth[i], Math.max(C, 0.016 + i * 0.011), approach(h, shadowHue, 40)]); // grises: sombra violacea
    return fromLch([L + depth[i], C * richness[i], approach(h, goal, twist[i])]);
  });
}

// Sube o baja la luz de un color girando el tono para el lado que corresponde
export function relight(hex, amount) {
  const [L, C, h] = toLch(hex);
  return fromLch([L + amount, C * (1 - Math.abs(amount) * 0.5), approach(h, amount > 0 ? lightHue : shadowHue, Math.abs(amount) * 190)]);
}

// n colores repartidos por una lista de paradas
export function gradient(stops, n, mix = mixHue) {
  return Array.from({ length: n }, (_, i) => {
    const at = (i / (n - 1)) * (stops.length - 1);
    const k = Math.min(stops.length - 2, Math.floor(at));
    return mix(stops[k], stops[k + 1], at - k);
  });
}
