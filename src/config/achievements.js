// Logros y metas. progress(state, ctx) devuelve el valor actual; target es la meta.
// ctx: { bestLife, robotTypes, planetCount } calculado en model/achievements.js. reward: monedas al lograrlo.
export const achievements = [
  { id: 'firstHarvest', name: 'Primera cosecha', text: 'Cosechá algo por primera vez', target: 1, reward: 10, progress: (s) => s.stats.harvested },
  { id: 'firstSale', name: 'Primera venta', text: 'Vendé tu cosecha en la nave', target: 1, reward: 10, progress: (s) => s.stats.earned },
  { id: 'sower', name: 'Sembrador', text: 'Sembrá 25 veces', target: 25, reward: 30, progress: (s) => s.stats.planted },
  { id: 'waterer', name: 'Regadera de oro', text: 'Regá 60 veces', target: 60, reward: 40, progress: (s) => s.stats.watered },
  { id: 'firstTree', name: 'Raíces hondas', text: 'Plantá tu primer árbol frutal', target: 1, reward: 40, progress: (s) => s.stats.treesPlanted },
  { id: 'firstRobot', name: 'Una ayudita', text: 'Comprá tu primer robot', target: 1, reward: 50, progress: (s) => s.stats.robots },
  { id: 'savings', name: 'Alcancía', text: 'Ganá $500 vendiendo', target: 500, reward: 50, progress: (s) => s.stats.earned },
  { id: 'life25', name: 'Brotes de vida', text: 'Llevá un planeta al 25% de vida', target: 25, reward: 30, progress: (s, c) => c.bestLife },
  { id: 'rain', name: 'Bajo la lluvia', text: 'Viví 3 lluvias', target: 3, reward: 30, progress: (s) => s.stats.rains },
  { id: 'greenHands', name: 'Manos verdes', text: 'Cosechá 100 frutos', target: 100, reward: 80, progress: (s) => s.stats.harvested },
  { id: 'life50', name: 'Medio verde', text: 'Llevá un planeta al 50% de vida', target: 50, reward: 80, progress: (s, c) => c.bestLife },
  { id: 'traveler', name: 'Viajero', text: 'Visitá otro planeta', target: 2, reward: 60, progress: (s) => s.visited.length },
  { id: 'orchard', name: 'Huerto', text: 'Plantá 6 árboles frutales', target: 6, reward: 120, progress: (s) => s.stats.treesPlanted },
  { id: 'fleet', name: 'Flota completa', text: 'Tené los 4 robots en un planeta', target: 4, reward: 150, progress: (s, c) => c.robotTypes },
  { id: 'tycoon', name: 'Magnate verde', text: 'Ganá $5000 vendiendo', target: 5000, reward: 250, progress: (s) => s.stats.earned },
  { id: 'bigHarvest', name: 'Gran cosecha', text: 'Cosechá 500 frutos', target: 500, reward: 250, progress: (s) => s.stats.harvested },
  { id: 'explorer', name: 'Explorador', text: 'Visitá todos los planetas', target: 5, reward: 300, progress: (s) => s.visited.length },
  { id: 'life100', name: 'Planeta vivo', text: 'Llevá un planeta al 100% de vida', target: 100, reward: 400, progress: (s, c) => c.bestLife },
];
