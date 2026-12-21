// Arranque: arma las texturas, el sonido y el contexto compartido; despues va al titulo.
import { buildTextures } from '../art/textureFactory.js';
import { Sfx } from '../systems/sfx.js';
import { Music } from '../systems/music.js';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('boot');
  }

  create() {
    buildTextures(this);
    const sfx = new Sfx();
    this.registry.set('ctx', {
      state: null,
      sfx,
      music: new Music(sfx),
      bus: new Phaser.Events.EventEmitter(),
      controls: { left: false, right: false },
      menuOpen: false,
      frame: null,
      offlineSeconds: 0,
    });
    const loader = document.getElementById('loader');
    if (loader) loader.remove();
    this.scene.start('title');
  }
}
