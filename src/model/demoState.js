// Partida de muestra para capturas y pruebas (?demo en la direccion). No toca la partida guardada.
import { createState, currentPlanetState } from './gameState.js';
import { cropOrder } from '../config/crops.js';

export function createDemoState() {
  const state = createState();
  state.money = 640;
  state.seeds = { radish: 6, carrot: 4, tomato: 3, sunflower: 2, apple: 1 };
  state.basket = { radish: 3, carrot: 2 };
  state.fuel = 1;
  state.introSeen = true;
  state.tutorialStep = 99;
  state.visited = ['brote', 'duna'];
  const planet = currentPlanetState(state);
  planet.bots = 1;
  planet.plots.forEach((plot, i) => {
    if (i > 15) return;
    plot.crop = cropOrder[i % cropOrder.length];
    plot.stage = Math.min(3, (i * 7) % 4);
    plot.moisture = i % 5 === 3 ? 0 : 0.8;
    plot.wilted = i % 5 === 3 && plot.stage < 3;
    plot.life = i < 8 ? 0.9 : 0.45;
  });
  return state;
}
