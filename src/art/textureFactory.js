// Crea las texturas fijas y el banco de sprites compartido por todas las escenas.
import { SpriteBank } from './spriteBank.js';
import { logoArt } from './logo.js';

export function buildTextures(scene) {
  const bank = new SpriteBank(scene.textures);
  bank.registerStatic();
  if (!scene.textures.exists('logo')) scene.textures.addCanvas('logo', logoArt().outlined().toCanvas());
  return bank;
}
