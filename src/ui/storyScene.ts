// Pictures of the big moments: a victory, a defeat and the end of the war.

import * as Phaser from 'phaser';
import { INK_NUM } from './theme';
import { PICTURES } from '@setting/ui/pictures';
import { peopleOf } from '../war/peoples';
import type { NamesSides, Side } from '../engine/sides';
import type { Moment } from './warPictures';

export type { Moment };

const URLS: Partial<Record<Moment, string>> = PICTURES.moments;
export const SCENE_W = 344;
export const SCENE_H = 192;

const key = (m: Moment) => `scene-${m}`;

export function loadMoments(scene: Phaser.Scene) {
  for (const m of Object.keys(URLS) as Moment[]) if (!scene.textures.exists(key(m))) scene.load.image(key(m), URLS[m]);
}

/** The picture of a side's victory in a battle or a campaign. */
export const victoryOf = (names: NamesSides, side: Side): Moment => (URLS[`${peopleOf(names, side)}-victory`] ? `${peopleOf(names, side)}-victory` : `${side}-victory`);

/** A framed picture with its top left corner at (x, y), enlarged `scale` times. Dark if it did not load. */
export function makeMoment(scene: Phaser.Scene, moment: Moment, x: number, y: number, scale: number): Phaser.GameObjects.Container {
  const w = SCENE_W * scale;
  const h = SCENE_H * scale;
  const c = scene.add.container(0, 0, [scene.add.rectangle(x - 4, y - 4, w + 8, h + 8, INK_NUM).setOrigin(0)]);
  if (scene.textures.exists(key(moment))) {
    scene.textures.get(key(moment)).setFilter(Phaser.Textures.FilterMode.NEAREST);
    c.add(scene.add.image(x, y, key(moment)).setOrigin(0).setScale(scale));
  }
  return c;
}
