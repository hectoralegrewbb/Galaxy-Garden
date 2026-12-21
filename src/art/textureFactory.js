// Convierte los sprites de texto en texturas de Phaser, con contorno automatico.
import { palette } from './palette.js';
import { spriteDefs, iconDefs, miniDefs, bigIconDefs } from './spriteDefs.js';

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

export function buildTextures(scene) {
  for (const [key, def] of Object.entries(spriteDefs)) addCanvas(scene, key, rowsToCanvas(def.rows, def.outline));
  for (const [key, rows] of Object.entries(iconDefs)) addCanvas(scene, 'icon_' + key, rowsToCanvas(rows, true));
  for (const [key, rows] of Object.entries(bigIconDefs)) addCanvas(scene, key, rowsToCanvas(rows, true));
  for (const [key, rows] of Object.entries(miniDefs)) addCanvas(scene, key, rowsToCanvas(rows, false));
  makeSquare(scene, 'px1', 1, '#ffffff');
  makeSquare(scene, 'px2', 2, '#ffffff');
  makeSquare(scene, 'px3', 3, '#ffffff');
}
