// Medidas generales. El lado corto de la pantalla siempre mide unos shortSide pixeles logicos.
export const shortSide = 216;
export const maxLongSide = 480;

export const plotSpacing = 18; // largo de una parcela sobre la superficie (px de mundo)
export const treeSpacing = 33; // lugar que pide la copa de un arbol grande (px de mundo)
export const surfaceAnchor = 0.64; // altura de la superficie en la vista de cerca (0 arriba, 1 abajo)
export const closeZoomLevels = [2, 3];

export const farmerSpeed = 50; // px de mundo por segundo sobre la superficie
export const farmerAccel = 16; // que tan rapido llega a la velocidad (por segundo)
export const farmerBrake = 22; // que tan rapido frena o da la vuelta
export const jumpVelocity = 124;
export const gravity = 380;
export const coyoteTime = 0.1; // se puede saltar un instante despues de dejar el piso
export const jumpBuffer = 0.14; // un salto apretado justo antes de caer se guarda
export const cameraLead = 0.16; // la camara mira un poco hacia donde caminas (parte del arco visible)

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
