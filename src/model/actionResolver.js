// Decide que hace el boton de accion segun donde esta parado el granjero. Sin Phaser.
import { crops, cropOrder, treeOrder, slotOf } from '../config/crops.js';
import { plotAt, isAtBase } from './planetLayout.js';
import { isRipe, needsWater } from './plotModel.js';

export function resolveAction(state, layout, plots, angle) {
  if (isAtBase(layout, angle)) return { kind: 'ship', icon: 'icon_ship', bigIcon: 'bigShip' };
  const plot = plotAt(layout, angle);
  if (!plot) return { kind: 'none', icon: null, bigIcon: 'bigHand' };
  const p = plots[plot.index];
  if (isRipe(p)) return { kind: 'harvest', plotIndex: plot.index, icon: 'icon_' + crops[p.crop].icon, bigIcon: crops[p.crop].bigIcon };
  if (p.crop && needsWater(p)) {
    return state.water > 0
      ? { kind: 'water', plotIndex: plot.index, icon: 'icon_wateringCan', bigIcon: 'bigCan' }
      : { kind: 'noWater', plotIndex: plot.index, icon: 'icon_dropEmpty', bigIcon: 'bigDropEmpty' };
  }
  if (p.crop) return { kind: 'growing', plotIndex: plot.index, icon: null, bigIcon: 'bigHand' };
  const selected = pickSeed(state, plot.slot);
  if (selected) return { kind: 'plant', plotIndex: plot.index, cropId: selected, slot: plot.slot, icon: 'icon_seedBag', bigIcon: plot.slot === 'tree' ? 'bigTreeSeed' : 'bigSeed' };
  return { kind: plot.slot === 'tree' ? 'noTreeSeeds' : 'noSeeds', plotIndex: plot.index, icon: 'icon_seedBag', bigIcon: 'bigSeed' };
}

// La semilla elegida si sirve para este lugar; si no, la primera que tengas que sirva
export function pickSeed(state, slot) {
  const has = (id) => (state.seeds[id] || 0) > 0;
  if (has(state.selectedCrop) && slotOf(state.selectedCrop) === slot) return state.selectedCrop;
  return (slot === 'tree' ? treeOrder : cropOrder).find(has) || null;
}

export const actionLabels = {
  ship: 'Nave',
  harvest: 'Cosechar',
  water: 'Regar',
  noWater: 'Sin agua',
  plant: 'Sembrar',
  noSeeds: 'Sin semillas',
  noTreeSeeds: 'Hoyo de árbol',
  growing: 'Creciendo',
  none: '',
};
