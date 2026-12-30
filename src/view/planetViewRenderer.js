// Vista de planeta completo: el planeta redibujado chico, con minis de cada planta, los robots en
// orbita, el clima alrededor y el granjero parado arriba. Misma grilla de pixeles que la superficie.
import { planets } from '../config/planets.js';
import { PlanetRim, paintSmallPlanet } from '../art/planetPainter.js';
import { miniKey } from '../art/minis.js';
import { angleDelta, polarToLocal } from '../model/planetLayout.js';
import { lifeSampler, lifeSignature } from './lifeField.js';

const weatherDots = { rain: 0x6cb6f0, snow: 0xffffff, stars: 0xffe98a };

export class PlanetViewRenderer {
  constructor(scene, bank, planetId, layout, options = {}) {
    this.scene = scene;
    this.bank = bank;
    this.planetId = planetId;
    this.layout = layout;
    this.radius = 60;
    this.showFarmer = options.showFarmer ?? true;
    this.container = scene.add.container(0, 0).setDepth(options.depth ?? 10);
    this.planetKey = 'planetMini_' + planetId + (options.keySuffix || '');
    const image = () => {
      const made = scene.add.image(0, 0, '__DEFAULT');
      this.container.add(made);
      return made;
    };
    this.make = image;
    this.halo = scene.add.graphics();
    this.container.add(this.halo);
    this.planetImage = image();
    this.trees = layout.plots.filter((plot) => plot.slot === 'tree').map((plot) => ({ plot, image: image() }));
    this.ship = image();
    this.tank = image();
    this.mail = image();
    this.beds = layout.plots.filter((plot) => plot.slot !== 'tree').map((plot) => ({ plot, image: image() }));
    this.farmer = image().setVisible(this.showFarmer);
    this.bots = [];
    this.clouds = Array.from({ length: 7 }, (_, i) => ({ image: image(), angle: (i / 7) * Math.PI * 2, lift: 18 + (i % 3) * 5 }));
    this.dots = scene.add.graphics();
    this.container.add(this.dots);
    this.signature = '';
    this.cooldown = 0;
    this.time = 0;
    this.cam = 0;
  }

  resize(width, height, radius) {
    const next = Math.max(24, Math.round(radius));
    if (next !== this.radius || !this.rim) {
      this.radius = next;
      this.rim = new PlanetRim(next, Math.max(0.2, Math.min(0.5, next / 160)));
      this.signature = '';
    }
    this.container.setPosition(Math.round(width / 2), Math.round(height / 2 + 6));
  }

  put(image, key, angle, lift) {
    const rel = angleDelta(this.cam, angle);
    const p = polarToLocal(rel, this.radius + lift);
    this.bank.apply(image, key, { angle: rel });
    return image.setVisible(true).setPosition(Math.round(p.x), Math.round(p.y));
  }

  repaint(plots, planetLife, snow) {
    const canvas = paintSmallPlanet(this.radius, lifeSampler(this.layout, plots, planetLife), { dryTop: planets[this.planetId].dryTop, planetLife, seed: planets[this.planetId].seed, rim: this.rim, snow });
    if (this.scene.textures.exists(this.planetKey)) this.scene.textures.remove(this.planetKey);
    this.scene.textures.addCanvas(this.planetKey, canvas);
    this.planetImage.setTexture(this.planetKey).setOrigin(0.5);
    const g = this.halo.clear();
    if (planetLife > 0.05) [[13, 0.1], [9, 0.14], [5, 0.2]].forEach(([r, a]) => g.fillStyle(0xb8e4ff, a * Math.min(1, planetLife * 1.6)).fillCircle(0, 0, this.radius + r));
  }

  // view: { dt, camAngle, plots, planetLife, farmer, bots, showTreeSpots, weather, mail }
  update(view) {
    this.time += view.dt;
    this.cooldown -= view.dt;
    this.cam = Math.round(view.camAngle * this.radius) / this.radius;
    const snow = view.weather && view.weather.kind === 'snow' ? Math.round(view.weather.intensity * 3) / 3 : 0;
    const sig = lifeSignature(view.plots, view.planetLife) + this.radius + ':' + snow;
    if (sig !== this.signature && this.cooldown <= 0) {
      this.signature = sig;
      this.cooldown = 0.5;
      this.repaint(view.plots, view.planetLife, snow);
    }
    this.planetImage.setRotation(-this.cam);
    this.put(this.ship, 'miniShip', 0, 0);
    this.put(this.tank, 'miniTank', -13 / this.radius, 0);
    this.put(this.mail, 'miniMail', 14 / this.radius, 0);
    for (const { plot, image } of [...this.trees, ...this.beds]) {
      const state = view.plots[plot.index];
      if (state.crop) this.put(image, state.wilted ? 'miniWilt' : miniKey(state.crop, state.stage), plot.angle, 0);
      else if (plot.slot === 'tree' && (!plot.hidden || view.showTreeSpots)) this.put(image, 'miniTreeSpot', plot.angle, 0);
      else image.setVisible(false);
    }
    if (view.farmer && this.showFarmer) {
      const walking = view.farmer.moving && Math.floor(this.time * 8) % 2 ? 1 : 0;
      this.put(this.farmer, 'miniFarmer', view.farmer.angle, (view.farmer.height || 0) * 0.5 + walking);
    }
    this.updateSky(view.weather, view.dt);
    const bots = view.bots || [];
    while (this.bots.length < bots.length) this.bots.push(this.make());
    this.bots.forEach((image, i) => (i < bots.length ? this.put(image, 'miniBot_' + bots[i].type, bots[i].angle, 16 + (i % 2) * 5 + bots[i].bob() * 0.5) : image.setVisible(false)));
  }

  // Nubes que rodean el planeta: aparecen con el aviso y giran durante el evento
  updateSky(weather, dt) {
    const g = this.dots.clear();
    const show = weather && (weather.kind !== 'clear' || weather.approach > 0);
    const kind = weather ? (weather.kind === 'clear' ? weather.next : weather.kind) : 'rain';
    const alpha = weather ? (weather.kind === 'clear' ? weather.approach : 1) : 0;
    const speed = kind === 'dust' || kind === 'wind' ? 0.5 : 0.18;
    this.clouds.forEach((c, i) => {
      if (!show) return c.image.setVisible(false);
      c.angle += speed * dt * (i % 2 ? 1 : 1.3);
      this.put(c.image, 'miniCloud_' + kind, c.angle, c.lift + (1 - alpha) * 12).setAlpha(Math.max(0.2, Math.round(alpha * 4) / 4));
      if (!weatherDots[kind] || weather.kind === 'clear') return undefined;
      for (let n = 0; n < 3; n += 1) {
        const fall = ((this.time * (kind === 'snow' ? 0.6 : 1.6) + i * 0.37 + n * 0.33) % 1) * (c.lift - 2);
        const p = polarToLocal(angleDelta(this.cam, c.angle) + (n - 1) * 0.05, this.radius + c.lift - 3 - fall);
        g.fillStyle(weatherDots[kind], 1).fillRect(Math.round(p.x), Math.round(p.y), 1, kind === 'rain' ? 2 : 1);
      }
      return undefined;
    });
  }

  screenToAngle(x, y, camAngle) {
    const dx = x - this.container.x;
    const dy = y - this.container.y;
    if (Math.hypot(dx, dy) > this.radius + 40) return null;
    return Math.atan2(dx, -dy) + camAngle;
  }

  setVisible(visible) {
    this.container.setVisible(visible);
  }

  destroy() {
    this.container.destroy();
  }
}
