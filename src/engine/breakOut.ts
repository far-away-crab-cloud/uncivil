// Breaking out: what a commander does with units of his that are surrounded, whatever the strategy of the others. STRATEGIES.md, For part of an army,
// says how it goes and with which numbers: it is changed there first.

import { inLine, sum } from './commander';
import { TERRAIN } from './data';
import { hasFallen, manhattan, terrainAt } from './rules';
import type { Design, GameState, Point, Side, Unit } from './types';

/** Breaking out, in numbers. */
export const BREAKOUT = {
  /** How many units have to be shut in together. */
  group: 3,
  /** How far from every enemy they would be out. */
  clear: 3,
  /** How near him those are who hold the same spot of the ring with an enemy. */
  spot: 2,
  /** How near a place they stay for it. */
  place: 3,
};

/** The biggest group of this side's units that has no way out: every way ends at an enemy, or at ground they cannot cross. And the enemies around it. */
export function shutIn(state: GameState, side: Side): { those: Unit[]; ring: Unit[] } | undefined {
  const { width, height } = state.scenario;
  const foes = state.units.filter((e) => e.side !== side && inLine(e));
  const at = (x: number, y: number) => y * width + x;
  const his = new Map(foes.map((e) => [at(e.x, e.y), e]));
  const seen = new Set<number>();
  let best: { those: Unit[]; ring: Unit[] } | undefined;
  for (const first of state.units.filter((u) => u.side === side && inLine(u))) {
    if (seen.has(at(first.x, first.y))) continue;
    // everywhere it could get to, if it had the time
    const todo: Point[] = [first];
    const here = new Set([at(first.x, first.y)]);
    const ring = new Set<Unit>();
    let out = false;
    for (const p of todo) {
      if (!out && !foes.some((e) => manhattan(e, p) < BREAKOUT.clear)) out = true;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const [x, y] = [p.x + dx, p.y + dy];
        if (x < 0 || y < 0 || x >= width || y >= height || here.has(at(x, y))) continue;
        const e = his.get(at(x, y));
        if (e) ring.add(e);
        if (e || !isFinite(TERRAIN[terrainAt(state, x, y)].cost[first.type])) continue;
        here.add(at(x, y));
        todo.push({ x, y });
      }
    }
    for (const n of here) seen.add(n);
    if (out) continue;
    const those = state.units.filter((u) => u.side === side && inLine(u) && here.has(at(u.x, u.y)));
    if (!best || those.length > best.those.length) best = { those, ring: [...ring] };
  }
  return best;
}

/** Gives those who are surrounded their task, in place of what the plan for the whole army has for them: all of them at the weakest spot of the ring. */
export function breakOut(state: GameState, side: Side, design: Design): void {
  const found = shutIn(state, side);
  if (!found || found.those.length < BREAKOUT.group || !found.ring.length) return;
  const { those, ring } = found;
  // who has a place to keep, or is about to take one, stays for that
  if (state.objectives.some((o) => !hasFallen(state, o) && (o.owner === side ? o.capturedBy !== side && those.some((u) => manhattan(u, o) <= BREAKOUT.place) : o.capturedBy === side && those.some((u) => manhattan(u, o) <= 1)))) return;
  // the stronger ones win where they are
  if (sum(those) >= sum(ring)) return;
  const far = (e: Point) => those.reduce((n, u) => n + manhattan(u, e), 0);
  const spots = ring.map((e) => ({ e, strong: sum(state.units.filter((f) => f.side !== side && inLine(f) && manhattan(f, e) <= BREAKOUT.spot)) }));
  // (the one they went for already stays the one while he stands)
  const spot = spots.find((s) => s.e.id === state.designs?.[side]?.breaks?.at) ?? spots.sort((a, b) => a.strong - b.strong || far(a.e) - far(b.e) || (a.e.id < b.e.id ? -1 : 1))[0];
  for (const u of those) design.tasks[u.id] = { place: spot.e.id, as: 'strike' };
  design.breaks = { at: spot.e.id, who: those.map((u) => u.id) };
}
