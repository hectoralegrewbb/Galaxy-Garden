import { computeGameSize, isDebug } from './config/constants.js';
import { spaceColors } from './art/palette.js';
import { BootScene } from './scenes/bootScene.js';
import { TitleScene } from './scenes/titleScene.js';
import { FarmScene } from './scenes/farmScene.js';
import { HudScene } from './scenes/hudScene.js';

// ?gl o ?canvas fuerzan el renderizador para probar (por defecto AUTO)
function rendererType() {
  const query = window.location.search;
  if (/[?&]gl\b/.test(query)) return Phaser.WEBGL;
  if (/[?&]canvas\b/.test(query)) return Phaser.CANVAS;
  return Phaser.AUTO;
}

function showErrors() {
  const box = document.createElement('pre');
  box.style.cssText = 'position:fixed;left:0;right:0;bottom:0;max-height:40%;overflow:auto;margin:0;padding:6px;background:#2b2135ee;color:#ffe98a;font:11px monospace;z-index:9;white-space:pre-wrap';
  const add = (text) => {
    if (!box.parentNode) document.body.appendChild(box);
    box.textContent += text + '\n';
  };
  window.addEventListener('error', (e) => add('Error: ' + e.message + ' @ ' + (e.filename || '').split('/').pop() + ':' + e.lineno));
  window.addEventListener('unhandledrejection', (e) => add('Promise: ' + (e.reason && e.reason.stack ? e.reason.stack : e.reason)));
}

async function startGame() {
  if (isDebug()) showErrors();
  try {
    await document.fonts.load('8px "Press Start 2P"');
  } catch (error) {
    console.warn('No se pudo cargar la fuente pixel', error);
  }
  const size = computeGameSize();
  const game = new Phaser.Game({
    type: rendererType(),
    parent: 'game',
    width: size.width,
    height: size.height,
    backgroundColor: spaceColors.background,
    pixelArt: true,
    roundPixels: true,
    antialias: false,
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    input: { activePointers: 4 },
    scene: [BootScene, TitleScene, FarmScene, HudScene],
  });
  window.galaxyGarden = game;
  if (isDebug()) {
    game.events.once('ready', () => {
      const tag = document.createElement('div');
      tag.style.cssText = 'position:fixed;left:2px;top:2px;padding:2px 4px;background:#2b2135;color:#ffe98a;font:10px monospace;z-index:9';
      tag.textContent = game.renderer.type === Phaser.WEBGL ? 'webgl' : 'canvas';
      document.body.appendChild(tag);
    });
  }

  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      const next = computeGameSize();
      game.scale.setGameSize(next.width, next.height);
    }, 150);
  });
  document.addEventListener('visibilitychange', () => {
    const ctx = game.registry.get('ctx');
    if (!ctx) return;
    if (document.hidden) ctx.music.stop();
    else if (ctx.state) ctx.music.start();
  });
}

startGame();
