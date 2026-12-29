// The order of the menu of orders, the same for every kind of unit, and the key of each order: whoever learns that Wait is 1 finds
// it there again, whatever else the menu offers.

import { WORK_LABEL } from '../engine/works';

/** What the ground and the enemy allow just now, then what every unit can do, then what only some kinds can. */
const ORDER = ['Any enemy', 'Attack', 'Ranged attack', 'crab', 'Face north', 'Face east', 'Face south', 'Face west', 'Capture', 'Move', 'March', 'Attack move', 'Take ferry', 'Wait', 'Guard', ...Object.values(WORK_LABEL), 'Face', 'Go via here', 'Cancel'];

/** The action that gives each order, by its name in the menu: the player sets its keys in the window for the controls (actions.ts). */
const KEYS: Record<string, string> = {
  Attack: 'orderAttack',
  'Ranged attack': 'orderShoot',
  Capture: 'orderCapture',
  Move: 'orderMove',
  March: 'orderMarch',
  'Attack move': 'orderAttackMove',
  'Take ferry': 'orderFerry',
  Wait: 'orderWait',
  Guard: 'orderGuard',
  Face: 'orderFace',
  'Go via here': 'orderVia',
  Cancel: 'back',
  'Face north': 'faceNorth',
  'Face east': 'faceEast',
  'Face south': 'faceSouth',
  'Face west': 'faceWest',
  [WORK_LABEL.dig]: 'orderDig',
  [WORK_LABEL.pit]: 'orderPit',
  [WORK_LABEL.bridge]: 'orderBridge',
  [WORK_LABEL.burn]: 'orderBurn',
  [WORK_LABEL.spike]: 'orderSpike',
  [WORK_LABEL.clear]: 'orderClear',
  [WORK_LABEL.douse]: 'orderDouse',
  [WORK_LABEL.tend]: 'orderTend',
  [WORK_LABEL.mine]: 'orderMine',
  [WORK_LABEL.land]: 'orderLand',
  [WORK_LABEL.relieve]: 'orderRelieve',
  [WORK_LABEL.give]: 'orderGive',
  [WORK_LABEL.dismount]: 'orderRide',
  [WORK_LABEL.mount]: 'orderRide',
};

/** The action that gives the order with this name in the menu. */
export const orderAction = (label: string): string | undefined => (/crab/i.test(label) ? 'orderCrab' : KEYS[label]);
/** Every action that is an order, but for Cancel, which is the way back everywhere. */
export const ORDER_ACTIONS: readonly string[] = [...new Set([...Object.values(KEYS).filter((id) => id !== 'back'), 'orderCrab'])];
/** Those that say which way to face: they are given only in the menu that asks. */
export const FACE_ACTIONS: readonly string[] = ['faceNorth', 'faceEast', 'faceSouth', 'faceWest'];

const rank = (label: string) => ORDER.indexOf(/crab/i.test(label) ? 'crab' : label);

export const menuOrder = <T extends { label: string }>(items: T[]): T[] => [...items].sort((a, b) => rank(a.label) - rank(b.label));

interface Cell<T> {
  item: T;
  row: number;
  col: 0 | 1;
  wide: boolean;
}

const between = (label: string, a: string, b: string) => rank(label) >= rank(a) && rank(label) <= rank(b);

/**
 * Where a phone has the buttons, two to a row, from the top. The last two rows never change places: Wait and Guard, then Cancel at the left and
 * Go via here at the right. All else is above them, and an odd one out there is the first, right across.
 */
export function menuCells<T extends { label: string }>(items: T[]): Cell<T>[] {
  const all = menuOrder(items);
  const tail = all.filter((d) => between(d.label, 'Go via here', 'Cancel')).reverse();
  const stay = all.filter((d) => between(d.label, 'March', 'Guard'));
  const rest = all.filter((d) => !tail.includes(d) && !stay.includes(d));
  const rows: T[][] = [];
  if (rest.length % 2) rows.push([rest.shift()!]);
  while (rest.length) rows.push(rest.splice(0, 2));
  if (stay.length) rows.push(stay);
  const cells: Cell<T>[] = rows.flatMap((r, row) => r.map((item, i) => ({ item, row, col: i ? 1 : 0, wide: r.length === 1 })));
  return [...cells, ...tail.map((item): Cell<T> => ({ item, row: rows.length, col: item.label === 'Cancel' ? 0 : 1, wide: false }))];
}
