// What a commander on the field does when the enemy comes for him in person: he stays, or draws back, and those beside him go with him. How much
// it takes is his tenacity (manner.ts). STRATEGIES.md, What a commander is like, says how it goes: it is changed there first.

import { inLine, sum } from './commander';
import { TERRAIN } from './data';
import { mannerFor } from './manner';
import { manhattan, terrainAt } from './rules';
import type { Design, GameState, Point, Side, Unit } from './types';

export const DRAWS_BACK = {
  /** How near him an enemy is one who comes for him, and a friend one who stands by him. */
  near: 2,
  /** How many tiles he goes, at the most. */
  far: 3,
  /** How many of those next to him go with him, at the most. */
  with: 2,
};

/** The unit its commander fights with, if he is the general of this side. */
const own = (state: GameState, side: Side): Unit | undefined => {
  const chief = state.scenario.characters.find((c) => c.side === side && c.inPerson && c.id === state.scenario.chief?.[side]);
  return state.units.find((u) => u.id === chief?.units?.[0] && u.side === side && !u.routed);
};

/** Whether the enemies who have come near him are too many for him. */
export function drawsBack(state: GameState, side: Side): Unit | undefined {
  const { tenacity } = mannerFor(state.scenario.chief?.[side]);
  const u = tenacity < Infinity ? own(state, side) : undefined;
  if (!u) return undefined;
  const near = (of: boolean) => sum(state.units.filter((v) => (v.side === side) === of && inLine(v) && manhattan(v, u) <= DRAWS_BACK.near));
  return near(false) > near(true) * tenacity ? u : undefined;
}

/** Sends him, and those who go with him, away from the enemy. */
export function giveWay(state: GameState, side: Side, design: Design): void {
  const u = drawsBack(state, side);
  if (!u) return;
  const foes = state.units.filter((e) => e.side !== side && inLine(e));
  const given = new Set<string>();
  const { width, height } = state.scenario;
  const goes = [u, ...state.units.filter((v) => v !== u && v.side === side && inLine(v) && manhattan(v, u) <= 1).sort((a, b) => (a.id < b.id ? -1 : 1)).slice(0, DRAWS_BACK.with)];
  for (const v of goes) {
    let [best, most]: [Point, number] = [v, -Infinity];
    for (let y = Math.max(0, v.y - DRAWS_BACK.far); y <= Math.min(height - 1, v.y + DRAWS_BACK.far); y++)
      for (let x = Math.max(0, v.x - DRAWS_BACK.far); x <= Math.min(width - 1, v.x + DRAWS_BACK.far); x++) {
        const p = { x, y };
        if (manhattan(p, v) > DRAWS_BACK.far || given.has(`${x},${y}`) || !isFinite(TERRAIN[terrainAt(state, x, y)].cost[v.type]) || state.units.some((w) => w !== v && w.x === x && w.y === y)) continue;
        // away from all of them, the nearest most of all
        const n = Math.min(...foes.map((e) => manhattan(e, p))) * 3 + foes.reduce((all, e) => all + manhattan(e, p), 0) / foes.length - manhattan(p, v) / 100;
        if (n > most) [best, most] = [p, n];
      }
    given.add(`${best.x},${best.y}`);
    design.tasks[v.id] = { place: `${best.x},${best.y}`, as: 'back' };
  }
}
