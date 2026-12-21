import { colorKey } from '../art/textureFactory.js';
// Clima en la vista de superficie: nubes que pasan, gotas que caen hacia el planeta y polvo que vuela.
// Todo vive dentro del contenedor del planeta, asi gira con el y queda en la misma grilla de pixeles.
import { polarToLocal } from '../model/planetLayout.js';

const maxDrops = 90;
const maxMotes = 70;
const cloudCount = 5;

export class SurfaceWeather {
  constructor(scene, container, radius, insertBefore) {
    this.scene = scene;
    this.container = container;
    this.radius = radius;
    this.drops = [];
    this.motes = [];
    this.clouds = [];
    const index = container.getIndex(insertBefore);
    for (let i = 0; i < cloudCount; i += 1) {
      const image = scene.make.image({ key: 'cloudRain' }, false).setVisible(false);
      container.addAt(image, index);
      this.clouds.push({ image, offset: (i / cloudCount) * 1.6 - 0.8, height: 64 + (i % 3) * 9, speed: 0.6 + (i % 2) * 0.3 });
    }
    this.time = 0;
    this.spawnTimer = 0;
  }

  obtain(list, width, height, color) {
    const key = colorKey(this.scene, color, width, height);
    const item = list.find((p) => !p.alive);
    if (item) {
      item.alive = true;
      item.image.setVisible(true).setTexture(key);
      return item;
    }
    const image = this.scene.make.image({ key }, false);
    this.container.add(image);
    const fresh = { image, alive: true };
    list.push(fresh);
    return fresh;
  }

  // view: { dt, camAngle, kind, intensity, approach, arc }
  update(view) {
    this.time += view.dt;
    const showClouds = view.kind !== 'clear' || view.approach > 0;
    const cloudKey = (view.kind === 'clear' ? view.next : view.kind) === 'dust' ? 'cloudDust' : 'cloudRain';
    const cloudAlpha = view.kind === 'clear' ? view.approach * 0.8 : Math.max(0.5, view.intensity);
    this.clouds.forEach((c, i) => {
      c.image.setVisible(showClouds);
      if (!showClouds) return;
      const drift = ((this.time * 0.02 * c.speed + c.offset + 1) % 2) - 1; // -1..1 a lo ancho de la pantalla
      const angle = view.camAngle + drift * view.arc * 1.1;
      const p = polarToLocal(angle, this.radius + c.height + Math.sin(this.time + i) * 2);
      c.image.setTexture(cloudKey).setPosition(p.x, p.y).setRotation(angle).setAlpha(cloudAlpha);
    });

    this.spawnTimer += view.dt;
    if (view.kind === 'rain' && view.intensity > 0) {
      const perSecond = 70 * view.intensity;
      while (this.spawnTimer > 1 / perSecond) {
        this.spawnTimer -= 1 / perSecond;
        if (this.drops.filter((d) => d.alive).length >= maxDrops) break;
        const drop = this.obtain(this.drops, 1, 3, Math.random() < 0.3 ? 0xd8f2ff : 0x6cb6f0);
        drop.angle = view.camAngle + (Math.random() * 2 - 1) * view.arc;
        drop.dist = this.radius + 58 + Math.random() * 20;
        drop.speed = 95 + Math.random() * 30;
      }
    } else if (view.kind === 'dust' && view.intensity > 0) {
      const perSecond = 55 * view.intensity;
      while (this.spawnTimer > 1 / perSecond) {
        this.spawnTimer -= 1 / perSecond;
        if (this.motes.filter((m) => m.alive).length >= maxMotes) break;
        const mote = this.obtain(this.motes, Math.random() < 0.4 ? 3 : 2, 1, Math.random() < 0.5 ? 0xe2bd84 : 0xb9854f);
        mote.angle = view.camAngle - view.arc * 1.05;
        mote.dist = this.radius + 2 + Math.random() * 60;
        mote.speed = (70 + Math.random() * 50) / this.radius;
        mote.life = 0;
      }
    } else {
      this.spawnTimer = 0;
    }

    for (const d of this.drops) {
      if (!d.alive) continue;
      d.dist -= d.speed * view.dt;
      if (d.dist <= this.radius) {
        d.alive = false;
        d.image.setVisible(false);
        continue;
      }
      const p = polarToLocal(d.angle, d.dist);
      d.image.setPosition(p.x, p.y).setRotation(d.angle);
    }
    for (const m of this.motes) {
      if (!m.alive) continue;
      m.angle += m.speed * view.dt;
      m.life += view.dt;
      if (m.life > 3) {
        m.alive = false;
        m.image.setVisible(false);
        continue;
      }
      const p = polarToLocal(m.angle, m.dist + Math.sin(m.life * 6) * 2);
      m.image.setPosition(p.x, p.y).setRotation(m.angle);
    }
  }
}
