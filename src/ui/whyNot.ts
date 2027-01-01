// Why a unit can't attack an enemy that the player pointed out, in a few words.

import { attackRange, canFireFrom, reachableTiles, reachTo } from '../engine/rules';
import { isOut } from '../engine/ammo';
import { gotAway } from '../engine/morale';
import type { GameState, Point, Unit } from '../engine/types';

/** For an enemy that `u` can't strike on this turn. `from`: where it is, or is about to go. Cover in the way has a word of its own (blocked.ts). */
export function whyNot(state: GameState, u: Unit, foe: Point, from: Point = u): string {
  const { min, max } = attackRange(state, u, from);
  if (max < min) return isOut(state, { ...u, x: from.x, y: from.y }) ? 'Out of ammunition' : 'This unit cannot attack';
  const away = reachTo(state, u, from, foe);
  const target = state.units.find((t) => t.x === foe.x && t.y === foe.y);
  if (target && gotAway(u, target)) return 'Routed this turn: only cavalry can catch it'; // near or far: that is the news
  if (away < min) return 'Too close to fire at';
  if (away <= max && !canFireFrom(u, from)) return 'Cannot fire after moving';
  // with the numbers: how far it fires, and how near it can get this turn. Without them a miss by one tile looks like a mistake of the game's
  const moves = from === u && canFireFrom({ ...u, moved: true }, { x: -1, y: -1 }); // no place chosen yet, and it may fire after a move
  const free = moves ? [...reachableTiles(state, u).values()].filter((p) => !state.units.some((v) => v !== u && v.x === p.x && v.y === p.y)) : [];
  const best = Math.min(away, ...free.map((p) => reachTo(state, u, p, foe)));
  return `Out of reach: fires ${max} tile${max === 1 ? '' : 's'}, ${best} away${best < away ? ' at best' : ''}`;
}
