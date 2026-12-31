// Show commander orders, for testing: what the head of the computer's army (engine/commander.ts) has told each unit to do, and for
// whoever has a post of its own from the battle, that. What the whole army is about stands at the top of the map for whoever plays against it, and otherwise in the bar under the map if there is one. The rest has a tick box each (ORDER_PARTS in
// orderWords.ts): a word on the unit, a line to the place it is about, a red arrow to the enemy it attacks this turn, and dotted
// arrows from the enemy's units to where the commander thinks they will go (`expects` in engine/hunch.ts).

import type * as Phaser from 'phaser';
import type { GameState, Point, Side } from '../engine/types';
import { centerX, centerY } from './draw';
import { barUnder, groupSpans, marksOf, type OrderGroup, shownOf, strategyIn, underUnit } from './orderWords';
import { getOrderPart } from './settings';
import { STRATEGY_TIPS } from './strategyTips';
import { GAME_H, INK, lettering, MAP_X, MAP_Y, PAPER, TILE } from './theme';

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

/** The room that the button for the key takes, to the left of the line. */
export const KEY_ROOM = 72;

/** How wide the arrow is that folds the line away, to the right of it at the top of the map. */
export const FOLD_W = 40;

/** A piece of the line that lights up its units or, for the name of a strategy, explains it (`tip`), and which part of the line it belongs to. */
export interface OrderSpot { x: number; y: number; w: number; h: number; says: string; tip?: string }

/** The part of the line under this place, if any. */
export const spotAt = (spots: readonly OrderSpot[], at: Point | null): string | undefined => at ? spots.find((s) => at.x >= s.x && at.x < s.x + s.w && at.y >= s.y && at.y < s.y + s.h)?.says : undefined;

/** Around a unit that the part of the line under the pointer speaks of. */
function frame(g: Phaser.GameObjects.Graphics, a: Point): void {
  const r = TILE / 2 - 3;
  for (const [width, color] of [[8, 0x101c44], [4, 0xffd24a]]) g.lineStyle(width, color, 1).strokeRoundedRect(a.x - r, a.y - r, 2 * r, 2 * r, 8);
}

/** Where these parts of a line are on the screen: a piece for every row that one runs over. */
function piecesOf(line: Phaser.GameObjects.Text, groups: readonly OrderGroup[]): OrderSpot[] {
  const rows = line.getWrappedText();
  const high = line.height / rows.length;
  line.style.syncFont(line.canvas, line.context);
  const wide = (words: string) => line.context.measureText(words).width;
  return groupSpans(rows, groups).map(({ group, row, from, to }) => ({ x: line.x + wide(rows[row].slice(0, from)), y: line.y + row * high, w: wide(rows[row].slice(from, to)), h: high, says: group.says }));
}

/** The name of the strategy in this line, which is explained when it is pointed at. */
function namedIn(line: Phaser.GameObjects.Text): OrderSpot[] {
  const strategy = strategyIn(line.text);
  return strategy ? piecesOf(line, [{ says: strategy.name, who: [] }]).map((s) => ({ ...s, tip: STRATEGY_TIPS[strategy.id] })) : [];
}

/** The note about a strategy: over the bar under the map, or under the plate at the top of it. */
function tipCard(scene: Phaser.Scene, { x, says, tip }: OrderSpot, above: number | null, below: number, right: number): Phaser.GameObjects.GameObject[] {
  const [w, pad] = [400, 12];
  const left = Math.max(MAP_X + 4, Math.min(x - pad, right - w - 4));
  const name = scene.add.text(left + pad, 0, says[0].toUpperCase() + says.slice(1), { ...lettering(17, 'bold'), color: INK }).setWordWrapWidth(w - 2 * pad);
  const text = scene.add.text(left + pad, 0, tip!, { ...lettering(15), color: INK }).setWordWrapWidth(w - 2 * pad);
  const h = name.height + text.height + 2 * pad;
  const top = above === null ? below : above - h;
  name.setY(top + pad - 2);
  text.setY(name.y + name.height + 2);
  const g = scene.add.graphics();
  g.fillStyle(0x000000, 0.35).fillRoundedRect(left + 3, top + 4, w, h, 6);
  g.fillStyle(PAPER, 1).fillRoundedRect(left, top, w, h, 6);
  g.lineStyle(2, 0x101c44, 1).strokeRoundedRect(left, top, w, h, 6);
  return [g, name, text];
}

/**
 * Draw the orders of this side afresh: the line about the whole army on `plate`, the rest over the map in `layer`. Returns how far down from the top of the map
 * the line comes (other words keep below it; 0 when it is in the bar under the map), and where its parts are. The units of the one at `at`, where the pointer is, are framed, with their order, its line and their target, whatever boxes are ticked; at the name of a strategy there is a note about it.
 * `folded` leaves out a line at the top of the map; `right` is where its plate ends.
 */
export function drawOrders(scene: Phaser.Scene, layer: Phaser.GameObjects.Container, plate: Phaser.GameObjects.Container, state: GameState, side: Side, foe = false, at: Point | null = null, folded = false): { to: number; spots: OrderSpot[]; right: number } {
  layer.removeAll(true);
  plate.removeAll(true);
  const orders = marksOf(state, side, foe);
  if (!orders) return { to: 0, spots: [], right: 0 };
  const bar = barUnder(state.scenario.height, foe);
  const wrap = state.scenario.width * TILE - KEY_ROOM - 48 - (bar === null ? FOLD_W : 0);
  // on a plate, over the words of the units in the top row
  const line = scene.add.text(MAP_X + KEY_ROOM + 12, 0, orders.line, { ...lettering(16, 'bold'), color: '#fff2c0' }).setWordWrapWidth(wrap);
  // and what he thinks the other side is doing, in a row of its own
  const thinks = orders.thinks ? scene.add.text(line.x, 0, orders.thinks, { ...lettering(16, 'bold'), color: '#bfe9ff' }).setWordWrapWidth(wrap) : null;
  const [across, down] = [Math.max(line.width, thinks?.width ?? 0), line.height + (thinks?.height ?? 0)];
  // in the bar, or over the foot of the map for as much as does not fit; the last pixels are the thin line of a replay's bar
  line.y = bar === null ? MAP_Y + 6 : Math.min(bar + 7, GAME_H - 10 - down);
  thinks?.setY(line.y + line.height);
  const away = folded && bar === null;
  const spots = away ? [] : [...piecesOf(line, orders.groups).filter((s) => orders.groups.some((g) => g.says === s.says && g.who.length)), ...namedIn(line), ...(thinks ? namedIn(thinks) : [])];
  const lit = spotAt(spots, at);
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
  if (away) {
    for (const o of [line, thinks]) o?.destroy();
    return { to: 0, spots, right: 0 };
  }
  // a line under each part that can be pointed at, a thick one under the one that is
  const under = scene.add.graphics();
  for (const s of spots) under.lineStyle(s.says === lit ? 3 : 1, s.says === lit ? 0xffd24a : 0xfff2c0, s.says === lit ? 1 : 0.6).lineBetween(s.x, s.y + s.h - 1, s.x + s.w, s.y + s.h - 1);
  plate.add([scene.add.rectangle(line.x - 8, line.y - 4, across + 16, down + 8, 0x101c44, 0.85).setOrigin(0), under, line, ...(thinks ? [thinks] : [])]);
  const told = spots.find((s) => s.tip && s.says === lit);
  if (told) plate.add(tipCard(scene, told, bar === null ? null : line.y - 10, line.y + down + 10, MAP_X + state.scenario.width * TILE));
  return { to: bar === null ? down + 12 : 0, spots, right: line.x + across + 8 };
}
