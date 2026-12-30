// Distribucion fija de un planeta: parcelas, decoracion y estructuras. Puro calculo, sin Phaser.
import { plotSpacing, treeSpacing } from '../config/constants.js';
import { baseHalfWidth, bedGap, mailboxAt } from '../config/planets.js';

export const tau = Math.PI * 2;

export function makeRng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function wrapAngle(angle) {
  let a = angle % tau;
  if (a < 0) a += tau;
  return a;
}

// Diferencia mas corta entre dos angulos, con signo (-PI..PI)
export function angleDelta(from, to) {
  let d = wrapAngle(to) - wrapAngle(from);
  if (d > Math.PI) d -= tau;
  if (d < -Math.PI) d += tau;
  return d;
}

export function polarToLocal(angle, distance) {
  return { x: Math.sin(angle) * distance, y: -Math.cos(angle) * distance };
}

export function buildLayout(planet) {
  const radius = planet.radius;
  const circumference = tau * radius;
  const rng = makeRng(planet.seed);
  const bedLength = planet.bedSize * plotSpacing;
  const start = baseHalfWidth + bedGap;
  const available = circumference - 2 * baseHalfWidth - 2 * bedGap + bedGap;
  const bedCount = Math.max(1, Math.floor(available / (bedLength + bedGap)));
  const spare = available - bedCount * (bedLength + bedGap);
  const gap = bedGap + spare / bedCount;

  const plots = [];
  const gaps = [];
  const bedStarts = [];
  let s = start;
  for (let bed = 0; bed < bedCount; bed += 1) {
    bedStarts.push(s);
    for (let i = 0; i < planet.bedSize; i += 1) {
      const center = s + plotSpacing * (i + 0.5);
      plots.push({ index: plots.length, bed, slot: 'bed', angle: center / radius });
    }
    s += bedLength;
    gaps.push({ from: s, to: s + gap });
    s += gap;
  }

  const decor = [];
  gaps.forEach((g, i) => {
    const span = g.to - g.from;
    const count = 1 + Math.floor(rng() * 3);
    for (let n = 0; n < count; n += 1) {
      const at = g.from + 6 + rng() * Math.max(1, span - 12);
      const roll = rng();
      let kind = 'tuft';
      if (i === 0 && n === 0) kind = 'signPost';
      else if (roll < 0.25) kind = rng() < 0.5 ? 'rockA' : 'rockB';
      else if (roll < 0.5) kind = 'crackDeco';
      else if (roll < 0.75) kind = rng() < 0.5 ? 'flowerDeco' : 'flowerDecoB';
      decor.push({ kind, angle: wrapAngle(at / radius), flip: rng() < 0.5 });
    }
    // pastito extra en todos los huecos, aparece cuando el suelo revive
    decor.push({ kind: 'tuft', angle: wrapAngle((g.from + span * 0.5) / radius), flip: rng() < 0.5 });
  });

  // Un hoyo de arbol en el medio de cada hueco: se dibuja atras de los canteros y del granjero.
  // Van al final de la lista para no mover los indices de partidas guardadas.
  const bedPlotCount = plots.length;
  gaps.forEach((g) => plots.push({ index: plots.length, bed: -1, slot: 'tree', angle: wrapAngle((g.from + (g.to - g.from) / 2) / radius) }));

  const gapTreeCount = plots.length - bedPlotCount;

  // Mas hoyos detras de los cultivos, repartidos a lo largo de cada cantero. hidden: el hoyo vacio se
  // ve solo al elegir un arbol, para no tapar los canteros con cartelitos.
  const treesPerBed = Math.max(1, Math.round(bedLength / treeSpacing));
  bedStarts.forEach((from) => {
    for (let i = 0; i < treesPerBed; i += 1) {
      const at = from + (bedLength * (i + 0.5)) / treesPerBed;
      plots.push({ index: plots.length, bed: -1, slot: 'tree', hidden: true, angle: wrapAngle(at / radius) });
    }
  });

  const structures = [
    { kind: 'ship', angle: 0 },
    { kind: 'waterTank', angle: wrapAngle(-32 / radius) },
    { kind: 'sellCrate', angle: 31 / radius },
    { kind: 'mailbox', angle: mailboxAt / radius },
  ];

  // Vecinos inmediatos dentro del mismo cantero (para las plantas amigas)
  plots.forEach((plot) => {
    plot.beside = plot.slot === 'bed' ? plots.filter((o) => o.slot === 'bed' && o.bed === plot.bed && Math.abs(o.index - plot.index) === 1).map((o) => o.index) : [];
  });

  return { radius, circumference, plots, bedPlotCount, gapTreeCount, decor, structures, baseArc: baseHalfWidth / radius };
}

// Lugar mas cercano de una capa ('bed' adelante, 'tree' atras), o null si no hay ninguno al alcance
export function plotAt(layout, angle, slot) {
  const reach = (slot === 'tree' ? treeSpacing * 0.55 : plotSpacing * 0.62) / layout.radius;
  let best = null;
  let bestDist = Infinity;
  for (const plot of layout.plots) {
    if (plot.slot !== slot) continue;
    const d = Math.abs(angleDelta(angle, plot.angle));
    if (d < bestDist) {
      bestDist = d;
      best = plot;
    }
  }
  return bestDist <= reach ? best : null;
}

// La parcela mas cercana dentro de maxDistance (px de mundo), o null
export function nearestPlot(layout, angle, maxDistance) {
  let best = null;
  let bestDist = maxDistance / layout.radius;
  for (const plot of layout.plots) {
    const d = Math.abs(angleDelta(angle, plot.angle));
    if (d <= bestDist) {
      bestDist = d;
      best = plot;
    }
  }
  return best;
}

export function isAtMailbox(layout, angle) {
  return Math.abs(angleDelta(mailboxAt / layout.radius, angle)) <= 9 / layout.radius;
}

export function isAtBase(layout, angle) {
  return Math.abs(angleDelta(0, angle)) <= layout.baseArc;
}
