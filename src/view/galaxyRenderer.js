// Vista galaxia: los planetas como un mapa, unidos por rutas punteadas.
import { planets, planetOrder } from '../config/planets.js';
import { paintPlanet } from '../art/planetPainter.js';
import { fontFamily } from '../config/constants.js';
import { palette } from '../art/palette.js';

// Posiciones normalizadas (0..1) en la pantalla, apaisada y vertical
const spots = {
  landscape: { brote: [0.22, 0.55], duna: [0.5, 0.3], bruma: [0.78, 0.58] },
  portrait: { brote: [0.34, 0.74], duna: [0.68, 0.46], bruma: [0.36, 0.16] },
};
const routes = [
  ['brote', 'duna'],
  ['duna', 'bruma'],
];

export class GalaxyRenderer {
  constructor(scene) {
    this.scene = scene;
    this.container = scene.add.container(0, 0).setDepth(10);
    this.routeGraphics = scene.add.graphics();
    this.container.add(this.routeGraphics);
    this.nodes = {};
    for (const id of planetOrder) {
      const image = scene.add.image(0, 0, '__DEFAULT');
      const label = scene.add
        .text(0, 0, planets[id].name.toUpperCase(), { fontFamily, fontSize: '8px', color: palette.w })
        .setOrigin(0.5, 0)
        .setShadow(1, 1, palette.k, 0, false, true);
      const sub = scene.add.text(0, 0, '', { fontFamily, fontSize: '8px', color: palette.g }).setOrigin(0.5, 0);
      const weatherIcon = scene.add.image(0, 0, 'icon_sun').setVisible(false);
      this.container.add([image, label, sub, weatherIcon]);
      this.nodes[id] = { image, label, sub, weatherIcon, x: 0, y: 0, size: 12 + planetOrder.indexOf(id) * 5, signature: '' };
    }
    this.marker = scene.add.image(0, 0, 'miniShip').setOrigin(0.5, 1);
    this.ring = scene.add.graphics();
    this.container.add([this.ring, this.marker]);
    this.selected = null;
    this.time = 0;
  }

  resize(width, height) {
    const map = width >= height ? spots.landscape : spots.portrait;
    this.width = width;
    this.height = height;
    const top = height > width ? 70 : 44;
    const usable = height - top - 50;
    this.container.setPosition(Math.round(width / 2), Math.round(height / 2));
    for (const id of planetOrder) {
      const node = this.nodes[id];
      node.x = Math.round(map[id][0] * width - width / 2);
      node.y = Math.round(top + map[id][1] * usable - height / 2);
      node.image.setPosition(node.x, node.y);
      node.label.setPosition(node.x, node.y + node.size + 8);
      node.sub.setPosition(node.x, node.y + node.size + 18);
      node.weatherIcon.setPosition(node.x + node.size + 6, node.y - node.size);
    }
    this.drawRoutes();
  }

  drawRoutes() {
    const g = this.routeGraphics;
    g.clear();
    const dots = (a, b, color) => {
      const length = Math.hypot(b.x - a.x, b.y - a.y);
      const steps = Math.floor(length / 6);
      g.fillStyle(color, 1);
      for (let i = 1; i < steps; i += 1) {
        const t = i / steps;
        g.fillRect(Math.round(a.x + (b.x - a.x) * t) - 1, Math.round(a.y + (b.y - a.y) * t) - 1, 2, 2);
      }
    };
    for (const [from, to] of routes) dots(this.nodes[from], this.nodes[to], 0x8c7fc0);
    // ruta que se pierde a planetas que todavia no existen
    const last = this.nodes.bruma;
    const away = this.width >= this.height ? { x: last.x + 120, y: last.y + 70 } : { x: last.x - 100, y: last.y - 80 };
    dots(last, away, 0x4a3f7a);
  }

  // info: { lifeByPlanet: {id: 0..1}, current, visited, dt }
  update(info) {
    this.time += info.dt;
    for (const id of planetOrder) {
      const node = this.nodes[id];
      const life = info.lifeByPlanet[id] ?? 0;
      const sig = Math.round(life * 20) + ':' + node.size;
      if (sig !== node.signature) {
        node.signature = sig;
        const key = 'planetGalaxy_' + id;
        const canvas = paintPlanet(node.size, () => life, {
          dryTop: planets[id].dryTop,
          planetLife: life,
          seed: planets[id].seed,
          band: 2,
          atmosphere: Math.min(1, life * 1.6),
          atmosphereThickness: 4,
          buckets: 32,
        });
        if (this.scene.textures.exists(key)) this.scene.textures.remove(key);
        this.scene.textures.addCanvas(key, canvas);
        node.image.setTexture(key);
      }
      const visited = info.visited.includes(id);
      node.image.setRotation(this.time * 0.15 * (id === 'duna' ? -1 : 1));
      node.image.setAlpha(visited || id === info.current ? 1 : 0.75);
      node.sub.setText(visited ? Math.round(life * 100) + '%' : 'sin visitar');
      node.sub.setColor(visited ? palette.g : palette.s);
      const w = info.weatherByPlanet ? info.weatherByPlanet[id] : null;
      const kind = w ? (w.kind !== 'clear' ? w.kind : w.warned ? w.next : null) : null;
      node.weatherIcon.setVisible(Boolean(kind) && (w.kind !== 'clear' || Math.floor(this.time * 3) % 2 === 0));
      if (kind) node.weatherIcon.setTexture('icon_' + kind);
    }
    if (!this.selected) this.selected = info.current;
    this.drawRing(this.selected);
    const here = this.nodes[info.current];
    if (!this.traveling) this.marker.setPosition(here.x, here.y - here.size - 3 + Math.sin(this.time * 4) * 1.5).setRotation(0);
  }

  cycleSelection(step) {
    const current = this.selected || planetOrder[0];
    const index = (planetOrder.indexOf(current) + step + planetOrder.length) % planetOrder.length;
    this.selected = planetOrder[index];
  }

  drawRing(id) {
    const g = this.ring;
    g.clear();
    if (!id) return;
    const node = this.nodes[id];
    const r = node.size + 6 + Math.round(Math.sin(this.time * 5));
    g.fillStyle(0xf6c945, 1);
    for (let i = 0; i < 12; i += 1) {
      const a = (i / 12) * Math.PI * 2 + this.time * 0.6;
      g.fillRect(Math.round(node.x + Math.sin(a) * r) - 1, Math.round(node.y - Math.cos(a) * r) - 1, 2, 2);
    }
  }

  hitTest(screenX, screenY) {
    const x = screenX - this.container.x;
    const y = screenY - this.container.y;
    for (const id of planetOrder) {
      const node = this.nodes[id];
      if (Math.hypot(x - node.x, y - node.y) <= node.size + 14) return id;
    }
    return null;
  }

  // Animacion de la nave yendo de un planeta a otro
  travel(from, to, onDone) {
    const a = this.nodes[from];
    const b = this.nodes[to];
    this.traveling = true;
    this.marker.setPosition(a.x, a.y - a.size - 3);
    this.marker.setRotation(Math.atan2(b.x - a.x, -(b.y - a.y)));
    this.scene.tweens.add({
      targets: this.marker,
      x: b.x,
      y: b.y - b.size - 3,
      duration: 1400,
      ease: 'Sine.InOut',
      onComplete: () => {
        this.traveling = false;
        onDone();
      },
    });
  }

  setVisible(visible) {
    this.container.setVisible(visible);
  }
}
