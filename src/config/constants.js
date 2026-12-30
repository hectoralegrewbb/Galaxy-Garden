// Medidas generales. El lado corto de la pantalla mide shortSide pixeles logicos o un poco mas.
export const shortSide = 216;
export const artScale = 2; // pixeles de arte por cada px de mundo (las reglas miden en px de mundo)

export const plotSpacing = 18; // largo de una parcela sobre la superficie (px de mundo)
export const treeSpacing = 33; // lugar que pide la copa de un arbol grande (px de mundo)
export const surfaceAnchor = 0.64; // altura de la superficie en la vista de cerca (0 arriba, 1 abajo)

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

export const fontFamily = '"Galaxy Pixel", monospace';

// Un pixel de arte ocupa siempre una cantidad entera de pixeles fisicos de la pantalla: nada sale
// borroso ni con cuadraditos de distinto tamaño. zoom es la escala CSS del lienzo.
export function computeGameSize() {
  const dpr = window.devicePixelRatio || 1;
  const w = Math.max(1, Math.round(window.innerWidth * dpr));
  const h = Math.max(1, Math.round(window.innerHeight * dpr));
  const scale = Math.max(1, Math.floor(Math.min(w, h) / shortSide));
  return { width: Math.ceil(w / scale), height: Math.ceil(h / scale), zoom: scale / dpr };
}

export function isDebug() {
  return /[?&]debug/.test(window.location.search);
}
