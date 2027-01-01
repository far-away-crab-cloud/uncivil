// Show commander orders, for testing: what the head of the computer's army (engine/commander.ts) has told each unit to do, and for
// whoever has a post of its own from the battle, that. What the whole army is about, and what he thinks, is on the page of his orders beside the map (ordersPanel.ts). The rest has a tick box each (ORDER_PARTS in
// orderWords.ts): a word on the unit, a line to the place it is about, a red arrow to the enemy it attacks this turn, and dotted
// arrows from the enemy's units to where the commander thinks they will go (`expects` in engine/hunch.ts).

import type * as Phaser from 'phaser';
import type { GameState, Point, Side } from '../engine/types';
import { centerX, centerY } from './draw';
import { barUnder, marksOf, type Orders, shownOf, underUnit } from './orderWords';
import { getOrderPart } from './settings';
import { GAME_H, lettering, MAP_X, MAP_Y, TILE } from './theme';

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

/** Where a general thinks an enemy goes: dots, and an arrowhead that is open, in a color that no order has. */
export function suspect(g: Phaser.GameObjects.Graphics, a: Point, b: Point): void {
  const d = Math.hypot(b.x - a.x, b.y - a.y) || 1;
  const [ux, uy] = [(b.x - a.x) / d, (b.y - a.y) / d];
  const at = (along: number, off: number): Point => ({ x: a.x + ux * along - uy * off, y: a.y + uy * along + ux * off });
  for (const [more, color] of [[2, 0x101c44], [0, 0xd59bff]]) {
    g.fillStyle(color, 0.95);
    for (let k = TILE * 0.35; k < d - 14; k += 11) g.fillCircle(at(k, 0).x, at(k, 0).y, 2.5 + more);
    g.lineStyle(3 + 2 * more, color, 0.95).strokeTriangle(at(d, 0).x, at(d, 0).y, at(d - 13, 8).x, at(d - 13, 8).y, at(d - 13, -8).x, at(d - 13, -8).y);
  }
}

/** On an enemy that a general thinks stays where it is: one dot in the same color, in the corner of its tile. */
export function stays(g: Phaser.GameObjects.Graphics, a: Point): void {
  for (const [r, color] of [[7.5, 0x101c44], [5, 0xd59bff]]) g.fillStyle(color, 0.95).fillCircle(a.x + TILE * 0.32, a.y + TILE * 0.32, r);
}

/** Around a unit that belongs to the part of the orders under the pointer. */
function frame(g: Phaser.GameObjects.Graphics, a: Point): void {
  const r = TILE / 2 - 3;
  for (const [width, color] of [[8, 0x101c44], [4, 0xffd24a]]) g.lineStyle(width, color, 1).strokeRoundedRect(a.x - r, a.y - r, 2 * r, 2 * r, 8);
}

/**
 * Draw the orders of this side afresh over the map, in `layer`, and return them for the page beside the map (ordersPanel.ts); null if there are none.
 * The units of the part that is pointed at there, `lit`, are framed, with their order, its line and their target, whatever boxes are ticked.
 */
export function drawOrders(scene: Phaser.Scene, layer: Phaser.GameObjects.Container, state: GameState, side: Side, foe = false, lit?: string): Orders | null {
  layer.removeAll(true);
  const orders = marksOf(state, side, foe);
  if (!orders) return null;
  const who = orders.groups.find((g) => g.says === lit)?.who ?? [];
  const g = scene.add.graphics();
  layer.add(g);
  for (const u of state.units) if (who.includes(u.id)) frame(g, { x: centerX(u.x), y: centerY(u.y) });
  // under the orders themselves: they are what is certain
  if (getOrderPart('guess')) for (const { unit, to } of orders.guesses) {
    const from = { x: centerX(unit.x), y: centerY(unit.y) };
    if (to.x === unit.x && to.y === unit.y) stays(g, from);
    else suspect(g, from, { x: centerX(to.x), y: centerY(to.y) });
  }
  for (const mark of orders.marks) {
    const { unit: u, to = u } = mark;
    const { line, next, target, word } = shownOf(mark, (part) => who.includes(u.id) || getOrderPart(part));
    const [a, b] = [{ x: centerX(u.x), y: centerY(u.y) }, { x: centerX(to.x), y: centerY(to.y) }];
    if (line) course(g, a, b, line === 'waits');
    if (next) ring(g, a, { x: centerX(next.x), y: centerY(next.y) });
    if (target) aim(g, a, { x: centerX(target.x), y: centerY(target.y) });
    if (word) layer.add(scene.add.text(a.x, a.y + TILE / 2 + 3, underUnit(mark), { ...lettering(12, 'bold'), color: '#fff2c0', align: 'center' }).setLineSpacing(-4).setOrigin(0.5, 1).setStroke('#101c44', 4));
  }
  return orders;
}

/** What the whole army is about, on a plate over the map, or under it where there is room: for a video, which has nothing beside the map. Returns how far down the map it comes. */
export function drawOrderPlate(scene: Phaser.Scene, plate: Phaser.GameObjects.Container, state: GameState, orders: Orders): number {
  plate.removeAll(true);
  const bar = barUnder(state.scenario.height);
  const wrap = state.scenario.width * TILE - 48;
  const line = scene.add.text(MAP_X + 14, 0, orders.line, { ...lettering(16, 'bold'), color: '#fff2c0' }).setWordWrapWidth(wrap);
  // and what he thinks the other side is doing, in a row of its own
  const thinks = orders.thinks ? scene.add.text(line.x, 0, orders.thinks, { ...lettering(16, 'bold'), color: '#bfe9ff' }).setWordWrapWidth(wrap) : null;
  const [across, down] = [Math.max(line.width, thinks?.width ?? 0), line.height + (thinks?.height ?? 0)];
  // in the bar, or over the foot of the map for as much as does not fit; the last pixels are the thin line of a replay's bar
  line.y = bar === null ? MAP_Y + 6 : Math.min(bar + 7, GAME_H - 10 - down);
  thinks?.setY(line.y + line.height);
  plate.add([scene.add.rectangle(line.x - 8, line.y - 4, across + 16, down + 8, 0x101c44, 0.85).setOrigin(0), line, ...(thinks ? [thinks] : [])]);
  return bar === null ? down + 12 : 0;
}
