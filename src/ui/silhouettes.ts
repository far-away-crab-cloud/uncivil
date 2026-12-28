// The kinds of units as silhouettes, for the list in the side panel. The war brings the sheet (@setting/ui/unitPictures).

import type * as Phaser from 'phaser';
import type { UnitType } from '../engine/types';
import { SILHOUETTE_SHEET } from '@setting/ui/unitPictures';

const KEY = 'unit-silhouettes';
const { url: URL_, cell: W, height: SILHOUETTE_H, widths: SILHOUETTES } = SILHOUETTE_SHEET;

export function loadSilhouettes(scene: Phaser.Scene) {
  if (!scene.textures.exists(KEY)) scene.load.spritesheet(KEY, URL_, { frameWidth: W, frameHeight: SILHOUETTE_H });
}

export const hasSilhouettes = (scene: Phaser.Scene) => scene.textures.exists(KEY);
/** How wide a kind is when the sheet is `h` high. */
export const silhouetteWidth = (type: UnitType, h: number) => SILHOUETTES[type] * Math.min(1, h / SILHOUETTE_H);

/** One kind of unit, `h` high at most, by its top left corner; or null if the picture failed to load. */
export function makeSilhouette(scene: Phaser.Scene, type: UnitType, h: number, color: number): (Phaser.GameObjects.Image & { shownWidth: number }) | null {
  if (!hasSilhouettes(scene)) return null;
  const img = scene.add.image(0, 0, KEY, Object.keys(SILHOUETTES).indexOf(type)).setOrigin(0).setTint(color).setName(type);
  const scale = Math.min(1, h / SILHOUETTE_H);
  img.setCrop(0, 0, SILHOUETTES[type], SILHOUETTE_H).setScale(scale);
  return Object.assign(img, { shownWidth: silhouetteWidth(type, h) });
}
