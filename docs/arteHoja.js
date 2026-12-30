// Hoja de contacto con todo el arte del juego, sacado del mismo codigo que lo dibuja.
import { PixelArt } from '../src/art/pixelArt.js';
import { bedArt, bedSize } from '../src/art/flora/beds.js';
import { drawTree, treeRecipes, treeSize } from '../src/art/flora/trees.js';
import { farmerFrames, robotFrames, neighborArt, critterFrames } from '../src/art/folk.js';
import { iconArt, bigArt } from '../src/art/icons.js';
import { propArt, cloudArt } from '../src/art/props.js';
import { produce } from '../src/art/flora/produce.js';

const zoom = Number(new URLSearchParams(location.search).get('zoom')) || 3;
function show(row, art, label) {
  const canvas = art.outlined().toCanvas();
  canvas.style.width = canvas.width * zoom + 'px';
  const figure = document.createElement('figure');
  figure.append(canvas, Object.assign(document.createElement('figcaption'), { textContent: label }));
  row.append(figure);
}
export function section(title) {
  const row = Object.assign(document.createElement('div'), { className: 'row' });
  document.body.append(Object.assign(document.createElement('h2'), { textContent: title }), row);
  return row;
}
const fruits = section('Frutos (r 5.5, 7.5 y 3.2)');
for (const id of Object.keys(produce)) for (const r of [5.5, 7.5, 3.2]) {
  const size = Math.ceil(r * 2 + 3);
  const art = new PixelArt(size, size);
  produce[id](art, size / 2, size / 2, r);
  show(fruits, art, r === 5.5 ? id : '');
}
const beds = section('Cultivos');
for (const [id, stages] of Object.entries(bedArt)) {
  if (typeof stages === 'function') continue;
  stages.forEach((draw, i) => {
    const [w, h] = bedSize(i + 1);
    const art = new PixelArt(w + 4, h + 2);
    draw(art, (w + 4) / 2, h + 1);
    show(beds, art, i === 2 ? id : '');
  });
}
const trees = section('Arboles');
for (const id of Object.keys(treeRecipes)) for (const stage of [1, 2, 'bloom', 3]) {
  const [w, h] = treeSize[stage] || treeSize[3];
  const art = new PixelArt(w, h);
  drawTree(art, w / 2, h - 1, id, stage);
  show(trees, art, stage === 3 ? id : '');
}
for (const [title, group] of Object.entries({ Granjero: farmerFrames, Robots: robotFrames, Vecinos: neighborArt, Bichitos: critterFrames, Planeta: propArt, Nubes: cloudArt, Iconos: iconArt, Botones: bigArt })) {
  const row = section(title);
  for (const [id, make] of Object.entries(group)) show(row, make(), id);
}
window.ready = true;
