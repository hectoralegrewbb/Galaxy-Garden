// Planetas del prototipo. El radio define el tamano; los canteros se reparten solos alrededor.
export const planets = {
  brote: {
    id: 'brote',
    name: 'Brote',
    radius: 112,
    bedSize: 4,
    dryness: 1,
    seed: 7,
    dryTop: ['#e2a868', '#c98a4e', '#a86c3a'],
  },
  duna: {
    id: 'duna',
    name: 'Duna',
    radius: 152,
    bedSize: 4,
    dryness: 1.3,
    seed: 23,
    dryTop: ['#f2d29a', '#d8aa6a', '#b0824a'],
  },
  bruma: {
    id: 'bruma',
    name: 'Bruma',
    radius: 196,
    bedSize: 5,
    dryness: 0.85,
    seed: 51,
    dryTop: ['#dcb0c0', '#b88aa0', '#8a6478'],
  },
};

export const planetOrder = ['brote', 'duna', 'bruma'];

// Zona de la nave, centrada en el angulo 0 (arriba al empezar). Medida en px de superficie.
export const baseHalfWidth = 44;
export const bedGap = 26;
