// Orders to several units at once. Each of them carries out the order as if it had been given to it alone. One that cannot do it
// ignores it, keeps its action, and can be given another order.

import { strikes } from './approach';
import { engage } from './attackMove';
import { TERRAIN } from './data';
import { isShooter } from './hits';
import { marchPath, marchStop, routePath, stopsLeft, takesAt } from './march';
import { attackRange, inBounds, key, manhattan, terrainAt, unitAt } from './rules';
import type { UnitAction } from './actions';
import { attackWorth, outlook } from './targets';
import type { GameState, Point, Unit } from './types';

/** Whether a unit can be one of a group: one of the player's own that can still act this turn. */
export const joins = (state: GameState, u: Unit): boolean => !state.result && u.side === state.active && !u.acted && !u.errand;

/** Those of them under a box drawn over the map, from corner to corner in tiles. It takes a unit in when it covers the middle of it. */
export function unitsInBox(state: GameState, a: Point, b: Point): Unit[] {
  const within = (v: number, p: number, q: number) => v + 0.65 >= Math.min(p, q) && v + 0.35 <= Math.max(p, q);
  return state.units.filter((u) => joins(state, u) && within(u.x, a.x, b.x) && within(u.y, a.y, b.y));
}

/**
 * The attack this unit makes when its group is told to: on `target`, or with none on whoever is most worth it. `far`: from a
 * distance only, never hand to hand. Null when it cannot.
 */
export function groupAttack(state: GameState, u: Unit, far: boolean, target?: string): UnitAction | null {
  if (!joins(state, u)) return null;
  const spots = strikes(state, u, far ? 2 : 1);
  let id = target;
  if (id === undefined) {
    const o = outlook(state, u, false);
    let most = -Infinity;
    for (const [foe, at] of spots) {
      const { worth } = attackWorth(o, state.units.find((e) => e.id === foe)!, at);
      if (worth > most) [most, id] = [worth, foe];
    }
  }
  const at = id === undefined ? undefined : spots.get(id);
  return at ? { unitId: u.id, to: { x: at.x, y: at.y }, then: 'attack', targetId: id } : null;
}

/** Everyone the group could attack now, by id, and how many of the group could. */
export function groupTargets(state: GameState, units: Unit[], far: boolean): Map<string, number> {
  const count = new Map<string, number>();
  for (const u of units) if (joins(state, u)) for (const id of strikes(state, u, far ? 2 : 1).keys()) count.set(id, (count.get(id) ?? 0) + 1);
  return count;
}

/** Those who shoot go first, so that the enemy is weaker when the others come up to him. */
export const attackOrder = (state: GameState, units: Unit[]): Unit[] => {
  const late = (u: Unit) => (isShooter(u.type) && attackRange(state, u, u).max > 1 ? 0 : 1);
  return [...units].sort((a, b) => late(a) - late(b));
};

/** How far from its place in the group a unit goes to find ground it can stand on. */
const ASIDE = 4;

/**
 * Where each unit of a group goes when the group is sent to `to`: they keep their places beside each other, with the one in the middle on
 * `to`. Where that ground is taken, or not for its kind of unit, it goes to the nearest that is free. One that has no way there is left out.
 */
export function formation(state: GameState, units: Unit[], to: Point): Map<string, Point> {
  const goals = new Map<string, Point>();
  if (!units.length) return goals;
  const mid = { x: units.reduce((n, u) => n + u.x, 0) / units.length, y: units.reduce((n, u) => n + u.y, 0) / units.length };
  const off = (u: Point) => Math.abs(u.x - mid.x) + Math.abs(u.y - mid.y);
  const from = [...units].sort((a, b) => off(a) - off(b));
  const ids = new Set(units.map((u) => u.id));
  const taken = new Set<string>();
  for (const u of from) {
    const want = { x: to.x + u.x - from[0].x, y: to.y + u.y - from[0].y };
    const free: Point[] = [];
    for (let y = want.y - ASIDE; y <= want.y + ASIDE; y++) {
      for (let x = want.x - ASIDE; x <= want.x + ASIDE; x++) {
        const p = { x, y };
        if (!inBounds(state, x, y) || manhattan(p, want) > ASIDE || taken.has(key(x, y)) || !isFinite(TERRAIN[terrainAt(state, x, y)].cost[u.type])) continue;
        const on = unitAt(state, x, y);
        if (!on || ids.has(on.id)) free.push(p);
      }
    }
    free.sort((a, b) => manhattan(a, want) - manhattan(b, want) || manhattan(a, u) - manhattan(b, u));
    const goal = free.find((p) => (p.x === u.x && p.y === u.y) || marchPath(state, u, p));
    if (!goal) continue;
    goals.set(u.id, goal);
    taken.add(key(goal.x, goal.y));
  }
  return goals;
}

/** Those in front go first, and leave room for those behind them. */
export function marchOrder(units: Unit[], goals: Map<string, Point>): Unit[] {
  const going = units.filter((u) => goals.has(u.id));
  const [dx, dy] = going.reduce(([x, y], u) => [x + goals.get(u.id)!.x - u.x, y + goals.get(u.id)!.y - u.y], [0, 0]);
  return going.sort((a, b) => b.x * dx + b.y * dy - (a.x * dx + a.y * dy));
}

/** What a unit sent to `goal` does now, and where it marches on to afterward. No action: friends are in its way for now. */
export interface Step {
  action: UnitAction | null;
  march: Point[];
}

/** The same as March, or with `hunts` as Attack move, for one unit alone. Null for one that is there already, or has no way there. */
export function groupMarch(state: GameState, u: Unit, goal: Point, hunts: boolean): Step | null {
  if (!joins(state, u)) return null;
  const act = hunts ? engage(state, u, [goal]) : null;
  if (act) return { action: act, march: [goal] };
  if (u.x === goal.x && u.y === goal.y) return null;
  const path = routePath(state, u, [goal]);
  if (!path?.length) return null;
  const stop = marchStop(state, u, path, undefined, false, [goal]);
  const to = path[stop];
  if (!to) return { action: null, march: [goal] };
  // it takes a place that it was sent to, as one that marches alone does
  const takes = to.x === goal.x && to.y === goal.y && takesAt(state, u, to);
  return { action: { unitId: u.id, to: { x: to.x, y: to.y }, then: takes ? 'capture' : 'wait' }, march: takes ? [goal] : stopsLeft(path, stop, [goal]) };
}

/** Move: as far toward `goal` as it gets now, and it stays there: nothing is left of the order on the turns after this one. */
export const groupMove = (state: GameState, u: Unit, goal: Point): UnitAction | null => groupMarch(state, u, goal, false)?.action ?? null;
