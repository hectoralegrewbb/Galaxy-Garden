// Estado y reglas de una parcela. Sin Phaser, se puede probar con node.
import { crops, care, slotOf } from '../config/crops.js';
import { careBoost } from '../config/robots.js';

export function emptyPlot() {
  return { crop: null, stage: 0, progress: 0, moisture: 0, dryFor: 0, wilted: false, harvests: 0, life: 0, tended: 0, spoiled: false, golden: false };
}

export function isRipe(plot) {
  return Boolean(plot.crop) && plot.stage >= 3;
}

export function isThirsty(plot) {
  return Boolean(plot.crop) && !isRipe(plot) && (plot.wilted || plot.moisture < care.thirstyBelow);
}

export function needsWater(plot) {
  return Boolean(plot.crop) && !isRipe(plot) && (plot.wilted || plot.moisture < care.waterBelow);
}

// Avanza el tiempo. Devuelve la lista de cosas que pasaron (para efectos y sonidos).
// boost: ritmo de crecimiento (clima, arcoiris, plantas amigas, noche).
export function updatePlot(plot, dt, dryness = 1, rainPerSecond = 0, boost = 1) {
  const events = [];
  const thirst = plot.crop ? crops[plot.crop].thirst || 1 : 1;
  if (plot.tended > 0) plot.tended = Math.max(0, plot.tended - dt);
  if (rainPerSecond > 0) {
    plot.moisture = Math.min(1, plot.moisture + rainPerSecond * dt);
    plot.dryFor = 0;
    if (plot.wilted && plot.moisture > 0.3) {
      plot.wilted = false;
      events.push('revived');
    }
  } else if (plot.moisture > 0) {
    plot.moisture = Math.max(0, plot.moisture - care.dryPerSecond * dryness * thirst * dt);
    plot.dryFor = 0;
  } else if (plot.crop) {
    plot.dryFor += dt;
    if (!plot.wilted && plot.dryFor >= care.wiltAfter && !isRipe(plot)) {
      plot.wilted = true;
      plot.spoiled = true;
      events.push('wilted');
    }
  }
  if (!plot.crop || isRipe(plot) || plot.wilted || plot.moisture <= 0) return events;

  const crop = crops[plot.crop];
  plot.progress += dt * boost * (plot.tended > 0 ? careBoost.growth : 1);
  plot.life = Math.min(1, plot.life + care.lifeWhileGrowing * dt);
  const needed = crop.stageTimes[plot.stage];
  if (plot.progress >= needed) {
    plot.progress -= needed;
    plot.stage += 1;
    events.push(plot.stage >= 3 ? 'ripe' : 'grew');
    if (plot.stage >= 3) plot.progress = 0;
  }
  return events;
}

// slot: 'bed' (cantero) o 'tree' (hoyo de arbol). Cada semilla va en su lugar.
export function plantPlot(plot, cropId, slot = 'bed') {
  if (plot.crop || !crops[cropId] || slotOf(cropId) !== slot) return false;
  plot.crop = cropId;
  plot.stage = 0;
  plot.progress = 0;
  plot.harvests = 0;
  plot.wilted = false;
  plot.dryFor = 0;
  plot.spoiled = false;
  plot.golden = false;
  return true;
}

export function waterPlot(plot) {
  const wasWilted = plot.wilted;
  plot.moisture = 1;
  plot.dryFor = 0;
  plot.wilted = false;
  return { revived: wasWilted };
}

// Cosecha: devuelve { cropId, amount, golden } o null
export function harvestPlot(plot) {
  if (!isRipe(plot)) return null;
  const crop = crops[plot.crop];
  const result = { cropId: crop.id, amount: crop.yield, golden: Boolean(plot.golden) };
  plot.life = Math.min(1, plot.life + crop.lifeGain);
  plot.harvests += 1;
  plot.golden = false;
  plot.spoiled = false;
  const regrow = crop.regrow;
  if (regrow && plot.harvests < regrow.harvests) {
    plot.stage = regrow.toStage;
    plot.progress = 0;
  } else {
    plot.crop = null;
    plot.stage = 0;
    plot.progress = 0;
    plot.harvests = 0;
  }
  return result;
}

// 0..1 de cuanto le falta a la etapa actual (para barras y brillos)
export function stageProgress(plot) {
  if (!plot.crop || isRipe(plot)) return 1;
  return Math.min(1, plot.progress / crops[plot.crop].stageTimes[plot.stage]);
}
