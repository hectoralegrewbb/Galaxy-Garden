// La musica acompaña al planeta: seco suena casi vacio y suma voces a medida que revive.
import { MusicDirector } from '../audio/musicDirector.js';
import { songs } from '../audio/songs.js';
import { planetWeather } from '../config/weather.js';
import { WeatherSound } from './weatherSound.js';

const musicVolume = 0.8;
const lifeLevels = [0.25, 0.5, 0.8]; // vida del planeta que abre cada capa

function songForPlanet(planetId) {
  if (planetId === 'brote') return 'brote';
  const { rain } = planetWeather[planetId].odds;
  if (rain > 0.55) return 'bruma';
  return rain < 0.45 ? 'duna' : 'brote';
}

export class Music {
  constructor(sfx) {
    this.sfx = sfx;
    this.director = null;
    this.song = 'titulo';
    this.level = 0;
    sfx.chordSource = () => this.director && this.director.currentChord();
  }

  // Se llama con cada toque: abre el audio la primera vez y despues no hace nada.
  start() {
    if (!this.sfx.enabled || !this.sfx.unlock()) return;
    if (!this.director) {
      this.sfx.kit.music.gain.value = musicVolume;
      this.director = new MusicDirector(this.sfx.kit, songs);
      this.weather = new WeatherSound(this.sfx.kit);
    }
    if (this.sfx.musicEnabled) this.director.play(this.song, { level: this.level, fade: 1.2, resume: true });
    else this.director.stop(0.4);
  }

  stop() {
    if (!this.director) return;
    this.director.stop(0.6);
    this.weather.follow(null, 0);
  }

  playTitle() {
    this.song = 'titulo';
    this.level = 0;
    if (!this.director) return;
    this.weather.follow(null, 0);
    this.director.setTag('lluvia', false);
    this.director.setOpenness(1);
    this.start();
  }

  // Cada cuadro de la granja: vista, planeta, vida (0..1) y clima. Solo actua cuando algo cambia.
  follow({ mode, planetId, life, weather }) {
    const inSpace = mode === 'galaxy';
    this.song = inSpace ? 'galaxia' : songForPlanet(planetId);
    this.level = lifeLevels.filter((limit) => life >= limit).length;
    if (!this.director) return;
    const { kind, intensity } = weather;
    if (this.sfx.musicEnabled) {
      if (this.director.current !== this.song) this.start();
      this.director.setLevel(this.level, 2);
      this.director.setTag('lluvia', !inSpace && kind === 'rain' && intensity > 0.3, 1.5);
      this.director.setOpenness(!inSpace && kind === 'dust' ? 1 - 0.45 * intensity : 1, 1);
    }
    this.weather.follow(this.sfx.enabled ? kind : null, inSpace ? 0 : intensity * (mode === 'surface' ? 1 : 0.45));
  }
}
