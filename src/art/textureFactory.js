// Convierte los sprites de texto en texturas de Phaser, con contorno automatico.
import { palette } from './palette.js';
import { spriteDefs, iconDefs, miniDefs, bigIconDefs } from './spriteDefs.js';
import { orchardSprites, orchardIcons, orchardMinis, orchardBigIcons } from './orchardDefs.js';
import { lifeSprites, lifeIcons } from './lifeDefs.js';

const outlineColor = palette.k;

function rowsToCanvas(rows, withOutline) {
  const pad = withOutline ? 1 : 0;
  const width = Math.max(...rows.map((r) => r.length)) + pad * 2;
  const height = rows.length + pad * 2;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  const filled = new Uint8Array(width * height);
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x += 1) {
      const ch = row[x];
      if (ch === '.' || !palette[ch]) continue;
      ctx.fillStyle = palette[ch];
      ctx.fillRect(x + pad, y + pad, 1, 1);
      filled[(y + pad) * width + x + pad] = ch === 'k' ? 2 : 1;
    }
  });
  if (withOutline) {
    ctx.fillStyle = outlineColor;
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        if (filled[y * width + x]) continue;
        const near =
          (x > 0 && filled[y * width + x - 1] === 1) ||
          (x < width - 1 && filled[y * width + x + 1] === 1) ||
          (y > 0 && filled[(y - 1) * width + x] === 1) ||
          (y < height - 1 && filled[(y + 1) * width + x] === 1);
        if (near) ctx.fillRect(x, y, 1, 1);
      }
    }
  }
  return canvas;
}

function addCanvas(scene, key, canvas) {
  if (scene.textures.exists(key)) scene.textures.remove(key);
  scene.textures.addCanvas(key, canvas);
}

function makeSquare(scene, key, size, color) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, size, size);
  addCanvas(scene, key, canvas);
}

// Pixel de color solido (las RenderTexture no respetan el tinte, asi que cada color es su propia textura)
export function colorKey(scene, color, width = 1, height = 1) {
  const hex = color.toString(16).padStart(6, '0');
  const key = 'c_' + hex + '_' + width + 'x' + height;
  if (!scene.textures.exists(key)) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#' + hex;
    ctx.fillRect(0, 0, width, height);
    scene.textures.addCanvas(key, canvas);
  }
  return key;
}

// Version marchita de un sprite: mas marron y apagada, con el mismo contorno
function makeWilted(scene, key) {
  const source = scene.textures.get(key).getSourceImage();
  const canvas = document.createElement('canvas');
  canvas.width = source.width;
  canvas.height = source.height;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(source, 0, 0);
  const image = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const d = image.data;
  const outline = [0x2b, 0x21, 0x35];
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3] || (d[i] === outline[0] && d[i + 1] === outline[1] && d[i + 2] === outline[2])) continue;
    d[i] = Math.round(d[i] * 0.45 + 0xb9 * 0.55 * 0.9);
    d[i + 1] = Math.round(d[i + 1] * 0.45 + 0x85 * 0.55 * 0.9);
    d[i + 2] = Math.round(d[i + 2] * 0.45 + 0x4f * 0.55 * 0.9);
  }
  ctx.putImageData(image, 0, 0);
  addCanvas(scene, key + '_wilt', canvas);
}

export function buildTextures(scene) {
  for (const [key, def] of Object.entries({ ...spriteDefs, ...orchardSprites, ...lifeSprites })) addCanvas(scene, key, rowsToCanvas(def.rows, def.outline));
  for (const [key, rows] of Object.entries({ ...iconDefs, ...orchardIcons, ...lifeIcons })) addCanvas(scene, 'icon_' + key, rowsToCanvas(rows, true));
  for (const [key, rows] of Object.entries({ ...bigIconDefs, ...orchardBigIcons })) addCanvas(scene, key, rowsToCanvas(rows, true));
  for (const [key, rows] of Object.entries({ ...miniDefs, ...orchardMinis })) addCanvas(scene, key, rowsToCanvas(rows, false));
  const growing = ['radish', 'carrot', 'tomato', 'sunflower', 'lettuce', 'strawberry', 'corn', 'pumpkin', 'appleTree', 'bananaTree'];
  ['sprout', 'orangeTree2', 'appleTreeBig2', ...growing.flatMap((name) => [name + '1', name + '2'])].forEach((key) => makeWilted(scene, key));
  makeSquare(scene, 'px1', 1, '#ffffff');
  makeSquare(scene, 'px2', 2, '#ffffff');
  makeSquare(scene, 'px3', 3, '#ffffff');
}
