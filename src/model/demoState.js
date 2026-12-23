// Partida de muestra para capturas y pruebas (?demo en la direccion). No toca la partida guardada.
import { createState, currentPlanetState, getLayout } from './gameState.js';
import { cropOrder, treeOrder } from '../config/crops.js';
import { planetOrder } from '../config/planets.js';

export function createDemoState() {
  const state = createState({ galaxySeed: 4242 });
  state.money = 640;
  state.seeds = { radish: 6, lettuce: 4, carrot: 4, tomato: 3, strawberry: 3, corn: 2, sunflower: 2, pumpkin: 1, apple: 1, orange: 1 };
  state.basket = { radish: 3, carrot: 2 };
  state.fuel = 1;
  state.introSeen = true;
  state.tutorialStep = 99;
  state.visited = planetOrder.slice(0, 2);
  const planet = currentPlanetState(state);
  planet.robots.water = 1;
  planet.robots.care = 1;
  planet.robots.harvest = 1;
  const layout = getLayout(state.currentPlanet);
  let bedCount = 0;
  let treeCount = 0;
  layout.plots.forEach((spot) => {
    const plot = planet.plots[spot.index];
    if (spot.slot === 'tree') {
      if (treeCount < 3 || (spot.hidden && treeCount < 11)) { // tres en los huecos y algunos detras de los cultivos
        plot.crop = treeOrder[treeCount % treeOrder.length];
        plot.stage = [3, 3, 2][treeCount % 3];
        plot.moisture = 0.9;
        plot.life = 0.9;
      }
      treeCount += 1;
      return;
    }
    const i = bedCount;
    bedCount += 1;
    if (i > 15) return;
    plot.crop = cropOrder[i % cropOrder.length];
    plot.stage = Math.min(3, (i * 7) % 4);
    plot.moisture = i % 5 === 3 ? 0 : 0.8;
    plot.wilted = i % 5 === 3 && plot.stage < 3;
    plot.life = i < 8 ? 0.9 : 0.45;
  });
  return state;
}
