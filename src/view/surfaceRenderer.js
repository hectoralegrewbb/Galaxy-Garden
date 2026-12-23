// Vista de superficie: el planeta a escala 1 dibujado en una RenderTexture que se agranda x2/x3 entero.
// Asi el planeta puede girar sin deformar los pixeles.
import { crops } from '../config/crops.js';
import { planets } from '../config/planets.js';
import { surfaceAnchor } from '../config/constants.js';
import { paintPlanet } from '../art/planetPainter.js';
import { polarToLocal, angleDelta } from '../model/planetLayout.js';
import { isRipe, isThirsty } from '../model/plotModel.js';
import { WorldParticles } from './worldParticles.js';
import { lifeSampler, lifeSignature } from './lifeField.js';
import { SurfaceWeather } from './surfaceWeather.js';
import { LifeCritters } from './lifeCritters.js';

// Chispas que suelta cada robot mientras trabaja
const botSparks = {
  water: [0x6cb6f0, 0xd8f2ff],
  plant: [0xb9854f, 0x8a5a3a],
  care: [0xb5e36a, 0xff9ab8],
  harvest: [0xffe98a, 0xf08a2a],
};

export class SurfaceRenderer {
  constructor(scene, planetId, layout) {
    this.scene = scene;
    this.planetId = planetId;
    this.layout = layout;
    this.radius = layout.radius;
    this.zoom = 2;
    this.container = scene.make.container({ x: 0, y: 0 }, false);
    this.rt = scene.add.renderTexture(0, 0, 8, 8).setOrigin(0.5);
    this.rt.setDepth(10);
    this.signature = '';
    this.repaintCooldown = 0;
    this.time = 0;

    this.planetKey = 'planetClose_' + planetId;
    this.planetImage = scene.make.image({ key: '__DEFAULT' }, false);
    this.container.add(this.planetImage);

    // Capa de atras: hoyos y arboles frutales, detras de los canteros, la deco y el granjero
    this.soils = [];
    this.cropImages = [];
    layout.plots.forEach((plot) => {
      if (plot.slot !== 'tree') return;
      this.soils[plot.index] = this.place(scene.make.image({ key: 'treeSpotDry' }, false).setOrigin(0.5, 0.85), plot.angle, -1);
      this.cropImages[plot.index] = this.place(scene.make.image({ key: 'sprout' }, false).setOrigin(0.5, 1).setVisible(false), plot.angle, -2);
    });
    layout.plots.forEach((plot) => {
      if (plot.slot === 'tree') return;
      this.soils[plot.index] = this.place(scene.make.image({ key: 'soilDry' }, false).setOrigin(0.5, 0.62), plot.angle, -1);
    });
    this.decor = layout.decor.map((d) => {
      const image = this.place(scene.make.image({ key: d.kind }, false).setOrigin(0.5, 1), d.angle, -1);
      image.setFlipX(d.flip);
      return { def: d, image };
    });
    this.structures = layout.structures.map((s) =>
      this.place(scene.make.image({ key: s.kind }, false).setOrigin(0.5, 1), s.angle, s.kind === 'ship' ? -3 : -1),
    );
    this.farmerImage = scene.make.image({ key: 'farmerIdle0' }, false).setOrigin(0.5, 1);
    this.container.add(this.farmerImage);
    layout.plots.forEach((plot) => {
      if (plot.slot === 'tree') return;
      this.cropImages[plot.index] = this.place(scene.make.image({ key: 'sprout' }, false).setOrigin(0.5, 1).setVisible(false), plot.angle, -2);
    });
    this.thirstIcons = layout.plots.map(() => scene.make.image({ key: 'icon_drop' }, false).setVisible(false));
    this.botImages = [];
    this.bubble = scene.make.image({ key: 'icon_hand' }, false).setVisible(false);
    this.container.add([...this.thirstIcons, this.bubble]);
    this.particles = new WorldParticles(scene, this.container);
    this.weather = new SurfaceWeather(scene, this.container, this.radius, this.soils[0]);
    this.critters = new LifeCritters(scene, this.container, this.radius, this.particles);
    this.lastStages = layout.plots.map(() => -1);
    this.lifeTiers = layout.plots.map(() => -1);
  }

  place(image, angle, offset) {
    const p = polarToLocal(angle, this.radius + offset);
    image.setPosition(p.x, p.y).setRotation(angle);
    this.container.add(image);
    return image;
  }

  repaint(plots, planetLife) {
    const sampler = lifeSampler(this.layout, plots, planetLife);
    const canvas = paintPlanet(this.radius, sampler, { dryTop: planets[this.planetId].dryTop, planetLife, seed: planets[this.planetId].seed, band: 7, atmosphere: Math.min(1, planetLife * 1.6), atmosphereThickness: 14 });
    const textures = this.scene.textures;
    if (textures.exists(this.planetKey)) textures.remove(this.planetKey);
    textures.addCanvas(this.planetKey, canvas);
    this.planetImage.setTexture(this.planetKey).setOrigin(0.5);
    this.decor.forEach(({ def, image }) => {
      const life = sampler(def.angle);
      const was = image.visible;
      if (def.kind === 'tuft') image.setVisible(life > 0.35);
      else if (def.kind === 'flowerDeco' || def.kind === 'flowerDecoB') image.setVisible(life > 0.6);
      else if (def.kind === 'crackDeco') image.setVisible(life < 0.25);
      // pasto y flores nuevas brotan con un saltito y unas hojitas
      if (!was && image.visible && this.painted && def.kind !== 'crackDeco') {
        this.pop(image);
        const p = polarToLocal(def.angle, this.radius + 3);
        this.particles.burst(p.x, p.y, { color: def.kind === 'tuft' ? [0xb5e36a, 0x7cc65a] : [0xff9ab8, 0xffe98a, 0xb5e36a], count: 5, speed: 26, life: 0.6 });
      }
    });
    this.painted = true;
  }

  resize(width, height, zoom) {
    this.zoom = zoom;
    this.width = width;
    this.height = height;
    // Tamaño par: Phaser redondea a par igual, asi comparamos contra lo que queda
    const w = Math.ceil((Math.ceil(width / zoom) + 2) / 2) * 2;
    const h = Math.ceil((Math.ceil(height / zoom) + 2) / 2) * 2;
    // En WebGL (Phaser 3.90) una RenderTexture achicada o agrandada con resize() deja de dibujar,
    // por eso se crea una nueva del tamaño justo en vez de redimensionar la que hay.
    if (this.rt.width !== w || this.rt.height !== h) this.rebuildTexture(w, h);
    this.rt.setScale(zoom);
    this.rt.setPosition(Math.round(width / 2), Math.round(height / 2));
  }

  rebuildTexture(w, h) {
    // Si justo habia un cambio de vista, su tween termina sobre la vieja sin trabar nada.
    const old = this.rt;
    this.rt = this.scene.add.renderTexture(0, 0, w, h).setOrigin(0.5).setDepth(old.depth).setVisible(old.visible);
    old.destroy();
  }

  setBots(count) {
    while (this.botImages.length < count) {
      const image = this.scene.make.image({ key: 'waterBot0' }, false);
      this.container.addAt(image, this.container.getIndex(this.bubble));
      this.botImages.push(image);
    }
  }

  // view: { camAngle, farmer, plots, planetLife, bots, bubbleKey, showTreeSpots, dt }
  update(view) {
    this.time += view.dt;
    this.repaintCooldown -= view.dt;
    const sig = lifeSignature(view.plots, view.planetLife);
    if (sig !== this.signature && this.repaintCooldown <= 0) {
      this.signature = sig;
      this.repaintCooldown = 0.4;
      this.repaint(view.plots, view.planetLife);
    }
    this.syncPlots(view.plots, view.showTreeSpots);
    this.syncFarmer(view.farmer, view.bubbleKey);
    this.syncBots(view.bots);
    this.particles.update(view.dt);
    this.critters.update({ dt: view.dt, plots: view.plots, layout: this.layout, planetLife: view.planetLife, camAngle: view.camAngle, arc: this.visibleArc() });
    if (view.weather) this.weather.update({ ...view.weather, dt: view.dt, camAngle: view.camAngle, arc: this.visibleArc() });

    const rtW = this.rt.width;
    const rtH = this.rt.height;
    this.container.setRotation(-view.camAngle);
    this.container.setPosition(Math.round(rtW / 2), Math.round(rtH * surfaceAnchor + this.radius));
    this.rt.clear();
    this.rt.draw(this.container, this.container.x, this.container.y);
  }

  syncPlots(plots, showTreeSpots) {
    this.layout.plots.forEach((plot, i) => {
      const state = plots[i];
      const wet = state.moisture > 0.04;
      if (plot.slot === 'tree') this.soils[i].setTexture(wet ? 'treeSpotWet' : 'treeSpotDry').setVisible(!plot.hidden || Boolean(showTreeSpots && !state.crop));
      else this.soils[i].setTexture(wet ? 'soilWet' : 'soilDry');
      const image = this.cropImages[i];
      const icon = this.thirstIcons[i];
      if (!state.crop) {
        image.setVisible(false);
        icon.setVisible(false);
        this.lastStages[i] = -1;
        return;
      }
      const crop = crops[state.crop];
      const spriteKey = crop.sprites[state.stage];
      image.setVisible(true).setTexture(state.wilted && this.scene.textures.exists(spriteKey + '_wilt') ? spriteKey + '_wilt' : spriteKey);
      if (this.lastStages[i] !== state.stage) {
        if (this.lastStages[i] >= 0 || state.stage === 0) this.pop(image);
        this.lastStages[i] = state.stage;
      }
      // viento suave en todo lo que crece (los arboles casi no se mueven) y un poco mas en lo maduro
      const tree = plot.slot === 'tree';
      const wind = state.stage > 0 ? Math.sin(this.time * 1.6 + plot.angle * 9) * (tree ? 0.015 : 0.045) : 0;
      const sway = wind + (isRipe(state) && !tree ? Math.sin(this.time * 2.2 + i) * 0.05 : 0);
      this.bloom(i, plot, state);
      const droop = state.wilted ? 0.18 * (i % 2 ? 1 : -1) : 0;
      image.setRotation(plot.angle + sway + droop);
      if (isRipe(state) && Math.random() < 0.02) {
        const top = polarToLocal(plot.angle, this.radius + image.height * 0.7);
        this.particles.burst(top.x, top.y, { color: [0xffe98a, 0xffffff], count: 1, speed: 12, gravity: -10, life: 0.7 });
      }
      const thirsty = isThirsty(state);
      icon.setVisible(thirsty && (!state.wilted || Math.floor(this.time * 3) % 2 === 0));
      if (thirsty) {
        const p = polarToLocal(plot.angle, this.radius + image.height + 6 + Math.sin(this.time * 4 + i) * 1.5);
        icon.setPosition(p.x, p.y).setRotation(plot.angle).setTexture(state.wilted ? 'icon_dropEmpty' : 'icon_drop');
      }
    });
  }

  // Cuando una parcela pasa un escalon de vida, suelta petalos: se nota que el suelo revive
  bloom(i, plot, state) {
    const tier = Math.floor(state.life * 3);
    if (this.lifeTiers[i] >= 0 && tier > this.lifeTiers[i]) {
      const p = polarToLocal(plot.angle, this.radius + 8);
      this.particles.burst(p.x, p.y, { key: 'px2', color: [0xff9ab8, 0xffe98a, 0xf4f1e8, 0xb5e36a], count: 10, speed: 34, gravity: 30, life: 1.1, spread: 2.4 });
    }
    this.lifeTiers[i] = tier;
  }

  pop(image) {
    this.scene.tweens.killTweensOf(image);
    image.setScale(1.25, 0.6);
    this.scene.tweens.add({ targets: image, scaleX: 1, scaleY: 1, duration: 380, ease: 'Back.Out' });
  }

  syncFarmer(farmer, bubbleKey) {
    const p = polarToLocal(farmer.angle, this.radius - 1 + farmer.height);
    const image = this.farmerImage.setTexture(farmer.frameKey()).setPosition(p.x, p.y).setRotation(farmer.angle).setFlipX(farmer.facing < 0);
    // estirar/aplastar en pixeles enteros para no romper el pixel art
    const [sx, sy] = farmer.scaleXY();
    const w = image.frame.width;
    const h = image.frame.height;
    image.setScale(Math.round(w * sx) / w, Math.round(h * sy) / h);
    if (bubbleKey && farmer.grounded) {
      const b = polarToLocal(farmer.angle, this.radius + 25 + Math.sin(this.time * 5) * 1.2);
      this.bubble.setVisible(true).setTexture(bubbleKey).setPosition(b.x, b.y).setRotation(farmer.angle);
    } else {
      this.bubble.setVisible(false);
    }
  }

  syncBots(bots) {
    this.setBots(bots.length);
    bots.forEach((bot, i) => {
      const image = this.botImages[i];
      const p = polarToLocal(bot.angle, this.radius + bot.hover + bot.bob());
      image.setTexture(bot.frameKey()).setPosition(p.x, p.y).setRotation(bot.angle);
      image.setFlipX(bot.direction < 0);
      if (bot.spraying > 0 && Math.random() < 0.5) {
        const d = polarToLocal(bot.angle, this.radius + bot.hover - 6);
        this.particles.burst(d.x, d.y, { color: botSparks[bot.type] || botSparks.water, count: 1, speed: 20, up: -1, life: 0.5 });
      }
    });
  }

  // Efectos en una parcela o en el granjero
  effectAt(angle, kind) {
    const p = polarToLocal(angle, this.radius + 2);
    if (kind === 'plant') this.particles.burst(p.x, p.y, { color: [0x8a5a3a, 0xb9854f], count: 8, speed: 45 });
    if (kind === 'water') {
      const top = polarToLocal(angle, this.radius + 18);
      this.particles.burst(top.x, top.y, { color: [0x6cb6f0, 0xd8f2ff, 0x3f7fd0], count: 12, speed: 30, up: -1, spread: 1.2, life: 0.55 });
    }
    if (kind === 'harvest') this.particles.burst(p.x, p.y, { key: 'px2', color: [0x7cc65a, 0xb5e36a, 0xffe98a], count: 12, speed: 70, life: 0.7 });
    if (kind === 'grow') this.particles.burst(p.x, p.y, { color: [0xb5e36a, 0xffffff], count: 5, speed: 30, gravity: 20, life: 0.6 });
    if (kind === 'land') this.particles.burst(p.x, p.y, { color: [0xcfc8d8], count: 4, speed: 25, spread: 3, life: 0.35 });
    if (kind === 'refill') {
      const top = polarToLocal(angle, this.radius + 12);
      this.particles.burst(top.x, top.y, { color: [0x6cb6f0, 0xd8f2ff], count: 10, speed: 35, gravity: 30, life: 0.6 });
    }
  }

  // De coordenadas locales del planeta a pixeles de pantalla (logicos)
  worldToScreen(angle, distanceOffset = 0) {
    const local = polarToLocal(angle, this.radius + distanceOffset);
    const rot = this.container.rotation;
    const rx = local.x * Math.cos(rot) - local.y * Math.sin(rot) + this.container.x;
    const ry = local.x * Math.sin(rot) + local.y * Math.cos(rot) + this.container.y;
    return {
      x: this.rt.x - (this.rt.width * this.zoom) / 2 + rx * this.zoom,
      y: this.rt.y - (this.rt.height * this.zoom) / 2 + ry * this.zoom,
    };
  }

  screenToAngle(sx, sy, camAngle) {
    const lx = (sx - (this.rt.x - (this.rt.width * this.zoom) / 2)) / this.zoom - this.container.x;
    const ly = (sy - (this.rt.y - (this.rt.height * this.zoom) / 2)) / this.zoom - this.container.y;
    return Math.atan2(lx, -ly) + camAngle;
  }

  visibleArc() {
    return (this.rt.width / 2) / this.radius;
  }

  isNear(angle, camAngle) {
    return Math.abs(angleDelta(camAngle, angle)) < this.visibleArc();
  }

  setVisible(visible) {
    this.rt.setVisible(visible);
  }

  destroy() {
    this.critters.destroy();
    this.container.destroy();
    this.rt.destroy();
  }
}
