// Vista de planeta completo: el planeta redibujado chico, con iconos simples y el granjero parado arriba.
import { crops } from '../config/crops.js';
import { planets } from '../config/planets.js';
import { paintPlanet } from '../art/planetPainter.js';
import { polarToLocal } from '../model/planetLayout.js';
import { lifeSampler, lifeSignature } from './lifeField.js';

export class PlanetViewRenderer {
  constructor(scene, planetId, layout, options = {}) {
    this.scene = scene;
    this.planetId = planetId;
    this.layout = layout;
    this.radius = 60;
    this.showFarmer = options.showFarmer ?? true;
    this.container = scene.add.container(0, 0).setDepth(options.depth ?? 10);
    this.planetKey = 'planetMini_' + planetId + (options.keySuffix || '');
    this.planetImage = scene.add.image(0, 0, '__DEFAULT');
    this.container.add(this.planetImage);
    this.ship = scene.add.image(0, 0, 'miniShip').setOrigin(0.5, 1);
    this.tank = scene.add.image(0, 0, 'miniTank').setOrigin(0.5, 1);
    this.cropIcons = layout.plots.map(() => scene.add.image(0, 0, 'miniSprout').setOrigin(0.5, 1).setVisible(false));
    this.botIcons = [];
    this.farmer = scene.add.image(0, 0, 'farmerIdle0').setOrigin(0.5, 1).setVisible(this.showFarmer);
    this.container.add([this.ship, this.tank, ...this.cropIcons, this.farmer]);
    this.signature = '';
    this.cooldown = 0;
    this.time = 0;
  }

  resize(width, height, radius) {
    this.radius = Math.max(24, Math.round(radius));
    this.container.setPosition(Math.round(width / 2), Math.round(height / 2 + 6));
    this.signature = '';
    this.placeStatic();
  }

  placeStatic() {
    this.put(this.ship, 0, -1);
    this.put(this.tank, this.layout.structures[1].angle * 1.6, -1);
  }

  put(image, angle, offset) {
    const p = polarToLocal(angle, this.radius + offset);
    image.setPosition(p.x, p.y).setRotation(angle);
  }

  repaint(plots, planetLife) {
    const sampler = lifeSampler(this.layout, plots, planetLife);
    const canvas = paintPlanet(this.radius, sampler, {
      dryTop: planets[this.planetId].dryTop,
      planetLife,
      seed: planets[this.planetId].seed,
      band: 3,
      atmosphere: Math.min(1, planetLife * 1.6),
      atmosphereThickness: 7,
      buckets: Math.max(48, Math.round(this.radius * 2)),
    });
    if (this.scene.textures.exists(this.planetKey)) this.scene.textures.remove(this.planetKey);
    this.scene.textures.addCanvas(this.planetKey, canvas);
    this.planetImage.setTexture(this.planetKey).setOrigin(0.5);
  }

  // view: { dt, camAngle, plots, planetLife, farmer, bots }
  update(view) {
    this.time += view.dt;
    this.cooldown -= view.dt;
    const sig = lifeSignature(view.plots, view.planetLife) + this.radius;
    if (sig !== this.signature && this.cooldown <= 0) {
      this.signature = sig;
      this.cooldown = 0.5;
      this.repaint(view.plots, view.planetLife);
    }
    this.container.setRotation(-view.camAngle);
    this.layout.plots.forEach((plot, i) => {
      const state = view.plots[i];
      const icon = this.cropIcons[i];
      if (!state.crop) {
        icon.setVisible(false);
        return;
      }
      icon.setVisible(true).setTexture(state.wilted ? 'miniWilt' : crops[state.crop].mini[state.stage]);
      this.put(icon, plot.angle, -1);
    });
    if (view.farmer && this.showFarmer) {
      const f = view.farmer;
      this.farmer.setTexture(f.frameKey()).setFlipX(f.facing < 0);
      this.put(this.farmer, f.angle, -1 + f.height * 0.5);
    }
    const bots = view.bots || [];
    while (this.botIcons.length < bots.length) {
      const icon = this.scene.add.image(0, 0, 'miniBot');
      this.container.add(icon);
      this.botIcons.push(icon);
    }
    bots.forEach((bot, i) => this.put(this.botIcons[i], bot.angle, 9 + bot.bob() * 0.5));
  }

  screenToAngle(sx, sy, camAngle) {
    const dx = sx - this.container.x;
    const dy = sy - this.container.y;
    const dist = Math.hypot(dx, dy);
    if (dist > this.radius + 36) return null;
    return Math.atan2(dx, -dy) + camAngle;
  }

  setVisible(visible) {
    this.container.setVisible(visible);
  }

  destroy() {
    this.container.destroy();
  }
}
