// What the player is shown before giving an order: where a unit goes to strike an enemy that was clicked, so that choosing the enemy is
// enough and the tile follows, and which ground the enemy can strike.

import { powderLeft, usesPowder } from './blaze';
import { trapped } from './data';
import { crabAlive } from './crab';
import { attackRange, canFireAt, canFireFrom, coverAt, key, manhattan, reachableTiles, targetsFrom, terrainAt, reachTo } from './rules';
import type { GameState, Point, Side, Unit } from './types';

/**
 * The best tile from which `unit` can strike each enemy this turn, by the enemy's id. It stays where it is if it can strike from there.
 * Otherwise the best cover comes first, then the greater distance, for one that shoots far, then the shorter march. `least`: from no nearer than this.
 */
export function strikes(state: GameState, unit: Unit, least = 1): Map<string, Point> {
  const best = new Map<string, { at: Point; worth: number }>();
  for (const { x, y, cost } of reachableTiles(state, unit).values()) {
    const stays = x === unit.x && y === unit.y;
    const at = { x, y };
    const ground = terrainAt(state, x, y);
    const cover = coverAt(state, x, y) - (trapped(ground) ? 4 : 0);
    for (const t of targetsFrom(state, { ...unit, x, y, moved: unit.moved || !stays }, at)) {
      if (manhattan(at, t) < least) continue;
      const worth = (stays ? 1e6 : 0) + cover * 1e4 + manhattan(at, t) * 100 - cost;
      const known = best.get(t.id);
      if (!known || worth > known.worth) best.set(t.id, { at, worth });
    }
  }
  return new Map([...best].map(([id, b]) => [id, b.at]));
}

/**
 * How many units of `side` could strike each tile on their next turn, by `key`, as things stand: whoever moves in between can change it.
 * A unit that is stunned by the mine does nothing, and guns fire from where they are. With `only`, that one unit of the side alone.
 */
export function threats(state: GameState, side: Side, only?: Unit): Map<string, number> {
  const count = new Map<string, number>();
  if (crabAlive(state)) return count;
  const { width, height } = state.scenario;
  for (const u of state.units) {
    if (u.side !== side || (only && u.id !== only.id) || u.stunned || u.routed || (usesPowder(state, u) && !powderLeft(state))) continue;
    const fresh = { ...u, moved: false };
    const struck = new Set<string>();
    for (const { x, y } of reachableTiles(state, fresh).values()) {
      const at = { x, y };
      if (!canFireFrom(fresh, at)) continue;
      const unit = { ...fresh, x, y, moved: x !== u.x || y !== u.y };
      const { min, max } = attackRange(state, unit, at);
      for (let ty = Math.max(0, y - max); ty <= Math.min(height - 1, y + max); ty++) {
        for (let tx = Math.max(0, x - max); tx <= Math.min(width - 1, x + max); tx++) {
          const d = reachTo(state, unit, at, { x: tx, y: ty });
          if (d >= Math.max(1, min) && d <= max && !struck.has(key(tx, ty)) && canFireAt(state, unit, at, { x: tx, y: ty })) struck.add(key(tx, ty));
        }
      }
    }
    for (const k of struck) count.set(k, (count.get(k) ?? 0) + 1);
  }
  return count;
}

/**
 * The tiles that `side` would have within range on its next turn and still cannot strike, from anywhere it can go: cover is in the
 * way of every shot. They are outside what `threats` counts, and without this they look the same as ground that is too far away.
 * With `only`, for that one unit of the side alone.
 */
export function sheltered(state: GameState, side: Side, only?: Unit): Set<string> {
  const safe = new Set<string>();
  if (crabAlive(state)) return safe;
  const struck = threats(state, side, only);
  const { width, height } = state.scenario;
  for (const u of state.units) {
    if (u.side !== side || (only && u.id !== only.id) || u.stunned || u.routed || (usesPowder(state, u) && !powderLeft(state))) continue;
    const fresh = { ...u, moved: false };
    for (const { x, y } of reachableTiles(state, fresh).values()) {
      const at = { x, y };
      if (!canFireFrom(fresh, at)) continue;
      const unit = { ...fresh, x, y, moved: x !== u.x || y !== u.y };
      const { min, max } = attackRange(state, unit, at);
      for (let ty = Math.max(0, y - max); ty <= Math.min(height - 1, y + max); ty++) {
        for (let tx = Math.max(0, x - max); tx <= Math.min(width - 1, x + max); tx++) {
          const d = reachTo(state, unit, at, { x: tx, y: ty });
          const k = key(tx, ty);
          if (d >= Math.max(1, min) && d <= max && !struck.has(k) && !safe.has(k) && !canFireAt(state, unit, at, { x: tx, y: ty })) safe.add(k);
        }
      }
    }
  }
  return safe;
}
