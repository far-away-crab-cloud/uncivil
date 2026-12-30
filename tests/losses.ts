// Puts a strategy (src/engine/strategies.ts) through losses it has not seen: it has begun, and then an army is gone, or those picked for it have fallen.
import type { Look, STRATEGIES } from '../src/engine/strategies';

type Strategy = (typeof STRATEGIES)[number];

/** As it stood when a strategy was asked: the battle goes on, and this does not. */
export function still(look: Look): Look {
  const state = structuredClone(look.state);
  const same = (list: { id: string }[]) => list.map((x) => state.units.find((v) => v.id === x.id)!);
  return { ...look, state, force: same(look.force), foes: same(look.foes), all: same(look.all) };
}

/** Everything that goes wrong then, in words. Nothing, if it copes. */
export function afterLosses(s: Strategy, look: Look): string[] {
  const wrong: string[] = [];
  const [ours, his] = [look.force.map((u) => u.id), look.foes.map((u) => u.id)];
  const cases: [string, string[], string[], string[]][] = [
    ['nobody left to fight', ours, [], ours],
    ['nobody left to send', [], his, ours],
    ['one of each', ours.slice(0, 1), his.slice(0, 1), ours],
    ['those picked have fallen', ours.slice(2), his, ours.slice(0, 2)],
    ['nobody has fallen', ours, his, look.who ?? ours.slice(0, 2)],
  ];
  for (const [what, force, foes, who] of cases) {
    const units = look.state.units.filter((u) => (u.side === look.side ? !ours.includes(u.id) || force.includes(u.id) : foes.includes(u.id)));
    const of = (ids: string[]) => units.filter((u) => ids.includes(u.id));
    const now: Look = { ...look, state: { ...look.state, units }, force: of(force), all: of(force), foes: of(foes), has: s.id, who };
    try {
      const fit = s.fits(now);
      if (!(fit >= 0 && fit <= 1)) wrong.push(`${s.id} fits ${fit}: ${what}`);
      if (!fit) continue;
      s.counts(now);
      for (const go of [s.begins(now), true]) for (const [u, t] of s.tasks(now, go)) if (!u || /NaN|undefined|Infinity/.test(t.place)) wrong.push(`${s.id} task ${t.place}: ${what}`);
    } catch (e) {
      wrong.push(`${s.id} ${(e as Error).message}: ${what}`);
    }
  }
  return wrong;
}
