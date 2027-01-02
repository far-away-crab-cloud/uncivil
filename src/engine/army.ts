// Where everybody goes and whom they attack, settled for the whole army at once: the commander looks at all that each of his units could
// do from every tile it can reach (ai.ts works out what that is worth, with the unit's task in mind), and gives out the tiles so that the
// army gains the most, and not each unit for itself. Two never get the same tile, and no more go for an enemy than it takes to destroy him.
//
// It is made afresh before every move, as nobody knows how the last one will end, and only the next to move is told his part of it.

import type { UnitAction } from './actions';
import type { GameState, Unit } from './types';
import { fights, forecast, key } from './rules';

export interface Candidate {
  action: UnitAction;
  score: number;
  /** How much of the score counts on others to finish what this begins (`together` in targets.ts). Where a group is played through (groups.ts), nobody has to hope. */
  hope?: number;
}
/** What a unit could do: the best on each tile for each enemy it can attack from there, and the best there without an attack. */
export type Choices = Map<string, Candidate>;
export const choiceKey = ({ to, then, targetId }: UnitAction): string => `${key(to.x, to.y)} ${then === 'attack' ? targetId : ''}`;

/** The attacks may not all do what they do on average: this much of it is counted on. */
const TRUST = 0.85;
/** How often it is looked at again when too many go for the same enemy. */
const ROUNDS = 3;
const NEVER = -1e6;
function filled<T>(length: number, value: T): T[] {
  const out: T[] = [];
  for (let i = 0; i < length; i++) out.push(value);
  return out;
}

/**
 * Who gets which column, so that the sum is the highest there is (the Hungarian method). `worth[i][j]` is what row i gets from column j.
 * There are at least as many columns as rows.
 */
export function pairUp(worth: number[][]): number[] {
  const n = worth.length;
  const m = worth[0]?.length ?? 0;
  const [u, v] = [filled<number>(n + 1, 0), filled<number>(m + 1, 0)];
  const [of, way] = [filled<number>(m + 1, 0), filled<number>(m + 1, 0)];
  for (let i = 1; i <= n; i++) {
    of[0] = i;
    let j0 = 0;
    const least = filled<number>(m + 1, Infinity);
    const used = filled<boolean>(m + 1, false);
    do {
      used[j0] = true;
      const i0 = of[j0];
      let [delta, j1] = [Infinity, 0];
      for (let j = 1; j <= m; j++) {
        if (used[j]) continue;
        const cost = -worth[i0 - 1][j - 1] - u[i0] - v[j];
        if (cost < least[j]) [least[j], way[j]] = [cost, j0];
        if (least[j] < delta) [delta, j1] = [least[j], j];
      }
      for (let j = 0; j <= m; j++) {
        if (used[j]) {
          u[of[j]] += delta;
          v[j] -= delta;
        } else least[j] -= delta;
      }
      j0 = j1;
    } while (of[j0]);
    do {
      const j1 = way[j0];
      of[j0] = of[j1];
      j0 = j1;
    } while (j0);
  }
  const out = filled<number>(n, -1);
  for (let j = 1; j <= m; j++) if (of[j]) out[of[j] - 1] = j - 1;
  return out;
}

/** What each of these does, by unit id. `last` is kept free by the others, if they are enough without him. */
export function giveOut(state: GameState, army: { u: Unit; choices: Choices }[], last?: Unit): Map<string, Candidate> {
  const out = new Map<string, Candidate>();
  if (!army.length) return out;
  /** Whom a unit is no longer to go for, as the others are enough for him. */
  const spared = new Map<Unit, Set<string>>();
  for (let round = 0; round < ROUNDS; round++) {
    const tiles = new Map<string, number>();
    const best = army.map(({ u, choices }) => {
      const at = new Map<string, Candidate>();
      for (const c of choices.values()) {
        if (c.action.then === 'attack' && spared.get(u)?.has(c.action.targetId!)) continue;
        const tile = key(c.action.to.x, c.action.to.y);
        if (!tiles.has(tile)) tiles.set(tile, tiles.size);
        if (c.score > (at.get(tile)?.score ?? -Infinity)) at.set(tile, c);
      }
      return at;
    });
    // (somebody who has nowhere to go that is free gets none: he is asked again when the others have moved)
    const width = Math.max(tiles.size, army.length);
    const worth = best.map((at) => {
      const row = filled<number>(width, NEVER);
      for (const [tile, c] of at) row[tiles.get(tile)!] = c.score;
      return row;
    });
    const names = [...tiles.keys()];
    out.clear();
    pairUp(worth).forEach((j, i) => {
      const c = names[j] === undefined ? undefined : best[i].get(names[j]);
      if (c) out.set(army[i].u.id, c);
    });
    if (!spareSome(state, army, out, spared, last)) break;
  }
  return out;
}

/** Where more go for an enemy than it takes, those who do him the least harm are sent for somebody else. Says whether there were any. */
function spareSome(state: GameState, army: { u: Unit }[], given: Map<string, Candidate>, spared: Map<Unit, Set<string>>, last?: Unit): boolean {
  const on = new Map<string, { u: Unit; damage: number }[]>();
  for (const { u } of army) {
    const a = given.get(u.id)?.action;
    const t = a?.then === 'attack' ? state.units.find((e) => e.id === a.targetId) : undefined;
    if (!a || !t || !fights(t)) continue;
    const f = forecast(state, u, t, a.to);
    on.set(t.id, [...(on.get(t.id) ?? []), { u, damage: ((f.minDamage + f.maxDamage) / 2) * (f.onTarget ?? 1) }]);
  }
  let any = false;
  for (const [id, those] of on) {
    const hp = state.units.find((e) => e.id === id)!.hp;
    let sum = 0;
    for (const { u, damage } of those.sort((a, b) => Number(a.u === last) - Number(b.u === last) || b.damage - a.damage || (a.u.id < b.u.id ? -1 : 1))) {
      if (sum * TRUST >= hp) {
        spared.set(u, (spared.get(u) ?? new Set()).add(id));
        any = true;
      }
      sum += damage;
    }
  }
  return any;
}
