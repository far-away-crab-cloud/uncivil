// Closing the gap: what a commander who keeps his ground does with the units beside an enemy who has just broken into their line, whatever the
// strategy of the others. STRATEGIES.md, For part of an army, says how it goes and with which numbers: it is changed there first.

import { inLine, sum } from './commander';
import { can } from './kinds';
import { dugIn, manhattan } from './rules';
import { STRATEGIES } from './strategies';
import type { Design, GameState, Point, Side, Unit } from './types';

/** Closing the gap, in numbers. */
export const GAP = {
  /** How near him the units of the line are on either side of him, and how many of his are in the gap at most. */
  near: 3,
  most: 2,
  /** How many units go for him at the least and at the most, and how many times as strong as those in the gap they have to be. */
  least: 2,
  pack: 4,
  odds: 1.2,
};

/** The enemies who stand level with this side's line on foot or behind it, with units of it on both sides of them. */
export function brokenIn(state: GameState, side: Side): { e: Unit; left: Unit[]; right: Unit[] }[] {
  const ours = state.units.filter((u) => u.side === side && inLine(u));
  const line = ours.filter((u) => !can(u.type, 'rides') && !can(u.type, 'horses'));
  const foes = state.units.filter((e) => e.side !== side && inLine(e));
  if (line.length < 2 || !foes.length) return [];
  const middle = (list: Point[], of: 'x' | 'y') => list.reduce((n, p) => n + p[of], 0) / list.length;
  const [dx, dy] = [middle(line, 'x') - middle(foes, 'x'), middle(line, 'y') - middle(foes, 'y')];
  const [along, deep, back] = Math.abs(dx) >= Math.abs(dy) ? (['y', 'x', Math.sign(dx)] as const) : (['x', 'y', Math.sign(dy)] as const);
  return foes.flatMap((e) => {
    const beside = line.filter((u) => manhattan(u, e) <= GAP.near && (e[deep] - u[deep]) * back >= 0);
    const [left, right] = [beside.filter((u) => u[along] < e[along]), beside.filter((u) => u[along] > e[along])];
    return left.length && right.length ? [{ e, left, right }] : [];
  });
}

/** Sends the units around the gap at the one in it, from both sides in the same turn, before he can settle there. */
export function closeGap(state: GameState, side: Side, design: Design): void {
  // (in a trap he is let in on purpose)
  if (STRATEGIES.find((s) => s.id === design.strategy?.id)?.trap) return;
  const all = brokenIn(state, side);
  const free = (u: Unit): boolean =>
    u.side === side && inLine(u) && !dugIn(state, u) && !['strike', 'back', 'bait'].includes(design.tasks[u.id]?.as ?? '') && !state.objectives.some((o) => o.owner === side && o.x === u.x && o.y === u.y);
  for (const { e, left, right } of all.sort((a, b) => sum([a.e]) - sum([b.e]) || (a.e.id < b.e.id ? -1 : 1))) {
    const those = all.filter((x) => manhattan(x.e, e) <= 1).map((x) => x.e);
    if (those.length > GAP.most) continue;
    // (whoever is sent at him already is one of them)
    const sent = (u: Unit): boolean => design.tasks[u.id]?.as === 'strike' && design.tasks[u.id].place === e.id;
    const near = (list: Unit[]) => list.filter((u) => sent(u) || free(u)).sort((a, b) => Number(sent(b)) - Number(sent(a)) || manhattan(a, e) - manhattan(b, e) || (a.id < b.id ? -1 : 1));
    const [[a], [b]] = [near(left), near(right)];
    if (!a || !b) continue;
    const pack = [a, b, ...near(state.units.filter((u) => u !== a && u !== b && manhattan(u, e) <= GAP.near))].slice(0, GAP.pack);
    if (pack.length < GAP.least || sum(pack) < sum(those) * GAP.odds) continue;
    for (const u of pack) design.tasks[u.id] = { place: e.id, as: 'strike' };
  }
}
