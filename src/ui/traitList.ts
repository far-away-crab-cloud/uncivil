// What a commander is like, on their page of the People screen: every trait of theirs with its level from 1 to 5, as five boxes of which so many
// are filled. Pointing at one, or tapping it, says what it does. The levels are those the computer plays by (src/engine/manner.ts).

import * as Phaser from 'phaser';
import { TRAIT_IDS, TRAITS, type Levels } from '../engine/manner';
import { INK, lettering } from './theme';

const ROW = 24;
const BOX = 12;
/** How high the list is, with the space under it. */
export const TRAITS_HIGH = Math.ceil(TRAIT_IDS.length / 2) * ROW + 12;

export function traitList(scene: Phaser.Scene, levels: Levels, x: number, y: number, w: number): Phaser.GameObjects.Container {
  const list = scene.add.container(0, 0).setName('traits');
  const tip = scene.add.container(0, 0).setVisible(false).setName('trait tip');
  const say = (at: number, s: string) => {
    tip.removeAll(true);
    const text = scene.add.text(x + 10, at + 8, s, { ...lettering(16), color: '#fff8e0', lineSpacing: 2 }).setWordWrapWidth(w - 20);
    tip.add([scene.add.rectangle(x, at, w, text.height + 16, 0x101c44).setOrigin(0).setStrokeStyle(2, 0x8a97bd), text]).setVisible(true);
  };
  const col = w / 2;
  TRAIT_IDS.forEach((id, i) => {
    const [cx, cy] = [x + (i % 2) * col, y + Math.floor(i / 2) * ROW];
    const { name, tip: what } = TRAITS[id];
    const boxes = [1, 2, 3, 4, 5].map((n) => scene.add.rectangle(cx + 132 + (n - 1) * (BOX + 4), cy + 5, BOX, BOX, 0x2b3a67, n <= levels[id] ? 1 : 0).setOrigin(0).setStrokeStyle(1.5, 0x2b3a67));
    const zone = scene.add.zone(cx, cy, col - 8, ROW).setOrigin(0).setInteractive();
    zone.on('pointerover', () => say(cy + ROW + 2, `${name}, ${levels[id]} of 5. ${what}`));
    zone.on('pointerout', () => tip.setVisible(false));
    list.add([scene.add.text(cx, cy, name, { ...lettering(16, 'bold'), color: INK }), ...boxes, zone]);
  });
  list.setData('tip', tip);
  return list;
}
