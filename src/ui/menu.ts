// Pieces shared by the title, campaign and battle selection screens.

import * as Phaser from 'phaser';
import { PHONE_H } from './phoneMenu';
import { lettering, GAME_H, GAME_W } from './theme';
import { PICTURES } from '@setting/ui/pictures';

/** The quiet stripes behind every menu screen, the bright ones and the two generals of the main menu, and the game's name. */
const ART = { backdrop: 'menu-backdrop', stripes: 'menu-stripes', generals: 'menu-generals', logo: 'menu-logo', scene: 'menu-scene' };
const URLS: Partial<Record<keyof typeof ART, string>> = { ...PICTURES.menu, scene: PICTURES.scene?.url };

export function loadBackdrop(scene: Phaser.Scene) {
  for (const [name, key] of Object.entries(ART)) {
    const url = URLS[name as keyof typeof ART];
    if (url && !scene.textures.exists(key)) scene.load.image(key, url);
  }
}

/** Where a picture of the desktop's shape is on the screen, and at what scale. A phone's screen is wider: fill it, and lose a little at the top and bottom. */
function backdropPlace(phone?: { full: number } | null): { left: number; top: number; scale: number } {
  if (!phone) return { left: 0, top: 0, scale: 1 };
  const scale = Math.max(phone.full / GAME_W, PHONE_H / GAME_H);
  return { left: (GAME_W - GAME_W * scale) / 2, top: (PHONE_H - GAME_H * scale) / 2, scale };
}

function art(scene: Phaser.Scene, name: keyof typeof ART): Phaser.GameObjects.Image | null {
  if (!scene.textures.exists(ART[name])) return null;
  scene.textures.get(ART[name]).setFilter(Phaser.Textures.FilterMode.NEAREST);
  return scene.add.image(0, 0, ART[name]).setOrigin(0);
}

/** One that fills the screen. */
const wide = (scene: Phaser.Scene, name: keyof typeof ART, at: { left: number; top: number; scale: number }) =>
  art(scene, name)?.setPosition(at.left, at.top).setDisplaySize(GAME_W * at.scale, GAME_H * at.scale) ?? null;

/** The stripes behind a menu screen, or plain blue if they did not load. */
export function drawBackdrop(scene: Phaser.Scene, phone?: { full: number } | null, name: 'backdrop' | 'stripes' = 'backdrop') {
  const image = wide(scene, name, backdropPlace(phone)) ?? scene.add.rectangle(-400, 0, GAME_W + 800, 960, 0x2a83d6).setOrigin(0);
  image.setDepth(-2);
}

/** The two generals, as tall as that, with their right side at `right` and cut off at `foot`. */
export function drawGenerals(scene: Phaser.Scene, right: number, foot: number, tall: number) {
  const image = art(scene, 'generals');
  image?.setOrigin(1, 1).setPosition(right, foot).setScale(tall / image.height).setDepth(-1.8);
}

/** The size of the game's name at its own scale. */
export const LOGO = { w: 305, h: 159 };

/**
 * The main menu's picture over the whole screen, and the game's name in the middle at the top; or null if the game has none. On a
 * phone's wide screen it is moved up or down so that the name has its place over the faces. `under` is where the buttons may begin.
 */
export function drawScene(scene: Phaser.Scene, phone: { full: number } | null): { logo: { left: number; top: number; scale: number }; under: number } | null {
  const has = PICTURES.scene;
  const image = has && art(scene, 'scene');
  const name = image && art(scene, 'logo');
  if (!image || !name) return null;
  const full = phone?.full ?? GAME_W;
  const high = phone ? PHONE_H : GAME_H;
  const scale = Math.max(full / image.width, high / image.height);
  const tall = image.height * scale;
  const k = phone ? 1.25 : 2; // there is less room over the faces of a wide screen
  const top = Math.min(0, Math.max(high - tall, name.height * k + 10 - has.top * tall));
  image.setPosition((GAME_W - image.width * scale) / 2, top).setScale(scale).setDepth(-2);
  const logo = { left: Math.round((GAME_W - name.width * k) / 2), top: 6, scale: k };
  name.setPosition(logo.left, logo.top).setScale(k);
  return { logo, under: top + has.chins * tall };
}

/** The name of the game, with its top left corner at (x, y). */
export function drawTitle(scene: Phaser.Scene, x: number, y: number, scale: number) {
  if (art(scene, 'logo')?.setPosition(x, y).setScale(scale)) return;
  scene.add.text(x, y, 'MOST\nUNCIVIL', { ...lettering(70 * scale, 'bold'), color: '#ffd21f' }).setStroke('#101c44', 10);
}

/** Heading for a menu screen. */
export function drawHeading(scene: Phaser.Scene, text: string) {
  return scene.add.text(30, 14, text, { ...lettering(40, 'bold'), color: '#fffdf0' }).setStroke('#101c44', 7);
}

