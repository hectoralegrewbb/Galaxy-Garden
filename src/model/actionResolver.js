// Decide que hace el boton de accion segun donde esta parado el granjero. Sin Phaser.
import { crops, cropOrder } from '../config/crops.js';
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
  const selected = (state.seeds[state.selectedCrop] || 0) > 0 ? state.selectedCrop : cropOrder.find((id) => (state.seeds[id] || 0) > 0);
  if (selected) return { kind: 'plant', plotIndex: plot.index, cropId: selected, icon: 'icon_seedBag', bigIcon: 'bigSeed' };
  return { kind: 'noSeeds', plotIndex: plot.index, icon: 'icon_seedBag', bigIcon: 'bigSeed' };
}

export const actionLabels = {
  ship: 'Nave',
  harvest: 'Cosechar',
  water: 'Regar',
  noWater: 'Sin agua',
  plant: 'Sembrar',
  noSeeds: 'Sin semillas',
  growing: 'Creciendo',
  none: '',
};
