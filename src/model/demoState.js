// Partida de muestra para capturas y pruebas (?demo en la direccion). No toca la partida guardada.
import { createState, currentPlanetState, getLayout } from './gameState.js';
import { cropOrder, treeOrder } from '../config/crops.js';
import { planetOrder } from '../config/planets.js';

export function createDemoState() {
  const state = createState({ galaxySeed: 4242 });
  state.money = 640;
  state.seeds = { radish: 6, lettuce: 4, tomato: 3, grape: 2, starflower: 2, cherry: 1 };
  state.basket = { radish: 3, carrot: 2 };
  state.tally.harvest = { radish: 9, carrot: 6, tomato: 4 };
  state.stardust = 4;
  Object.assign(state.book, { letter: 5, hearts: { abuela: 2, capitan: 0, maestra: 1, chef: 3, pibe: 1 } });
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
      if (treeCount < 3 || (spot.hidden && treeCount < 15)) { // tres en los huecos y algunos detras de los cultivos
        plot.crop = treeOrder[treeCount % treeOrder.length];
        plot.stage = [3, 3, 2][treeCount % 3];
        plot.harvests = 1;
        plot.moisture = 0.9;
        plot.life = 0.9;
      }
      treeCount += 1;
      return;
    }
    const i = bedCount;
    bedCount += 1;
    if (i > 17) return;
    plot.crop = cropOrder[i % cropOrder.length];
    plot.stage = Math.min(3, (i * 7) % 4);
    plot.moisture = i % 5 === 3 ? 0 : 0.8;
    plot.wilted = i % 5 === 3 && plot.stage < 3;
    plot.golden = i === 5 && plot.stage === 3;
    plot.life = i < 8 ? 0.9 : 0.45;
  });
  return state;
}
