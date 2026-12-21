// Paleta unica de Galaxy Garden. Todo el arte (sprites, planeta, UI y letras) sale de aca.
export const palette = {
  k: '#2b2135', // contorno
  K: '#463352', // sombra profunda
  w: '#f4f1e8',
  W: '#cfc8d8',
  c: '#e8d8b0',
  p: '#f2b98a',
  P: '#d98e6a',
  r: '#e0564a',
  R: '#a83440',
  o: '#f08a2a',
  O: '#c0602a',
  y: '#f6c945',
  Y: '#ffe98a',
  l: '#b5e36a',
  g: '#7cc65a',
  G: '#4a9a48',
  d: '#2f6b3a',
  i: '#d8f2ff',
  b: '#6cb6f0',
  B: '#3f7fd0',
  n: '#2a4a8a',
  T: '#e2bd84',
  t: '#b9854f',
  m: '#8a5a3a',
  M: '#5a3a2a',
  u: '#b79ae0',
  U: '#6a4a9a',
  z: '#dfe3ec',
  s: '#a3acc2',
  S: '#6c7590',
  e: '#ff9ab8',
  E: '#d0587e',
};

// Colores del planeta (suelo seco a vivo) y del espacio.
export const planetColors = {
  dryTop: ['#e2a868', '#c98a4e', '#a86c3a'],
  midTop: ['#c9c070', '#a7a352', '#7f8040'],
  greenTop: ['#9ad65c', '#6fb64a', '#4a9a48'],
  crust: ['#8a5a3a', '#734a32', '#5a3a2a', '#463352'],
  core: '#3a2a44',
  crack: '#7a4a2e',
  soilDry: ['#b9854f', '#8a5a3a'],
  soilWet: ['#6e4632', '#4e3226'],
};

export const spaceColors = {
  background: '#141029',
  backgroundAlt: '#1d1840',
  nebula: ['#2a2457', '#3a2a6a', '#24305e'],
  starColors: ['#f4f1e8', '#ffe98a', '#b8e4ff', '#ff9ab8'],
};

export function hexToInt(hex) {
  return parseInt(hex.slice(1), 16);
}

export function hexToRgb(hex) {
  const value = hexToInt(hex);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

export function mixHex(a, b, t) {
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  const out = ca.map((v, i) => Math.round(v + (cb[i] - v) * t));
  return '#' + out.map((v) => v.toString(16).padStart(2, '0')).join('');
}
