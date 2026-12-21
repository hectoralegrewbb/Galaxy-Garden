// Medidas generales. El lado corto de la pantalla siempre mide unos shortSide pixeles logicos.
export const shortSide = 216;
export const maxLongSide = 480;

export const plotSpacing = 18; // largo de una parcela sobre la superficie (px de mundo)
export const surfaceAnchor = 0.64; // altura de la superficie en la vista de cerca (0 arriba, 1 abajo)
export const closeZoomLevels = [2, 3];

export const farmerSpeed = 46; // px de mundo por segundo sobre la superficie
export const jumpVelocity = 120;
export const gravity = 360;

export const saveKey = 'galaxyGarden.save.v1';
export const offlineCapSeconds = 600;

export const fontFamily = '"Press Start 2P", monospace';

export function computeGameSize() {
  const w = Math.max(1, window.innerWidth);
  const h = Math.max(1, window.innerHeight);
  const scale = Math.min(w, h) / shortSide;
  return {
    width: Math.min(maxLongSide, Math.round(w / scale)),
    height: Math.min(maxLongSide, Math.round(h / scale)),
  };
}

export function isDebug() {
  return /[?&]debug/.test(window.location.search);
}
