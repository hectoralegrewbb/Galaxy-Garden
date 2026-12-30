// Planeta inicial (siempre el mismo). El radio define el tamano; los canteros se reparten solos alrededor.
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
};

// Los demas planetas los agrega model/galaxyGen.js segun la partida (al azar y unicos)
export const planetOrder = ['brote'];

// Zona de la nave, centrada en el angulo 0 (arriba al empezar). Medida en px de superficie.
export const baseHalfWidth = 44;
export const bedGap = 26;
export const mailboxAt = 57; // buzon de los vecinos, entre la nave y el primer cantero
