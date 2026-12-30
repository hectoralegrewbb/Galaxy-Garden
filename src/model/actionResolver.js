// Decide que hace el boton de accion segun donde esta parado el granjero. Sin Phaser.
import { crops, cropOrder, treeOrder, slotOf } from '../config/crops.js';
import { plotAt, isAtBase, isAtMailbox } from './planetLayout.js';
import { isRipe, needsWater } from './plotModel.js';

// Donde estas parado puede haber un cultivo adelante y un arbol atras: se atiende primero lo mas util
// y, a igualdad, lo de adelante. La semilla elegida decide en que capa se siembra.
export function resolveAction(state, layout, plots, angle) {
  if (isAtBase(layout, angle)) return { kind: 'ship', icon: 'icon_ship', bigIcon: 'bigShip' };
  if (isAtMailbox(layout, angle)) return { kind: 'mail', icon: 'icon_letter', bigIcon: 'bigMail' };
  const spots = [plotAt(layout, angle, 'bed'), plotAt(layout, angle, 'tree')].filter(Boolean);
  if (!spots.length) return { kind: 'none', icon: null, bigIcon: 'bigHand' };
  const find = (test) => spots.find((spot) => test(plots[spot.index], spot));

  const ripe = find(isRipe);
  if (ripe) {
    const crop = crops[plots[ripe.index].crop];
    return { kind: 'harvest', plotIndex: ripe.index, icon: 'icon_' + crop.id, bigIcon: 'big_' + crop.id };
  }
  const thirsty = find(needsWater);
  if (thirsty && state.water > 0) return { kind: 'water', plotIndex: thirsty.index, icon: 'icon_wateringCan', bigIcon: 'bigCan' };
  const chosen = find((p, spot) => !p.crop && hasSeed(state, state.selectedCrop) && slotOf(state.selectedCrop) === spot.slot);
  if (chosen) return plantAction(chosen, state.selectedCrop);
  if (thirsty) return { kind: 'noWater', plotIndex: thirsty.index, icon: 'icon_dropEmpty', bigIcon: 'bigDropEmpty' };

  // sin semilla elegida para este lugar: usa otra que tengas, pero un arbol nunca se planta solo detras de un cultivo
  const main = spots[0];
  if (plots[main.index].crop) return { kind: 'growing', plotIndex: main.index, icon: null, bigIcon: 'bigHand' };
  const seed = pickSeed(state, main.slot);
  if (seed) return plantAction(main, seed);
  return { kind: main.slot === 'tree' ? 'noTreeSeeds' : 'noSeeds', plotIndex: main.index, icon: 'icon_seedBag', bigIcon: 'bigSeed' };
}

function hasSeed(state, id) {
  return (state.seeds[id] || 0) > 0;
}

function plantAction(spot, cropId) {
  return { kind: 'plant', plotIndex: spot.index, cropId, slot: spot.slot, icon: 'icon_' + cropId, bigIcon: spot.slot === 'tree' ? 'bigTreeSeed' : 'bigSeed' };
}

// La semilla elegida si sirve para este lugar; si no, la primera que tengas que sirva
export function pickSeed(state, slot) {
  if (hasSeed(state, state.selectedCrop) && slotOf(state.selectedCrop) === slot) return state.selectedCrop;
  return (slot === 'tree' ? treeOrder : cropOrder).find((id) => hasSeed(state, id)) || null;
}

export const actionLabels = {
  ship: 'Nave',
  mail: 'Cuaderno',
  harvest: 'Cosechar',
  water: 'Regar',
  noWater: 'Sin agua',
  plant: 'Sembrar',
  noSeeds: 'Sin semillas',
  noTreeSeeds: 'Hoyo de árbol',
  growing: 'Creciendo',
  none: '',
};
