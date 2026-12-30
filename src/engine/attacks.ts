// The commander's plan of attack: before each unit moves, all those of its side still to act are looked at together, and it is settled
// whom they go for. An enemy that two or more of them can destroy between them comes before what each could do alone, if that is
// worth more than what they would do otherwise, and the most is gained first. What nobody is needed for, each unit chooses itself.
//
// It is made afresh for every unit, from the battle as it stands: nobody knows how an attack will end. Where a unit
// goes to make its attack, and whether it does better not to, is still worked out for it alone (ai.ts), with its target in mind.

import { attackRange, coverAt, fights, inBounds, key, manhattan, neighbors, onTarget } from './rules';
import { firesAt, holderAt, taskOf, type Staff } from './commander';
import { attackWorth, decides, MATE, outlook, strikes, type Outlook } from './targets';
import { UNIT_STATS } from './data';
import { isShooter } from './hits';
import { getsDown } from './works';
import type { GameState, Point, Side, Unit } from './types';

/** How many go for one enemy at most. */
const MOST = 4;
/** The others may not all get there, or be unlucky. */
const TRUST = 0.85;
/** What it is worth to be rid of an enemy, as a share of its value, on top of the damage. */
const RID = 0.8;

/** For measuring what it changes: off, or for one side only. */
let ON: boolean | Side = true;
export const setAttacks = (v: boolean | Side) => { ON = v; };

export interface Attacks {
  /** Whom each unit goes for, by unit id: with others (`joint`) or by itself. */
  target: Record<string, string>;
  /** Those who go together, by unit id: 0 for the group that gains the most. */
  joint: Record<string, number>;
}

/** Where this unit would attack that enemy from, as near as can be told without looking for a way there. */
function standsAt(state: GameState, u: Unit, t: Unit): Point {
  const { min, max } = attackRange(state, u, u);
  const d = manhattan(u, t);
  if (d >= min && d <= max) return u;
  const near = isShooter(u.type) && min > 1 ? null : neighbors(state, t.x, t.y).filter((p) => inBounds(state, p.x, p.y)).sort((a, b) => manhattan(u, a) - manhattan(u, b) || coverAt(state, b.x, b.y) - coverAt(state, a.x, a.y))[0];
  return near ?? u;
}

export function planAttacks(state: GameState, side: Side, staff: Staff): Attacks | null {
  if (ON !== true && ON !== side) return null;
  const foes = state.units.filter((e) => e.side !== side);
  const danger: Outlook['danger'] = new Map();
  const could = new Map<Unit, Map<Unit, { worth: number; damage: number }>>();
  for (const u of state.units) {
    if (u.side !== side || u.acted || u.routed || !fights(u)) continue;
    if (taskOf(state, u, staff)?.waits) continue;
    const order = staff.orderOf(u);
    const post = order.kind === 'hold' ? u.home : order.kind === 'defend' ? order : null;
    const range = attackRange(state, u, u).max;
    const hits = strikes(state, u);
    const o = { ...outlook(state, u), danger };
    const list = new Map<Unit, { worth: number; damage: number }>();
    for (const t of foes) {
      if (!hits.has(key(t.x, t.y)) || (post && 'radius' in order && manhattan(t, post) > order.radius + range + 1) || !onTarget(state, u, t)) continue;
      const { worth, damage } = attackWorth(o, t, standsAt(state, u, t));
      if (damage > 0) list.set(t, { worth, damage });
    }
    // guns that are to fire at somebody do so, if they can reach him
    const mark = [...list].filter(([t]) => t.id === firesAt(state, u));
    if (list.size) could.set(u, mark.length ? new Map(mark) : list);
  }
  const target: Attacks['target'] = {};
  const joint: Attacks['joint'] = {};
  const alone = (u: Unit): number => Math.max(0, ...[...could.get(u)!.values()].map((x) => x.worth));
  const left = new Set(could.keys());
  for (let n = 0; left.size > 1; n++) {
    let best: { t: Unit; who: Unit[]; gain: number } | null = null;
    for (const t of foes) {
      // those who give up the least for it first; but with an enemy on a place to take, riders who could get down there are left for last, to have it once he is gone
      const spot = state.objectives.some((o) => o.x === t.x && o.y === t.y && o.owner !== side && o.capturedBy === side);
      const later = (u: Unit) => (spot && getsDown(state, u) ? 1 : 0);
      const able = [...left].filter((u) => could.get(u)!.has(t)).map((u) => ({ u, ...could.get(u)!.get(t)! })).map((x) => ({ ...x, price: alone(x.u) - x.worth })).sort((a, b) => later(a.u) - later(b.u) || a.price - b.price || b.damage - a.damage || (a.u.id < b.u.id ? -1 : 1));
      let sum = 0;
      const who: typeof able = [];
      for (const x of able) {
        if (who.length >= MOST || sum * TRUST >= t.hp) break;
        who.push(x);
        sum += x.damage;
      }
      if (who.length < 2 || sum * TRUST < t.hp) continue;
      const place = state.objectives.find((o) => o.x === t.x && o.y === t.y);
      const prize = UNIT_STATS[t.type].value * RID + (place && decides(state, place) ? MATE : place && place.capturedBy === t.side ? MATE / 3 : holderAt(state, side, t));
      const gain = prize - who.reduce((s, x) => s + x.price, 0);
      if (gain > 0 && (!best || gain > best.gain)) best = { t, who: who.map((x) => x.u), gain };
    }
    if (!best) break;
    for (const u of best.who) {
      target[u.id] = best.t.id;
      joint[u.id] = n;
      left.delete(u);
    }
  }
  for (const u of left) {
    const [t, x] = [...could.get(u)!].sort((a, b) => b[1].worth - a[1].worth)[0];
    if (x.worth > 0) target[u.id] = t.id;
  }
  return { target, joint };
}
