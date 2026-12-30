// Show commander orders, for testing: what the head of the computer's army (engine/commander.ts) has told each unit to do, and for
// whoever has a post of its own from the battle, that. What the whole army is about stands at the top of the map. The rest has a tick box each (ORDER_PARTS in
// orderWords.ts): a word on the unit, a line to the place it is about, and a red arrow to the enemy it attacks this turn.

import type * as Phaser from 'phaser';
import type { GameState, Point, Side } from '../engine/types';
import { centerX, centerY } from './draw';
import { marksOf, shownOf, underUnit } from './orderWords';
import { getOrderPart } from './settings';
import { lettering, MAP_X, MAP_Y, TILE } from './theme';

/** An arrow from a unit to the enemy it attacks, short of both of them. */
export function aim(g: Phaser.GameObjects.Graphics, a: Point, b: Point): void {
  const [ax, ay, bx, by] = [a.x, a.y, b.x, b.y];
  const d = Math.hypot(bx - ax, by - ay) || 1;
  const [ux, uy] = [(bx - ax) / d, (by - ay) / d];
  const [from, tip] = [TILE * 0.2, d - TILE * 0.15];
  const at = (along: number, off: number): [number, number] => [ax + ux * along - uy * off, ay + uy * along + ux * off];
  // (so that a unit under it can still be made out)
  for (const [width, color, alpha] of [[7, 0x101c44, 0.35], [4, 0xff5a3c, 0.6]]) {
    g.lineStyle(width, color, alpha);
    g.lineBetween(...at(from, 0), ...at(tip, 0));
    for (const side of [-1, 1]) g.lineBetween(...at(tip, 0), ...at(tip - 12, side * 9));
  }
}

/** A ring on the tile where a unit means to move next, and a line to it. */
export function ring(g: Phaser.GameObjects.Graphics, a: Point, b: Point): void {
  const d = Math.hypot(b.x - a.x, b.y - a.y) || 1;
  const r = TILE * 0.26;
  const [x, y] = [b.x - ((b.x - a.x) * r) / d, b.y - ((b.y - a.y) * r) / d];
  for (const [width, color, alpha] of [[6, 0x101c44, 0.6], [3, 0x8fe3ff, 0.95]]) {
    g.lineStyle(width, color, alpha);
    g.lineBetween(a.x, a.y, x, y);
    g.strokeCircle(b.x, b.y, r);
  }
}

/** The line from a unit to the place that its order is about: whole for those who go, dashed for those who wait. */
export function course(g: Phaser.GameObjects.Graphics, a: Point, b: Point, waits: boolean): void {
  const d = Math.hypot(b.x - a.x, b.y - a.y);
  const step = waits ? 14 : d;
  for (const [width, color] of [[4, 0x101c44], [2, 0xfff2c0]])
    for (let k = 0; k < d; k += step) {
      const e = Math.min(d, waits ? k + 8 : d);
      g.lineStyle(width, color, 0.75).lineBetween(a.x + ((b.x - a.x) * k) / d, a.y + ((b.y - a.y) * k) / d, a.x + ((b.x - a.x) * e) / d, a.y + ((b.y - a.y) * e) / d);
    }
}

/** The room that the button for the key takes at the top left of the map. */
export const KEY_ROOM = 72;

/** Draw the orders of this side afresh in `layer`. Returns how far down from the top of the map the line about the whole army comes: other words keep below it. */
export function drawOrders(scene: Phaser.Scene, layer: Phaser.GameObjects.Container, state: GameState, side: Side, foe = false): number {
  layer.removeAll(true);
  const orders = marksOf(state, side, foe);
  if (!orders) return 0;
  const g = scene.add.graphics();
  layer.add(g);
  for (const mark of orders.marks) {
    const { unit: u, to = u } = mark;
    const { line, next, target, word } = shownOf(mark, getOrderPart);
    const [a, b] = [{ x: centerX(u.x), y: centerY(u.y) }, { x: centerX(to.x), y: centerY(to.y) }];
    if (line) course(g, a, b, line === 'waits');
    if (next) ring(g, a, { x: centerX(next.x), y: centerY(next.y) });
    if (target) aim(g, a, { x: centerX(target.x), y: centerY(target.y) });
    if (word) layer.add(scene.add.text(a.x, a.y + TILE / 2 + 3, underUnit(mark), { ...lettering(12, 'bold'), color: '#fff2c0', align: 'center' }).setLineSpacing(-4).setOrigin(0.5, 1).setStroke('#101c44', 4));
  }
  // on a plate, over the words of the units in the top row
  const line = scene.add.text(MAP_X + KEY_ROOM + 12, MAP_Y + 6, orders.line, { ...lettering(16, 'bold'), color: '#fff2c0' }).setWordWrapWidth(state.scenario.width * TILE - KEY_ROOM - 48);
  layer.add([scene.add.rectangle(line.x - 8, MAP_Y + 2, line.width + 16, line.height + 8, 0x101c44, 0.85).setOrigin(0), line]);
  return line.height + 12;
}
