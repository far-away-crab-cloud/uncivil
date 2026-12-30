// Attack move: a march that goes for the enemy on the way. The unit has a place to go to like any that marches (march.ts), but
// each turn it first looks for an enemy near its way, and attacks him or goes after him. With nobody near it marches on.

import { isShooter } from './hits';
import { marchPath, marchStop, routePath } from './march';
import { gotAway } from './morale';
import { strikes } from './approach';
import { attackRange, canFireAt, fights, manhattan, unitAt } from './rules';
import type { UnitAction } from './actions';
import { attackWorth, outlook } from './targets';
import type { GameState, Point, Unit } from './types';

/** How much farther than its longest range a unit on an attack move goes for an enemy, in tiles. */
export const EAGER = 2;

const longest = (state: GameState, u: Unit): number => {
  const { min, max } = attackRange(state, u, u);
  return max >= Math.max(1, min) ? max : 0;
};

/** How near an enemy has to come for this unit to go for him, on an attack move. 0 for one that cannot attack. */
export const engageReach = (state: GameState, u: Unit): number => (fights(u) && longest(state, u) ? longest(state, u) + EAGER : 0);

/**
 * What a unit on an attack move through `stops` does about the enemy this turn: an attack, a move toward him, or null when nobody is
 * near where it stands or the way it would march now. One that cannot get at him this turn, nor any nearer, waits.
 */
export function engage(state: GameState, u: Unit, stops: Point[]): UnitAction | null {
  const reach = engageReach(state, u);
  if (!reach) return null;
  const path = routePath(state, u, stops);
  const passed: Point[] = [u, ...(path ? path.slice(0, marchStop(state, u, path, undefined, false, stops) + 1) : [])];
  const near = state.units.filter((e) => e.side !== u.side && fights(e) && !gotAway(u, e) && passed.some((p) => manhattan(p, e) <= reach));
  if (!near.length) return null;

  // whoever is most worth an attack, of those it can get at now
  const spots = strikes(state, u);
  const o = outlook(state, u, false);
  let best: { t: Unit; at: Point; worth: number } | null = null;
  for (const t of near) {
    const at = spots.get(t.id);
    if (!at) continue;
    const { worth } = attackWorth(o, t, at, false);
    if (!best || worth > best.worth) best = { t, at, worth };
  }
  if (best) return { unitId: u.id, to: { x: best.at.x, y: best.at.y }, then: 'attack', targetId: best.t.id };

  // else toward the nearest, as it would walk; not all the way around a river for one on the other bank, nor after those who run
  const ways = near
    .filter((e) => !e.routed)
    .map((e) => ({ e, way: marchPath(state, u, e) }))
    .filter((w): w is { e: Unit; way: Point[] } => !!w.way && w.way.length <= reach * 2)
    .sort((a, b) => a.way.length - b.way.length);
  if (!ways.length) return null;
  const { e, way } = ways[0];
  let stop = marchStop(state, u, way);
  // those who throw or shoot go no nearer than they have to
  if (isShooter(u.type)) {
    const far = longest(state, u);
    const first = way.findIndex((p, i) => i <= stop && !unitAt(state, p.x, p.y) && manhattan(p, e) <= far && canFireAt(state, { ...u, x: p.x, y: p.y }, p, e));
    if (first >= 0) stop = first;
  }
  const to = way[stop] ?? u;
  return { unitId: u.id, to: { x: to.x, y: to.y }, then: 'wait' };
}
