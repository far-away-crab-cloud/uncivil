// The running tally of a balance test: how each battle came out, for one battle played one way. It lasts until
// the page is closed, or until the player clicks it to start again.

import type { Side } from '../engine/types';
import { sideIn, type NamesSides } from '../engine/sides';
import { SIDES, FIRST, SECOND, isSide, forBoth } from '../engine/sides';

type BattleResult = { winner: Side; reason?: string };

export type Tally = {
  /** Battles won, by side. */
  won: Record<Side, number>;
  /** The turns the battles ended on, added up, for the average. */
  turns: number;
  /** How the battles ended: the side that won, a colon and how. */
  how: Record<string, number>;
};

const tallies = new Map<string, Tally>();

const empty = (): Tally => ({ won: forBoth(() => 0), turns: 0, how: {} });

export const getTally = (key: string): Tally => tallies.get(key) ?? empty();

export function resetTally(key: string) {
  tallies.delete(key);
}

/** Add one battle's result and return the new tally. */
export function recordTest(key: string, result: BattleResult, turn: number): Tally {
  const t = tallies.get(key) ?? empty();
  t.won[result.winner]++;
  t.turns += turn;
  const how = `${result.winner}:${result.reason ?? "other"}`;
  t.how[how] = (t.how[how] ?? 0) + 1;
  tallies.set(key, t);
  return t;
}

/** One line for the top of the battle screen, with the sides as this battle names them. */
export function tallyLine(t: Tally, battle: NamesSides): string {
  const n = t.won[FIRST] + t.won[SECOND];
  if (!n) return 'Balance test: no results yet';
  const pct = (k: number) => Math.round((100 * k) / n);
  return `Test: ${SIDES.map((s) => `${sideIn(battle, s).name} ${t.won[s]} (${pct(t.won[s])}%)`).join('  ·  ')}  ·  ${n} battle${n === 1 ? '' : 's'}  ·  avg turn ${(t.turns / n).toFixed(1)}`;
}

/** How the battles ended, for the tally's tooltip. */
export function tallyDetail(t: Tally, battle: NamesSides): string {
  const lines = Object.entries(t.how)
    .sort((a, b) => b[1] - a[1])
    .map(([k, v]) => {
      const [side, reason] = k.split(':');
      return `${isSide(side) ? sideIn(battle, side).name : side} by ${reason === 'objective' ? 'objective' : reason === 'rout' ? 'rout' : reason === 'turnLimit' ? 'turn limit' : reason}: ${v}`;
    });
  return [...lines, 'Click to start the count again.'].join('\n');
}
