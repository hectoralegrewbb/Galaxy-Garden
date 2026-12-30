// Vista de superficie. Cada cosa se dibuja en su lugar de la pantalla, en pixeles enteros: el banco de
// sprites entrega el dibujo ya girado y aca nunca se escala ni se rota una imagen suelta.
import { crops } from '../config/crops.js';
import { planets } from '../config/planets.js';
import { artScale, surfaceAnchor } from '../config/constants.js';
import { weatherEffects } from '../model/weather.js';
import { PlanetPainter } from '../art/planetPainter.js';
import { mixHex, mixHue, relight } from '../art/palette.js';
import { polarToLocal, angleDelta } from '../model/planetLayout.js';
import { isRipe, isThirsty } from '../model/plotModel.js';
import { friendBeside } from '../model/growth.js';
import { PixelSpray } from './pixelSpray.js';
import { lifeSampler, lifeSignature } from './lifeField.js';
import { WeatherFx, rainbowCanvas } from './weatherFx.js';
import { LifeCritters } from './lifeCritters.js';

// Chispas que suelta cada robot mientras trabaja
const botSparks = { water: [0x6cb6f0, 0xd8f2ff], plant: [0xb9854f, 0x8a5a3a], care: [0xb5e36a, 0xff9ab8], harvest: [0xffe98a, 0xf08a2a] };
const flowerKinds = ['flowerDeco', 'flowerDecoB', 'flowerDecoC', 'mushroom'];
const popTime = 0.42;

// Rebote al brotar: aplastado, estirado y quieto. t de 0 a 1, en pixeles enteros
const popSquash = (t, height) => Math.round(height * (t < 0.3 ? 0.34 * (1 - t / 0.3) : -0.1 * Math.sin(((t - 0.3) / 0.7) * Math.PI)));

export class SurfaceRenderer {
  constructor(scene, bank, planetId, layout) {
    this.scene = scene;
    this.bank = bank;
    this.planetId = planetId;
    this.layout = layout;
    this.radius = layout.radius * artScale;
    this.time = 0;
    this.snow = 0;
    this.signature = '';
    this.repaintCooldown = 0;
    this.floats = [];

    this.container = scene.add.container(0, 0).setDepth(10);
    this.lights = scene.add.graphics().setDepth(13);
    this.buildBackdrop();
    this.back = this.group();
    this.buildPlots();
    this.front = this.group();
    this.farmerImage = this.image(this.middle);
    this.bubble = this.image(this.front).setVisible(false);
    this.dropImages = [];
    this.botImages = [];
    this.spray = new PixelSpray(scene, this.front);
    this.weather = new WeatherFx(scene, this.skyGroup, this.front, bank);
    this.critters = new LifeCritters(scene, this.front, this.radius, bank, this.spray);
    this.resize(scene.scale.gameSize.width, scene.scale.gameSize.height);
  }

  group() {
    const group = this.scene.make.container({ x: 0, y: 0 }, false);
    this.container.add(group);
    return group;
  }

  image(parent) {
    const image = this.scene.make.image({ key: '__DEFAULT' }, false);
    parent.add(image);
    return image;
  }

  // ---- armado ----

  buildBackdrop() {
    const { textures } = this.scene;
    if (!textures.exists('rainbow')) textures.addCanvas('rainbow', rainbowCanvas());
    this.rainbow = this.image(this.container).setTexture('rainbow').setOrigin(0.5, 1).setAlpha(0);
    this.skyGroup = this.group();
    // sierras, cara y borde van juntos en una textura del tamaño de lo que se ve
    this.groundKey = 'ground_' + this.planetId;
    this.groundImage = this.image(this.container).setOrigin(0);
  }

  buildGround() {
    const { textures } = this.scene;
    const { seed } = planets[this.planetId];
    const waves = Math.max(5, Math.round(this.radius / 26));
    const half = Math.ceil(this.width / 2) + 1;
    this.painter = new PlanetPainter(this.radius, {
      seed,
      ridges: [{ height: 46, waves, drift: 0.62, seed: seed + 3 }, { height: 24, waves: waves * 1.6, drift: 0.82, seed: seed + 9 }],
      region: { x0: -half, x1: half, y0: -this.radius - 48, y1: this.height - this.horizonY - this.radius + 1 },
    });
    this.groundImage.setTexture('__DEFAULT');
    if (textures.exists(this.groundKey)) textures.remove(this.groundKey);
    this.groundTexture = textures.addCanvas(this.groundKey, this.painter.canvas);
    this.groundImage.setTexture(this.groundKey).setOrigin(0).setPosition(this.painter.area.x0, this.painter.area.y0);
    this.signature = '';
    this.repaintCooldown = 0;
  }

  // Atras: hoyos y arboles. Medio: tierra, deco, estructuras y granjero. Adelante: cultivos.
  buildPlots() {
    const { layout } = this;
    this.soils = [];
    this.plants = [];
    layout.plots.filter((plot) => plot.slot === 'tree').forEach((plot) => {
      this.soils[plot.index] = this.image(this.back);
      this.plants[plot.index] = this.image(this.back);
    });
    this.middle = this.group();
    this.structures = layout.structures.map((s) => ({ ...s, image: this.image(this.middle) }));
    this.decor = [...layout.decor.map((d, i) => ({ ...d, kind: d.kind.startsWith('flower') ? flowerKinds[i % 4] : d.kind, at: d.kind === 'tuft' ? 0.35 : d.kind.startsWith('flower') ? 0.6 : 0 })), ...this.lushDecor()].map((d) => ({ ...d, image: this.image(this.middle), shown: false, pop: 0 }));
    layout.plots.filter((plot) => plot.slot !== 'tree').forEach((plot) => (this.soils[plot.index] = this.image(this.middle)));
    this.cropGroup = this.group();
    layout.plots.filter((plot) => plot.slot !== 'tree').forEach((plot) => (this.plants[plot.index] = this.image(this.cropGroup)));
    this.icons = layout.plots.map(() => this.image(this.cropGroup).setVisible(false));
    this.plotState = layout.plots.map(() => ({ stage: -1, pop: 0, tier: -1 }));
  }

  // Pasto y flores de mas, que brotan de a poco a medida que el planeta revive
  lushDecor() {
    const count = Math.round(this.layout.circumference / 13);
    return Array.from({ length: count }, (_, i) => {
      const h = Math.abs(Math.sin((i + 1) * 91.7 + this.layout.radius) * 43758.5) % 1;
      const angle = ((i + h * 0.8) / count) * Math.PI * 2;
      const kind = h < 0.7 ? 'tuft' : flowerKinds[Math.floor(h * 40) % 4];
      return { kind, angle, flip: h > 0.5, at: 0.3 + ((h * 7.3) % 1) * 0.6 };
    }).filter((d) => Math.abs(angleDelta(0, d.angle)) * this.layout.radius > 46);
  }

  resize(width, height) {
    this.width = width;
    this.height = height;
    this.horizonY = Math.round(height * surfaceAnchor);
    this.container.setPosition(Math.round(width / 2), this.horizonY + this.radius);
    this.lights.setPosition(this.container.x, this.container.y);
    this.buildGround();
  }

  // ---- cada cuadro ----

  place(image, key, angle, offset, options = {}) {
    const rel = angleDelta(this.cam, angle);
    const visible = Math.abs(rel) < this.arc + 0.2;
    image.setVisible(visible);
    if (!visible) return image;
    const p = polarToLocal(rel, this.radius + offset);
    this.bank.apply(image, key, { angle: rel, ...options });
    return image.setPosition(Math.round(p.x), Math.round(p.y));
  }

  // view: { camAngle, farmer, plots, planetLife, bots, bubbleKey, showTreeSpots, weather, sky, drops, mail, dt }
  update(view) {
    const { dt } = view;
    this.time += dt;
    this.cam = Math.round(view.camAngle * this.radius) / this.radius; // camara en pasos de un pixel
    this.arc = this.visibleArc();
    this.effects = weatherEffects(view.weather);
    const stormy = view.weather.kind !== 'clear' && view.weather.kind !== 'stars';
    const snowing = view.weather.kind === 'snow' ? view.weather.intensity : 0;
    this.snow += (snowing - this.snow) * Math.min(1, dt * (snowing > this.snow ? 0.22 : 0.12));
    this.repaint(view);
    this.syncBackdrop(view);
    this.syncDecor(view, dt);
    this.syncPlots(view);
    this.syncFarmer(view.farmer, view.bubbleKey);
    this.syncBots(view.bots, dt);
    this.syncDrops(view.drops);
    this.syncFloats(dt);
    const scene = { dt, plots: view.plots, layout: this.layout, planetLife: view.planetLife, camAngle: this.cam, arc: this.arc, night: view.sky.night, stormy };
    this.critters.update(scene);
    this.weather.update({ ...view.weather, dt, halfWidth: this.width / 2, radius: this.radius, top: -this.container.y });
    this.spray.update(dt, this.cam);
    this.drawLights(view, scene);
  }

  repaint(view) {
    const { dryTop } = planets[this.planetId];
    this.repaintCooldown -= view.dt;
    const snow = Math.round(this.snow * 6) / 6;
    const sig = lifeSignature(view.plots, view.planetLife) + snow + ':' + Math.round(view.planetLife * 40);
    if (sig === this.signature || this.repaintCooldown > 0) return;
    this.signature = sig;
    this.repaintCooldown = 0.5;
    this.sampler = lifeSampler(this.layout, view.plots, view.planetLife);
    this.painter.setGround({ lifeAt: this.sampler, dryTop, planetLife: view.planetLife, snow });
  }

  // Perspectiva aerea: lo lejano toma el color del cielo, y mas en la base que en el filo
  ridgeColors({ planetLife, sky, atmosphere }) {
    const land = mixHue(planets[this.planetId].dryTop[2], '#3f8a5a', Math.min(1, planetLife * 1.2));
    const dusk = mixHex(land, '#1d1840', sky.night ? 0.35 : 0);
    const haze = mixHex('#2a2457', sky.sky[1], atmosphere);
    return [0.6, 0.3].map((far) => {
      const body = mixHex(dusk, haze, far);
      return [relight(body, 0.06), body, relight(body, -0.045), mixHex(body, haze, 0.55)];
    });
  }

  syncBackdrop(view) {
    const { weather } = view;
    this.ridgeTimer = (this.ridgeTimer || 0) - view.dt;
    if (this.ridgeTimer <= 0) {
      this.ridgeTimer = 0.6;
      this.painter.setRidgeColors(this.ridgeColors(view));
    }
    if (this.painter.draw(this.cam)) this.groundTexture.refresh();
    const bow = weather.rainbow > 0 ? Math.min(1, weather.rainbow / 5, (28 - weather.rainbow) / 3) : 0;
    this.rainbow.setAlpha(Math.round(Math.max(0, bow) * 0.62 * 10) / 10).setPosition(-Math.round(this.width * 0.12), -this.radius + 14);
  }

  syncDecor(view, dt) {
    for (const d of this.decor) {
      const life = this.sampler ? this.sampler(d.angle) : 0;
      const shown = d.kind === 'crackDeco' ? life < 0.25 : life >= d.at;
      if (shown && !d.shown && this.time > 1) {
        d.pop = popTime;
        this.spray.burst(d.angle, this.radius + 4, { colors: d.kind === 'tuft' ? [0xb5e36a, 0x7cc65a] : [0xff9ab8, 0xffe98a, 0xb5e36a], count: 5, speed: 46 });
      }
      d.shown = shown;
      d.pop = Math.max(0, d.pop - dt);
      if (!shown) {
        d.image.setVisible(false);
        continue;
      }
      const soft = d.kind === 'tuft' || flowerKinds.includes(d.kind);
      const look = this.snow > 0.45 && d.kind !== 'crackDeco' ? 'snow' : '';
      this.place(d.image, d.kind, d.angle, d.kind === 'crackDeco' ? -5 : 0, { flip: d.flip, look, sway: soft && d.kind !== 'mushroom' ? this.sway(d.angle, 1) : 0, squash: d.pop ? popSquash(1 - d.pop / popTime, 12) : 0 });
    }
    for (const s of this.structures) this.place(s.image, s.kind === 'mailbox' && view.mail ? 'mailboxFlag' : s.kind, s.angle, 1, { look: this.snow > 0.45 ? 'snow' : '' });
  }

  // Viento: vaiven en pixeles enteros, mas fuerte con el clima y siempre para el mismo lado en las rafagas
  sway(angle, reach) {
    const { wind } = this.effects;
    const gust = Math.max(0, wind - 1.5) * (0.6 + 0.4 * Math.sin(this.time * 2.7 + angle * 3));
    return Math.max(-4, Math.min(5, Math.round((Math.sin(this.time * (1.3 + wind * 0.5) + angle * 11) * 0.75 * Math.min(2, wind) + gust) * reach)));
  }

  plantKey(state, crop) {
    if (state.stage === 0) return 'sprout';
    if (crop.slot === 'tree' && state.stage === 2 && state.harvests > 0) return crop.id + 'bloom';
    return crop.id + state.stage;
  }

  syncPlots(view) {
    const { dt, plots, showTreeSpots } = view;
    this.layout.plots.forEach((plot, i) => {
      const state = plots[i];
      const memory = this.plotState[i];
      const tree = plot.slot === 'tree';
      const wet = state.moisture > 0.04;
      const look = this.snow > 0.45 ? 'snow' : '';
      if (tree && state.crop) this.soils[i].setVisible(false);
      else if (tree && plot.hidden && !showTreeSpots) this.soils[i].setVisible(false);
      else if (tree) this.place(this.soils[i], wet ? 'treeSpotWet' : 'treeSpotDry', plot.angle, -2, { look });
      else this.place(this.soils[i], wet ? 'soilWet' : 'soilDry', plot.angle, -5, { look });
      const image = this.plants[i];
      const icon = this.icons[i];
      if (!state.crop) {
        image.setVisible(false);
        icon.setVisible(false);
        memory.stage = -1;
        return;
      }
      const crop = crops[state.crop];
      const key = this.plantKey(state, crop);
      if (memory.stage !== state.stage) {
        if (memory.stage >= 0 || (state.stage === 0 && this.time > 0.5)) memory.pop = popTime;
        memory.stage = state.stage;
        const friend = state.stage === 1 ? friendBeside(this.layout, plots, i) : -1;
        if (friend >= 0) this.float('icon_friends', plot.angle, 40);
      }
      memory.pop = Math.max(0, memory.pop - dt);
      this.bloom(memory, plot, state);
      const height = this.bank.heightOf(key);
      const looks = [state.wilted ? 'wilt' : '', state.golden && isRipe(state) ? 'gold' : '', look].filter(Boolean).join('+');
      const droop = state.wilted ? (i % 2 ? 3 : -3) : 0;
      this.place(image, key, plot.angle, tree ? -2 : -3, {
        look: looks,
        flip: i % 2 === 1 && !tree,
        sway: droop || (state.stage > 0 ? this.sway(plot.angle, tree ? 0.9 : 1) : 0),
        squash: memory.pop ? popSquash(1 - memory.pop / popTime, height) : 0,
      });
      if (isRipe(state) && Math.random() < (state.golden ? 0.12 : 0.015)) this.spray.burst(plot.angle + (Math.random() - 0.5) * 0.06, this.radius + height * (0.3 + Math.random() * 0.6), { colors: [0xffe98a, 0xffffff], count: 1, speed: 16, gravity: -20, life: 0.8 });
      if (tree && state.stage >= 2 && this.effects.wind > 2 && Math.random() < 0.05) this.spray.burst(plot.angle, this.radius + height * 0.7, { colors: [state.harvests && state.crop === 'cherry' ? 0xffa8c2 : 0x97d95a], count: 1, size: 2, speed: 40, gravity: 60, life: 1.4 });
      const thirsty = isThirsty(state);
      icon.setVisible(false);
      if (thirsty && (!state.wilted || Math.floor(this.time * 3) % 2 === 0)) this.place(icon, state.wilted ? 'icon_dropEmpty' : 'icon_drop', plot.angle, height + 9 + Math.round(Math.sin(this.time * 4 + i) * 2), { angle: 0 });
    });
  }

  // Cuando una parcela pasa un escalon de vida, suelta petalos: se nota que el suelo revive
  bloom(memory, plot, state) {
    const tier = Math.floor(state.life * 3);
    if (memory.tier >= 0 && tier > memory.tier) this.spray.burst(plot.angle, this.radius + 14, { colors: [0xff9ab8, 0xffe98a, 0xf4f1e8, 0xb5e36a], count: 12, size: 2, speed: 66, gravity: 60, life: 1.2, spread: 2.4 });
    memory.tier = tier;
  }

  syncFarmer(farmer, bubbleKey) {
    this.place(this.farmerImage, farmer.frameKey(), farmer.angle, -1 + farmer.height * artScale, { flip: farmer.facing < 0, squash: farmer.squashPixels(), sway: farmer.leanPixels() });
    if (bubbleKey && farmer.grounded) this.place(this.bubble, bubbleKey, farmer.angle, 58 + Math.round(Math.sin(this.time * 5) * 2), { angle: 0 });
    else this.bubble.setVisible(false);
  }

  syncBots(bots, dt) {
    while (this.botImages.length < bots.length) this.botImages.push(this.image(this.front));
    this.botImages.forEach((image, i) => i >= bots.length && image.setVisible(false));
    bots.forEach((bot, i) => {
      // baja a trabajar y vuelve a subir
      bot.dip = (bot.dip || 0) + ((bot.spraying > 0 ? 14 : 0) - (bot.dip || 0)) * Math.min(1, dt * 7);
      const lift = Math.round((bot.hover + bot.bob()) * artScale - bot.dip);
      this.place(this.botImages[i], bot.frameKey(), bot.angle, lift, { flip: bot.direction < 0, sway: bot.spraying > 0 ? 0 : bot.direction * 2 });
      if (bot.spraying > 0 && Math.random() < 0.6) this.spray.burst(bot.angle, this.radius + lift - 14, { colors: botSparks[bot.type], count: 1, size: bot.type === 'water' ? 1 : 2, speed: 40, up: -1, life: 0.6, spread: 0.7 });
    });
  }

  syncDrops(drops) {
    while (this.dropImages.length < drops.length) this.dropImages.push(this.image(this.front));
    this.dropImages.forEach((image, i) => i >= drops.length && image.setVisible(false));
    drops.forEach((drop, i) => {
      const image = this.dropImages[i];
      if (drop.kind === 'seed') this.place(image, 'floatSeed', drop.angle, Math.round(drop.lift * artScale), { angle: 0, sway: Math.round(Math.sin(this.time * 3 + drop.id) * 2) });
      else if (drop.age < drop.fall) {
        const t = drop.age / drop.fall;
        this.place(image, 'fallenStar', drop.angle - ((1 - t) * 90) / this.radius, 8 + (1 - t) ** 0.8 * 210, { angle: 0 });
        this.spray.burst(drop.angle - ((1 - t) * 90) / this.radius, this.radius + 8 + (1 - t) ** 0.8 * 210, { colors: [0xffe98a, 0xffffff, 0xb99be6], count: 2, speed: 14, gravity: 0, life: 0.5 });
        drop.landed = false;
      } else {
        if (!drop.landed) {
          drop.landed = true;
          this.spray.burst(drop.angle, this.radius + 4, { colors: [0xffe98a, 0xffffff], count: 14, size: 2, speed: 90, life: 0.7, spread: 2.4 });
        }
        this.place(image, 'fallenStar', drop.angle, 9 + Math.round(Math.sin(this.time * 4 + drop.id) * 2), { angle: 0 });
      }
    });
  }

  // Icono que sube y se va (amigas, corazones, estrellas juntadas)
  float(key, angle, height) {
    this.floats.push({ image: this.image(this.front), key, angle, height, age: 0 });
  }

  syncFloats(dt) {
    this.floats = this.floats.filter((f) => {
      f.age += dt;
      if (f.age > 1.3) {
        f.image.destroy();
        return false;
      }
      this.place(f.image, f.key, f.angle, Math.round(f.height + f.age * 22), { angle: 0 });
      f.image.setAlpha(f.age > 1 ? 0.5 : 1);
      return true;
    });
  }

  // Luces por encima del tinte: ventanas, robots, plantas que brillan, estrellas y luciernagas
  drawLights(view, scene) {
    const g = this.lights.clear();
    if (!view.sky.night && view.weather.kind !== 'stars') return;
    const glow = (angle, lift, size, color, alpha = 0.16) => {
      const rel = angleDelta(this.cam, angle);
      if (Math.abs(rel) > this.arc + 0.1) return;
      const p = polarToLocal(rel, this.radius + lift);
      const x = Math.round(p.x);
      const y = Math.round(p.y);
      g.fillStyle(color, alpha).fillCircle(x, y, size).fillCircle(x, y, Math.round(size * 0.55));
    };
    if (view.sky.night) {
      for (const side of [-19, 19]) glow((side * 1) / this.radius, 18, 13, 0xffe063, 0.2);
      glow(0, 47, 20, 0x8fcdf8, 0.13);
      view.bots.forEach((bot) => glow(bot.angle, (bot.hover + bot.bob()) * artScale - (bot.dip || 0), 12, { water: 0x8fcdf8, plant: 0xffe063, care: 0x97d95a, harvest: 0xffae45 }[bot.type], 0.15));
      this.layout.plots.forEach((plot, i) => {
        const p = view.plots[i];
        if (p.stage >= 2 && crops[p.crop]?.nightGrowth) glow(plot.angle, plot.slot === 'tree' ? 46 : 27, plot.slot === 'tree' ? 26 : 12, p.crop === 'moon' ? 0x7fd9c4 : 0xb99be6, 0.16);
      });
      this.critters.drawFireflies(g, scene);
    }
    view.drops.forEach((drop) => drop.kind === 'star' && glow(drop.angle, 9, 13 + Math.round(Math.sin(this.time * 4 + drop.id) * 2), 0xffe063, drop.age < drop.fall ? 0 : 0.2));
  }

  // ---- efectos ----

  effectAt(angle, kind) {
    const r = this.radius;
    const s = this.spray;
    if (kind === 'plant') s.burst(angle, r + 3, { colors: [0x8f5f40, 0xc08a55, 0x5f3f36], count: 12, size: 2, speed: 80 });
    if (kind === 'water') s.burst(angle, r + 40, { colors: [0x6cb6f0, 0xd8f2ff, 0x3f7fd0], count: 18, size: 2, speed: 55, up: -1, spread: 1.2, life: 0.6 });
    if (kind === 'harvest') s.burst(angle, r + 12, { colors: [0x7cc65a, 0xb5e36a, 0xffe98a], count: 16, size: 2, speed: 125, life: 0.8 });
    if (kind === 'golden') s.burst(angle, r + 16, { colors: [0xffe063, 0xfff8c4, 0xffffff], count: 30, size: 3, speed: 150, life: 1.1, spread: 2.6 });
    if (kind === 'grow') s.burst(angle, r + 6, { colors: [0xb5e36a, 0xffffff], count: 7, speed: 52, gravity: 40, life: 0.7 });
    if (kind === 'land') s.burst(angle, r + 1, { colors: [0xcfc8d8, 0xe2bd84], count: 7, size: 2, speed: 46, spread: 3, life: 0.4 });
    if (kind === 'refill') s.burst(angle, r + 26, { colors: [0x6cb6f0, 0xd8f2ff], count: 14, size: 2, speed: 62, gravity: 60, life: 0.7 });
    if (kind === 'star') s.burst(angle, r + 12, { colors: [0xffe98a, 0xffffff, 0xb99be6], count: 20, size: 2, speed: 120, life: 0.9, spread: 2.6 });
  }

  // ---- coordenadas ----

  worldToScreen(angle, lift = 0) {
    const p = polarToLocal(angleDelta(this.cam ?? 0, angle), this.radius + lift * artScale);
    return { x: this.container.x + p.x, y: this.container.y + p.y };
  }

  screenToAngle(x, y, camAngle) {
    return Math.atan2(x - this.container.x, -(y - this.container.y)) + camAngle;
  }

  visibleArc() {
    return this.width / 2 / this.radius;
  }

  isNear(angle, camAngle) {
    return Math.abs(angleDelta(camAngle, angle)) < this.visibleArc();
  }

  setVisible(visible) {
    this.container.setVisible(visible);
    this.lights.setVisible(visible);
  }

  destroy() {
    this.critters.destroy();
    this.container.destroy();
    this.lights.destroy();
    const { textures } = this.scene;
    if (textures.exists(this.groundKey)) textures.remove(this.groundKey);
  }
}
