// Escena principal: el planeta, el granjero y las tres vistas. La interfaz vive en HudScene.
import { planets } from '../config/planets.js';
import { crops, seedOrder, slotOf } from '../config/crops.js';
import { shopItems } from '../config/shop.js';
import {
  getLayout,
  currentPlanetState,
  planetLife,
  updateWorld,
  addToBasket,
  saveState,
  travelTo,
  isCropUnlocked,
  isItemUnlocked,
} from '../model/gameState.js';
import { plantPlot, waterPlot, harvestPlot } from '../model/plotModel.js';
import { resolveAction } from '../model/actionResolver.js';
import { checkAchievements, nextGoal } from '../model/achievements.js';
import { angleDelta, isAtBase, nearestPlot } from '../model/planetLayout.js';
import { Farmer } from '../entities/farmer.js';
import { buildRobots } from '../entities/robot.js';
import { SurfaceRenderer } from '../view/surfaceRenderer.js';
import { PlanetViewRenderer } from '../view/planetViewRenderer.js';
import { GalaxyRenderer } from '../view/galaxyRenderer.js';
import { Starfield } from '../view/starfield.js';
import { ViewController } from '../view/viewController.js';
import { Tutorial } from '../systems/tutorial.js';
import { haptics } from '../systems/haptics.js';
import { plotSpacing, cameraLead, farmerSpeed } from '../config/constants.js';
import { weatherTexts } from '../config/weather.js';
import { hexToInt, mixHex } from '../art/palette.js';
import { callWeather, weatherApproach, weatherIntensity } from '../model/weather.js';
import { skyAt } from '../model/clock.js';
import { Drops, windSeed } from '../model/drops.js';
import { readyOrders, updateBook } from '../model/book.js';

export class FarmScene extends Phaser.Scene {
  constructor() {
    super('farm');
  }

  create() {
    this.ctx = this.registry.get('ctx');
    this.state = this.ctx.state;
    this.bus = this.ctx.bus;
    // la escena se reusa al cambiar de partida: arranca limpia
    this.views = null;
    this.surface = null;
    this.planetView = null;
    this.traveling = false;
    this.starfield = new Starfield(this);
    this.tint = this.add.rectangle(0, 0, 8, 8, 0xc98a4e, 0).setOrigin(0).setDepth(12).setBlendMode(Phaser.BlendModes.MULTIPLY);
    this.galaxy = new GalaxyRenderer(this);
    this.camAngle = 0;
    this.saveTimer = 0;
    this.action = { kind: 'none' };
    this.loadPlanet(this.state.currentPlanet);
    this.unlockedKeys = this.currentUnlocks();
    this.tutorial = new Tutorial(this.state, this.bus);
    this.bindInput();
    this.bindBus();
    this.scale.on('resize', this.layout, this);
    this.layout();
    this.scene.launch('hud');
    this.time.delayedCall(250, () => {
      this.tutorial.show();
      if (this.ctx.offlineSeconds > 20) this.bus.emit('toast', 'Mientras no estabas, tu granja siguió creciendo');
    });
    this.events.once('shutdown', () => this.teardown());
  }

  loadPlanet(planetId) {
    if (this.surface) this.surface.destroy();
    if (this.planetView) this.planetView.destroy();
    this.layoutData = getLayout(planetId);
    this.planetState = currentPlanetState(this.state);
    this.farmer = new Farmer(this.planetState.farmerAngle || 0);
    this.camAngle = this.farmer.angle;
    this.bots = buildRobots(this.planetState, this.layoutData.radius);
    this.drops = new Drops(this.layoutData.radius);
    this.surface = new SurfaceRenderer(this, this.ctx.bank, planetId, this.layoutData);
    this.planetView = new PlanetViewRenderer(this, this.ctx.bank, planetId, this.layoutData);
    const wrap = (target, display) => ({ setVisible: (v) => target.setVisible(v), display: () => display });
    const mode = this.views ? this.views.mode : 'surface';
    this.views = new ViewController(this, {
      surface: wrap(this.surface, this.surface.container),
      planet: wrap(this.planetView, this.planetView.container),
      galaxy: wrap(this.galaxy, this.galaxy.container),
    });
    this.views.mode = mode;
    this.views.apply();
    if (this.scale) this.layout();
  }

  layout() {
    const { width, height } = this.scale.gameSize;
    this.width = width;
    this.height = height;
    this.surface.resize(width, height);
    const portrait = height > width;
    const top = portrait ? 70 : 34;
    const bottom = portrait ? 60 : 30;
    const fit = Math.min(width / 2 - 30, (height - top - bottom - 24) / 2);
    this.planetView.resize(width, height, Math.min(fit, this.layoutData.radius * 0.75));
    this.planetView.container.setPosition(Math.round(width / 2), Math.round(top + 24 + (height - top - bottom - 24) / 2));
    this.galaxy.resize(width, height);
    this.tint.setSize(width, height);
  }

  bindInput() {
    this.keys = this.input.keyboard.addKeys('LEFT,RIGHT,UP,A,D,W,SPACE,E,ENTER,Q,TAB,V,Z,X,ONE,TWO,THREE,FOUR,FIVE,SIX,SEVEN,EIGHT,NINE,ESC');
    this.input.keyboard.addCapture('TAB,SPACE,UP,LEFT,RIGHT');
    const k = this.keys;
    k.SPACE.on('down', () => this.doAction());
    k.E.on('down', () => this.doAction());
    k.ENTER.on('down', () => this.doAction());
    [k.W, k.UP].forEach((key) => {
      key.on('down', () => this.jump());
      key.on('up', () => this.farmer.releaseJump());
    });
    // si se aprietan las dos flechas manda la ultima
    this.lastDir = 0;
    [k.LEFT, k.A].forEach((key) => key.on('down', () => (this.lastDir = -1)));
    [k.RIGHT, k.D].forEach((key) => key.on('down', () => (this.lastDir = 1)));
    k.Q.on('down', () => this.cycleCrop());
    k.TAB.on('down', () => this.cycleView());
    k.V.on('down', () => this.cycleView());
    k.Z.on('down', () => this.zoom(-1));
    k.X.on('down', () => this.zoom(1));
    ['ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE'].forEach((name, i) => k[name].on('down', () => this.selectCrop(this.ownedSeeds()[i])));
    this.input.on('wheel', (pointer, over, dx, dy) => this.zoom(dy > 0 ? 1 : -1));
    const pick = (step) => {
      if (this.views.mode !== 'galaxy' || this.ctx.menuOpen || this.traveling) return;
      this.galaxy.cycleSelection(step);
      this.ctx.sfx.play('click');
    };
    [k.LEFT, k.A].forEach((key) => key.on('down', () => pick(-1)));
    [k.RIGHT, k.D].forEach((key) => key.on('down', () => pick(1)));
  }

  bindBus() {
    const on = (name, fn) => {
      this.bus.on(name, fn, this);
      this.events.once('shutdown', () => this.bus.off(name, fn, this));
    };
    on('cmd:action', () => this.doAction());
    on('cmd:jump', () => this.jump());
    on('cmd:jumpRelease', () => this.farmer.releaseJump());
    on('cmd:zoom', (dir) => this.zoom(dir));
    on('cmd:selectCrop', (id) => this.selectCrop(id));
    on('cmd:worldTap', (x, y) => this.worldTap(x, y));
    on('cmd:travel', (id) => this.travel(id));
    on('cmd:toTitle', () => {
      this.save();
      this.ctx.menuOpen = false;
      this.scene.stop('hud');
      this.scene.start('title');
    });
    on('book:read', (letter) => {
      if (letter.nextWeather) callWeather(this.planetState.weather, this.state.currentPlanet, letter.nextWeather);
      this.save();
    });
    on('book:changed', () => {
      this.checkGoals();
      this.save();
    });
    on('shop:sold', () => {
      this.tutorial.notify('sell');
      this.checkGoals();
    });
    on('shop:bought', () => {
      this.tutorial.notify('buy');
      this.syncBots();
      this.save();
    });
  }

  teardown() {
    this.scale.off('resize', this.layout, this);
  }

  // ---- entrada ----

  inputDirection() {
    if (this.ctx.menuOpen || this.traveling || this.views.mode === 'galaxy') return 0;
    const k = this.keys;
    const c = this.ctx.controls;
    if (c.moveDir) return c.moveDir;
    const left = k.LEFT.isDown || k.A.isDown;
    const right = k.RIGHT.isDown || k.D.isDown;
    if (left && right) return this.lastDir || 0;
    return left ? -1 : right ? 1 : 0;
  }

  jump() {
    if (this.ctx.menuOpen || this.views.mode === 'galaxy') return;
    this.actOnArrive = false;
    if (this.farmer.jump()) this.onJump();
  }

  onJump() {
    this.ctx.sfx.play('jump');
    haptics.play('jump');
    this.surface.effectAt(this.farmer.angle, 'land');
  }

  zoom(dir) {
    if (this.ctx.menuOpen || this.traveling) return;
    const ok = dir > 0 ? this.views.zoomOut() : this.views.zoomIn();
    if (ok) {
      this.ctx.sfx.play(dir > 0 ? 'zoomOut' : 'zoomIn');
      haptics.play('zoom');
      this.bus.emit('mode', this.views.mode);
    }
  }

  cycleView() {
    this.zoom(this.views.canZoomOut() ? 1 : -1);
    if (this.views.mode === 'galaxy' && !this.views.busy) this.zoom(-1);
  }

  selectCrop(id) {
    if (!crops[id]) return;
    this.state.selectedCrop = id;
    this.ctx.sfx.play('click');
    if (slotOf(id) === 'tree' && !this.treeHintShown) {
      this.treeHintShown = true;
      this.bus.emit('toast', 'Los árboles van detrás de los cultivos');
    }
    this.bus.emit('selection', id);
  }

  cycleCrop() {
    const owned = this.ownedSeeds();
    const list = owned.length ? owned : this.unlockedSeeds();
    const next = list[(list.indexOf(this.state.selectedCrop) + 1) % list.length];
    this.selectCrop(next);
  }

  worldTap(x, y) {
    if (this.ctx.menuOpen || this.traveling) return;
    this.ctx.sfx.unlock();
    const mode = this.views.mode;
    if (mode === 'galaxy') {
      const id = this.galaxy.hitTest(x, y);
      if (!id) return;
      this.galaxy.selected = id;
      if (id === this.state.currentPlanet) this.zoom(-1);
      else this.bus.emit('askTravel', id);
      return;
    }
    const angle = mode === 'surface' ? this.surface.screenToAngle(x, y, this.camAngle) : this.planetView.screenToAngle(x, y, this.camAngle);
    if (angle === null || Number.isNaN(angle)) return;
    this.actOnArrive = false;
    this.farmer.walkTo(angle);
  }

  // ---- acciones ----

  // Si apretas accion parado entre parcelas, camina a la mas cercana y actua al llegar
  assistAction() {
    const near = nearestPlot(this.layoutData, this.farmer.angle, plotSpacing * 1.4);
    if (!near) return false;
    this.farmer.walkTo(near.angle);
    this.actOnArrive = true;
    return true;
  }

  doAction() {
    if (this.ctx.menuOpen || this.traveling) return;
    this.ctx.sfx.unlock();
    if (this.views.mode === 'galaxy') {
      const id = this.galaxy.selected || this.state.currentPlanet;
      if (id === this.state.currentPlanet) this.zoom(-1);
      else this.bus.emit('askTravel', id);
      return;
    }
    const action = resolveAction(this.state, this.layoutData, this.planetState.plots, this.farmer.angle);
    if (action.kind === 'none' && this.assistAction()) return;
    const plot = action.plotIndex !== undefined ? this.planetState.plots[action.plotIndex] : null;
    const angle = plot ? this.layoutData.plots[action.plotIndex].angle : this.farmer.angle;
    switch (action.kind) {
      case 'ship':
        this.refillWater(true);
        this.ctx.sfx.play('click');
        this.bus.emit('openShip');
        break;
      case 'mail':
        this.ctx.sfx.play('click');
        this.bus.emit('openBook');
        break;
      case 'plant':
        if (plantPlot(plot, action.cropId, action.slot)) {
          this.state.seeds[action.cropId] -= 1;
          this.countPlanted(action.cropId);
          this.state.selectedCrop = action.cropId;
          this.farmer.act('plant');
          this.surface.effectAt(angle, 'plant');
          this.ctx.sfx.play('plant');
          haptics.play('plant');
          this.tutorial.notify('plant');
          this.bus.emit('selection', action.cropId);
        }
        break;
      case 'water':
        waterPlot(plot);
        this.state.water -= 1;
        this.state.stats.watered += 1;
        this.farmer.act('water');
        this.surface.effectAt(angle, 'water');
        this.ctx.sfx.play('water');
        haptics.play('water');
        this.tutorial.notify('water');
        break;
      case 'harvest': {
        const result = harvestPlot(plot);
        if (!result) break;
        addToBasket(this.state, result.cropId, result.amount, result.golden);
        this.farmer.act('harvest');
        this.surface.effectAt(angle, result.golden ? 'golden' : 'harvest');
        this.ctx.sfx.play('harvest');
        haptics.play(result.golden ? 'unlock' : 'harvest');
        if (result.golden) this.celebrateGolden(result.cropId);
        const from = this.views.mode === 'surface' ? this.surface.worldToScreen(angle, 14) : { x: this.width / 2, y: this.height / 2 };
        this.bus.emit('harvestFly', { x: from.x, y: from.y, icon: 'icon_' + result.cropId, amount: result.amount });
        this.tutorial.notify('harvest');
        break;
      }
      case 'noWater':
        this.ctx.sfx.play('denied');
        this.bus.emit('toast', 'La regadera está vacía: cargala en la nave');
        break;
      case 'noSeeds':
        this.ctx.sfx.play('denied');
        this.bus.emit('toast', 'No te quedan semillas: comprá en la nave');
        break;
      case 'noTreeSeeds':
        this.ctx.sfx.play('denied');
        this.bus.emit('toast', 'Hoyo para árbol frutal: comprá uno en la nave, pestaña Árboles');
        break;
      case 'growing':
        this.bus.emit('toast', 'Está creciendo, tiene agua de sobra');
        break;
      default:
        break;
    }
    this.checkGoals();
    this.save();
  }

  celebrateGolden(cropId) {
    this.ctx.sfx.play('golden');
    this.bus.emit('unlock', '¡' + crops[cropId].name + ' dorada! Vale el triple');
  }

  countPlanted(cropId) {
    this.state.stats.planted += 1;
    if (crops[cropId].slot === 'tree') this.state.stats.treesPlanted += 1;
  }

  // Logros nuevos: aviso, sonido y la proxima meta
  checkGoals() {
    const fresh = checkAchievements(this.state);
    if (!fresh.length) return;
    fresh.forEach((item, i) => this.time.delayedCall(i * 1600, () => this.bus.emit('achievement', item)));
    const next = nextGoal(this.state);
    if (next) this.time.delayedCall(fresh.length * 1600 + 400, () => this.bus.emit('toast', 'Próxima meta: ' + next.text));
  }

  refillWater(quiet = false) {
    if (this.state.water >= this.state.canCapacity) return;
    this.state.water = this.state.canCapacity;
    this.surface.effectAt(this.layoutData.structures[1].angle, 'refill');
    this.ctx.sfx.play('refill');
    if (!quiet) this.bus.emit('toast', 'Regadera llena');
  }

  travel(planetId) {
    const from = this.state.currentPlanet;
    if (!travelTo(this.state, planetId)) {
      this.ctx.sfx.play('denied');
      this.bus.emit('toast', 'Necesitás combustible: se compra en la nave');
      return;
    }
    this.planetState.farmerAngle = this.farmer.angle;
    this.traveling = true;
    this.ctx.sfx.play('launch');
    this.galaxy.travel(from, planetId, () => {
      this.loadPlanet(planetId);
      this.traveling = false;
      this.unlockedKeys = this.currentUnlocks();
      this.save();
      this.views.setMode('planet', () => this.time.delayedCall(500, () => this.views.setMode('surface', () => this.bus.emit('mode', 'surface'))));
      this.bus.emit('mode', 'planet');
      this.ctx.sfx.play('arrive');
      this.bus.emit('toast', '¡Llegaste a ' + planets[planetId].name + '!');
    });
  }

  weatherView() {
    const w = this.planetState.weather;
    const id = this.state.currentPlanet;
    return { kind: w.kind, next: w.next, intensity: weatherIntensity(w), approach: weatherApproach(w, id), rainbow: w.rainbow };
  }

  onWeather(ev) {
    const text = weatherTexts[ev.type][ev.weather];
    if (ev.type === 'forecast') {
      this.ctx.sfx.play('forecast');
      this.bus.emit('toast', text);
    } else if (ev.type === 'start') {
      this.ctx.sfx.play(ev.weather + 'Start');
      haptics.play(ev.weather === 'rain' ? 'water' : 'tap');
      this.bus.emit(ev.weather === 'dust' ? 'toast' : 'unlock', text);
    } else {
      if (ev.weather === 'rain') this.ctx.sfx.play('rainbow');
      this.bus.emit(ev.weather === 'rain' ? 'unlock' : 'toast', text);
    }
  }

  // El cielo de la hora; con polvo se tiñe de ocre desde el horizonte
  skyNow() {
    const sky = skyAt(this.state.clock);
    const { weather } = this.planetState;
    if (weather.kind !== 'dust') return sky;
    const amount = Math.round(this.weatherView().intensity * 6) / 6;
    return { ...sky, sky: sky.sky.map((color, i) => mixHex(color, ['#f7d79a', '#dba06c', '#8f6276'][i], amount * 0.75)) };
  }

  // Luz de la escena: la hora del dia y el clima multiplican los colores, asi no se lavan ni se agrisan
  updateTint(weather, sky) {
    const mood = { dust: ['#ffdcae', 0.7], rain: ['#9fb6e4', 0.6], snow: ['#d6e2ff', 0.55], stars: ['#a497ea', sky.night ? 0 : 0.75], wind: ['#dff5ea', 0.4] }[weather.kind];
    const hour = mixHex('#ffffff', sky.tint, sky.tintAlpha);
    const color = mood ? mixHex(hour, mood[0], mood[1] * weather.intensity * (1 - sky.tintAlpha * 0.6)) : hour;
    this.tint.setFillStyle(hexToInt(color), 1).setVisible(color !== '#ffffff' && this.views.mode === 'surface');
  }

  ownedSeeds() {
    return seedOrder.filter((id) => (this.state.seeds[id] || 0) > 0);
  }

  unlockedSeeds() {
    return seedOrder.filter((id) => isCropUnlocked(this.state, id));
  }

  // Con un plantin elegido se ven los hoyos libres detras de los cultivos
  isCarryingTree() {
    const id = this.state.selectedCrop;
    return slotOf(id) === 'tree' && (this.state.seeds[id] || 0) > 0;
  }

  // Efectos de lo que hizo un robot (sonido solo si se ve en pantalla)
  onRobotWork(bot, done) {
    const angle = this.layoutData.plots[done.index].angle;
    const near = this.surface.isNear(angle, this.camAngle) && this.views.mode === 'surface';
    const sounds = { water: 'water', plant: 'plant', revive: 'grow', tend: 'grow', harvest: 'harvest' };
    if (done.kind === 'plant') {
      this.surface.effectAt(angle, 'plant');
      this.countPlanted(done.cropId);
    }
    if (done.kind === 'water') this.state.stats.watered += 1;
    if (done.kind === 'revive' || done.kind === 'tend') this.surface.effectAt(angle, 'grow');
    if (done.kind === 'harvest') {
      this.surface.effectAt(angle, done.golden ? 'golden' : 'harvest');
      if (done.golden) this.celebrateGolden(done.cropId);
    }
    if (done.kind === 'plant') this.bus.emit('selection', this.state.selectedCrop);
    if (near) this.ctx.sfx.play(sounds[done.kind]);
  }

  // Estrellas caidas y semillas del viento
  updateDrops(dt) {
    this.drops.update(dt, this.planetState.weather, this.farmer.angle);
    for (const item of this.drops.collect(this.farmer.angle, this.farmer.height)) {
      haptics.play('harvest');
      if (item.kind === 'star') {
        this.state.stardust += 1;
        this.state.tally.stardust += 1;
        this.ctx.sfx.play('star');
        this.surface.effectAt(item.angle, 'star');
        this.surface.float('icon_stardust', item.angle, 34);
        this.bus.emit('toast', 'Polvo de estrellas: tenés ' + this.state.stardust);
      } else {
        const id = windSeed(this.state);
        this.state.seeds[id] = (this.state.seeds[id] || 0) + 1;
        this.ctx.sfx.play('ripe');
        this.surface.float('icon_' + id, item.angle, 50);
        this.bus.emit('toast', 'El viento trajo una semilla de ' + crops[id].name.toLowerCase());
        this.bus.emit('selection', this.state.selectedCrop);
      }
      this.save();
    }
  }

  updateMail(dt) {
    for (const event of updateBook(this.state, dt)) {
      this.ctx.sfx.play(event === 'letterReady' ? 'unlock' : 'mail');
      if (event !== 'order') haptics.play('unlock');
      this.bus.emit('book:' + event);
    }
  }

  syncBots() {
    this.bots = buildRobots(this.planetState, this.layoutData.radius, this.bots);
  }

  currentUnlocks() {
    return [...this.unlockedSeeds(), ...Object.keys(shopItems).filter((id) => isItemUnlocked(this.state, id))];
  }

  checkUnlocks() {
    const now = this.currentUnlocks();
    const fresh = now.filter((key) => !this.unlockedKeys.includes(key));
    this.unlockedKeys = now;
    if (!fresh.length) return;
    const names = fresh.map((key) => {
      if (crops[key]) return (crops[key].slot === 'tree' ? 'plantines de ' : 'semillas de ') + crops[key].name;
      return shopItems[key].robot ? 'robot ' + shopItems[key].name.toLowerCase() : shopItems[key].name;
    });
    this.ctx.sfx.play('unlock');
    haptics.play('unlock');
    this.bus.emit('unlock', 'Nuevo en la nave: ' + names.slice(0, 3).join(', ') + (names.length > 3 ? ' y más' : ''));
  }

  save() {
    this.planetState.farmerAngle = this.farmer.angle;
    saveState(this.state);
  }

  // ---- bucle ----

  update(time, deltaMs) {
    const dt = Math.min(0.05, deltaMs / 1000);
    const radius = this.layoutData.radius;
    for (const ev of this.farmer.update(dt, this.inputDirection(), radius)) {
      if (ev === 'step' && this.views.mode === 'surface') this.ctx.sfx.play('step');
      if (ev === 'jump') this.onJump();
      if (ev === 'arrived' && this.actOnArrive) {
        this.actOnArrive = false;
        this.doAction();
      }
      if (ev === 'land') {
        this.ctx.sfx.play('land');
        haptics.play('land');
        this.surface.effectAt(this.farmer.angle, 'land');
      }
    }
    if (isAtBase(this.layoutData, this.farmer.angle) && this.farmer.grounded) this.refillWater();

    for (const ev of updateWorld(this.state, dt)) {
      if (ev.planetId !== this.state.currentPlanet) continue;
      if (ev.kind === 'weather') {
        this.onWeather(ev);
        continue;
      }
      const angle = this.layoutData.plots[ev.index].angle;
      if (ev.kind === 'grew' || ev.kind === 'ripe') {
        this.surface.effectAt(angle, 'grow');
        if (this.surface.isNear(angle, this.camAngle)) this.ctx.sfx.play(ev.kind === 'ripe' ? 'ripe' : 'grow');
        if (ev.kind === 'ripe') this.tutorial.notify('ripe');
      }
      if (ev.kind === 'wilted' && this.surface.isNear(angle, this.camAngle)) this.ctx.sfx.play('wilt');
    }
    this.bots.forEach((bot) => {
      const done = bot.update(dt, this.layoutData, this.planetState.plots, this.state);
      if (done) this.onRobotWork(bot, done);
    });

    // la camara sigue con suavidad y mira un poco hacia donde caminas
    const lead = this.views.mode === 'surface' ? this.surface.visibleArc() * cameraLead * (this.farmer.speed / farmerSpeed) : 0;
    this.camAngle += angleDelta(this.camAngle, this.farmer.angle + lead) * Math.min(1, dt * 6);
    const life = planetLife(this.planetState);
    this.action = resolveAction(this.state, this.layoutData, this.planetState.plots, this.farmer.angle);
    const weather = this.weatherView();
    const sky = this.skyNow();
    const onSurface = this.views.mode === 'surface' || this.surface.container.visible;
    const atmosphere = Math.min(1, life * 1.3);
    this.updateTint(weather, sky);
    this.updateDrops(dt);
    this.updateMail(dt);
    const mail = ['unread', 'ready'].includes(this.state.book.status) || readyOrders(this.state) > 0;
    const view = { dt, camAngle: this.camAngle, farmer: this.farmer, plots: this.planetState.plots, planetLife: life, bots: this.bots, bubbleKey: this.action.icon, showTreeSpots: this.isCarryingTree(), weather, sky, atmosphere, drops: this.drops.items, mail };
    this.starfield.update(dt, this.width, this.height, -this.camAngle * 0.25, onSurface ? { sky, strength: atmosphere, horizonY: this.surface.horizonY, radius: this.surface.radius, clock: this.state.clock } : null);
    if (this.surface.container.visible) this.surface.update(view);
    if (this.planetView.container.visible) this.planetView.update(view);
    if (this.galaxy.container.visible) {
      const lifeByPlanet = Object.fromEntries(Object.entries(this.state.planets).map(([id, p]) => [id, planetLife(p)]));
      const weatherByPlanet = Object.fromEntries(Object.entries(this.state.planets).map(([id, p]) => [id, p.weather]));
      this.galaxy.update({ dt, lifeByPlanet, weatherByPlanet, current: this.state.currentPlanet, visited: this.state.visited });
    }
    this.ctx.frame = { action: this.action, life, mode: this.views.mode, weather: this.planetState.weather, sky };
    this.ctx.music.follow({ mode: this.views.mode, planetId: this.state.currentPlanet, life, weather });

    this.saveTimer += dt;
    if (this.saveTimer > 4) {
      this.saveTimer = 0;
      this.checkUnlocks();
      this.checkGoals();
      this.save();
    }
  }
}
