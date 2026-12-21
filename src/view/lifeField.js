// Cuanta vida tiene el suelo en cada angulo: cada parcela pinta su zona y el planeta entero
// reverdece de a poco segun la vida total.
import { angleDelta } from '../model/planetLayout.js';
import { plotSpacing } from '../config/constants.js';

export function lifeSampler(layout, plots, planetLife) {
  const near = (plotSpacing * 0.9) / layout.radius;
  const fade = (plotSpacing * 2.2) / layout.radius;
  const base = Math.min(0.85, planetLife * 0.9);
  return (angle) => {
    let best = base;
    for (const plot of layout.plots) {
      const d = Math.abs(angleDelta(angle, plot.angle));
      if (d > near + fade) continue;
      const weight = d <= near ? 1 : 1 - (d - near) / fade;
      best = Math.max(best, plots[plot.index].life * weight);
    }
    return best;
  };
}

export function lifeSignature(plots, planetLife) {
  let sig = Math.round(planetLife * 20).toString(36);
  for (const p of plots) sig += Math.round(p.life * 8).toString(36);
  return sig;
}
