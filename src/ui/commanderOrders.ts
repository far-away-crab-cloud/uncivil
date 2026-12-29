// Show commander orders, for testing: what the head of the computer's army (engine/commander.ts) has told each unit to do. A word
// on the unit, a line to the place it is about, and what the whole army is about at the top of the map. A unit without a word
// has orders of its own from the battle, or goes along with the main attack.

import type * as Phaser from 'phaser';
import { getUnit } from '../engine/rules';
import type { GameState, Side } from '../engine/types';
import { centerX, centerY } from './draw';
import { orderLine, orderWord } from './orderWords';
import { lettering, MAP_X, MAP_Y, TILE } from './theme';

/** Draw the orders of this side afresh in `layer`. */
export function drawOrders(scene: Phaser.Scene, layer: Phaser.GameObjects.Container, state: GameState, side: Side): void {
  layer.removeAll(true);
  const design = state.designs?.[side];
  if (!design) return;
  const g = scene.add.graphics();
  layer.add(g);
  for (const [id, task] of Object.entries(design.tasks)) {
    const u = getUnit(state, id);
    const place = state.objectives.find((o) => o.id === task.place);
    if (!u || !place) continue;
    const word = orderWord(design, task);
    const [a, b] = [{ x: centerX(u.x), y: centerY(u.y) }, { x: centerX(place.x), y: centerY(place.y) }];
    const d = Math.hypot(b.x - a.x, b.y - a.y);
    // a whole line for those who go, a dashed one for those who wait
    const step = word === 'Take' ? d : 14;
    for (const [width, color] of [[4, 0x101c44], [2, 0xfff2c0]])
      for (let k = 0; k < d; k += step) {
        const e = Math.min(d, step === d ? d : k + 8);
        g.lineStyle(width, color, 0.75).lineBetween(a.x + ((b.x - a.x) * k) / d, a.y + ((b.y - a.y) * k) / d, a.x + ((b.x - a.x) * e) / d, a.y + ((b.y - a.y) * e) / d);
      }
    layer.add(scene.add.text(a.x, a.y + TILE / 2 - 5, word, { ...lettering(12, 'bold'), color: '#fff2c0' }).setOrigin(0.5).setStroke('#101c44', 4));
  }
  layer.add(scene.add.text(MAP_X + 36, MAP_Y + 6, orderLine(state, side, design), { ...lettering(16, 'bold'), color: '#fff2c0' }).setStroke('#101c44', 5));
}
