// Clima en la superficie, en coordenadas de pantalla: gotas con salpicadura, polvo, hojas y rafagas,
// copos y estrellas fugaces. Todo en un Graphics y en pixeles enteros. Las nubes son sprites.
import { gradient } from '../art/palette.js';
import { bayer4, pack, pick } from '../art/dither.js';

const cloudCount = 5;
const limits = { rain: 95, dust: 80, wind: 34, snow: 90, stars: 7 };
const rates = { rain: 95, dust: 70, wind: 14, snow: 42, stars: 2.4 };

export class WeatherFx {
  constructor(scene, back, front, bank) {
    this.bank = bank;
    this.graphics = scene.make.graphics({}, false);
    front.add(this.graphics);
    this.clouds = Array.from({ length: cloudCount }, (_, i) => {
      const image = scene.make.image({ key: '__DEFAULT' }, false).setVisible(false);
      back.add(image);
      return { image, offset: i / cloudCount, lift: 118 + (i % 3) * 22, speed: 0.7 + (i % 2) * 0.35, cover: 0 };
    });
    this.items = [];
    this.splashes = [];
    this.timer = 0;
    this.time = 0;
  }

  // view: { dt, kind, next, intensity, approach, halfWidth, radius, top }
  update(view) {
    this.time += view.dt;
    this.moveClouds(view);
    this.spawn(view);
    const g = this.graphics;
    g.clear();
    const ground = (x) => -Math.sqrt(Math.max(0, view.radius * view.radius - x * x));
    this.items = this.items.filter((p) => {
      p.age += view.dt;
      return this[p.kind](g, p, view, ground);
    });
    this.splashes = this.splashes.filter((s) => {
      s.age += view.dt;
      const step = Math.floor(s.age * 16);
      if (step > 2) return false;
      g.fillStyle(0xd8f2ff, 1 - step * 0.25);
      if (step === 0) g.fillRect(s.x, s.y - 1, 2, 1);
      else g.fillRect(s.x - step, s.y - 1 - step, 1, 1).fillRect(s.x + step + 1, s.y - 1 - step, 1, 1);
      return true;
    });
  }

  moveClouds(view) {
    const event = view.kind === 'clear' ? view.next : view.kind;
    const wanted = view.kind === 'clear' ? view.approach * 0.8 : 1;
    const span = view.halfWidth * 2 + 90;
    this.clouds.forEach((c, i) => {
      c.cover += (wanted - c.cover) * Math.min(1, view.dt * 1.2);
      c.image.setVisible(c.cover > 0.04);
      if (c.cover <= 0.04) return;
      const speed = (event === 'wind' || event === 'dust' ? 30 : 9) * c.speed;
      const x = ((c.offset * span + this.time * speed) % span) - span / 2;
      const y = -view.radius - c.lift - (1 - c.cover) * 60 + Math.round(Math.sin(this.time * 0.8 + i) * 2) + (x * x) / (view.radius * 2.4);
      this.bank.apply(c.image, 'cloud_' + event);
      c.image.setPosition(Math.round(x), Math.round(y)).setAlpha(Math.round(Math.min(1, c.cover * 1.2) * 5) / 5);
    });
  }

  spawn(view) {
    const { kind, intensity, halfWidth: w } = view;
    if (!rates[kind] || intensity <= 0) {
      this.timer = 0;
      return;
    }
    this.timer += view.dt * rates[kind] * intensity * Math.min(1.6, w / 130);
    while (this.timer >= 1) {
      this.timer -= 1;
      if (this.items.length >= limits[kind] * Math.min(1.6, w / 130)) continue;
      const r = Math.random();
      const base = { kind, age: 0, seed: r * 10 };
      if (kind === 'rain') Object.assign(base, { x: (r * 2.2 - 1.1) * w, y: -view.radius - 130 - Math.random() * 60, v: 300 + Math.random() * 70, bright: Math.random() < 0.3 });
      else if (kind === 'dust') Object.assign(base, { x: -w - 12, h: 2 + Math.random() ** 1.6 * 150, v: 150 + Math.random() * 130, size: Math.random() < 0.25 ? 2 : 1, long: 3 + Math.floor(Math.random() * 7), tone: Math.random() });
      else if (kind === 'wind') Object.assign(base, { x: -w - 14, h: 12 + Math.random() * 150, v: 120 + Math.random() * 90, line: Math.random() < 0.4, tone: Math.random() });
      else if (kind === 'snow') Object.assign(base, { x: (r * 2.4 - 1.2) * w, y: -view.radius - 170 - Math.random() * 40, v: 26 + Math.random() * 26, size: Math.random() < 0.35 ? 2 : 1 });
      else Object.assign(base, { x: (r * 2 - 1.3) * w, y: view.top + Math.random() * 70, v: 170 + Math.random() * 90 });
      this.items.push(base);
    }
  }

  rain(g, p, view, ground) {
    p.y += p.v * view.dt;
    p.x += p.v * 0.09 * view.dt;
    const floor = ground(p.x);
    if (p.y >= floor) {
      if (Math.abs(p.x) < view.halfWidth) this.splashes.push({ x: Math.round(p.x), y: Math.round(floor), age: 0 });
      return false;
    }
    g.fillStyle(p.bright ? 0xd8f2ff : 0x6cb6f0, 1);
    g.fillRect(Math.round(p.x), Math.round(p.y) - 5, 1, 5);
    return true;
  }

  dust(g, p, view, ground) {
    p.x += p.v * view.dt;
    const y = ground(Math.max(-view.radius + 1, Math.min(view.radius - 1, p.x))) - p.h - Math.sin(p.age * 5 + p.seed) * 3;
    g.fillStyle(p.tone < 0.4 ? 0xf6d9a2 : p.tone < 0.8 ? 0xe2b577 : 0xc08c55, 0.9);
    g.fillRect(Math.round(p.x), Math.round(y), p.long, p.size);
    return p.x < view.halfWidth + 14;
  }

  wind(g, p, view, ground) {
    p.x += p.v * view.dt;
    const swirl = Math.sin(p.age * 3.4 + p.seed) * 9;
    const y = Math.round(ground(Math.max(-view.radius + 1, Math.min(view.radius - 1, p.x))) - p.h + swirl);
    const x = Math.round(p.x);
    if (p.line) { // rafaga: trazo largo que se ondula
      g.fillStyle(0xffffff, 0.45);
      for (let i = 0; i < 9; i += 1) g.fillRect(x - i * 4, Math.round(y - Math.sin((p.age - i * 0.05) * 3.4 + p.seed) * 3), 4, 1);
    } else {
      const flip = Math.floor(p.age * 9) % 3;
      g.fillStyle(p.tone < 0.4 ? 0x97d95a : p.tone < 0.75 ? 0x58b350 : 0xffa8c2, 1);
      if (flip === 0) g.fillRect(x, y, 4, 2);
      else if (flip === 1) g.fillRect(x, y, 2, 2).fillRect(x + 2, y + 1, 2, 2);
      else g.fillRect(x + 1, y - 1, 2, 4);
    }
    return p.x < view.halfWidth + 50;
  }

  snow(g, p, view, ground) {
    p.y += p.v * view.dt;
    p.x += Math.sin(p.age * 1.7 + p.seed) * 14 * view.dt;
    if (p.y >= ground(p.x)) return false;
    g.fillStyle(0xffffff, 1);
    g.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
    return true;
  }

  stars(g, p, view) {
    p.x += p.v * view.dt;
    p.y += p.v * 0.55 * view.dt;
    for (let i = 0; i < 12; i += 1) {
      g.fillStyle(i < 3 ? 0xffffff : i < 7 ? 0xffe98a : 0xb99be6, 1 - i / 13);
      g.fillRect(Math.round(p.x - i * 3), Math.round(p.y - i * 1.65), i < 2 ? 2 : 1, i < 2 ? 2 : 1);
    }
    return p.age < 1.1;
  }
}

// Arcoiris: medio aro que recorre el circulo cromatico con trama. Los bordes se deshacen en el cielo
export function rainbowCanvas(radius = 132, thick = 26) {
  const tones = gradient(['#e2555a', '#ffa246', '#ffe063', '#7ace62', '#68b2f0', '#a07cd6'], 11).map(pack);
  const canvas = document.createElement('canvas');
  canvas.width = radius * 2;
  canvas.height = radius;
  const ctx = canvas.getContext('2d');
  const image = ctx.createImageData(canvas.width, canvas.height);
  const pixels = new Uint32Array(image.data.buffer);
  for (let y = 0; y < canvas.height; y += 1) for (let x = 0; x < canvas.width; x += 1) {
    const t = (radius - Math.hypot(x + 0.5 - radius, y + 0.5 - radius)) / thick;
    if (t < 0 || t > 1 || Math.min(t, 1 - t) * 7 < bayer4[(y & 3) * 4 + (x & 3)]) continue;
    pixels[y * canvas.width + x] = pick(tones, t * 10, x, y, 1);
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
}
