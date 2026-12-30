// Dia y noche. t va de 0 a 1 en una vuelta completa. Cada momento tiene los colores del cielo que
// se ve cuando el planeta ya tiene atmosfera, y la luz (tint) que multiplica
// los colores de la granja.
export const dayLength = 300; // segundos de juego

export const moments = [
  { at: 0.0, id: 'dawn', name: 'Amanecer', sky: ['#f7a8a0', '#c97fb0', '#6f5aa8'], tint: '#ffc9c0', tintAlpha: 0.8, stars: 0.5 },
  { at: 0.1, id: 'day', name: 'Día', sky: ['#a8e4f5', '#6cb6f0', '#3f6fc0'], tint: '#fff3c0', tintAlpha: 0, stars: 0.25 },
  { at: 0.5, id: 'day', name: 'Día', sky: ['#b8e8f0', '#6cb6f0', '#3f6fc0'], tint: '#fff3c0', tintAlpha: 0, stars: 0.25 },
  { at: 0.6, id: 'dusk', name: 'Atardecer', sky: ['#ffd98a', '#ff8f7e', '#9a5cc0'], tint: '#ffcdb4', tintAlpha: 0.9, stars: 0.6 },
  { at: 0.7, id: 'night', name: 'Noche', sky: ['#4a5fae', '#33407f', '#232a5e'], tint: '#7d86d6', tintAlpha: 1, stars: 1 },
  { at: 0.94, id: 'night', name: 'Noche', sky: ['#4a5fae', '#33407f', '#232a5e'], tint: '#7d86d6', tintAlpha: 1, stars: 1 },
];
