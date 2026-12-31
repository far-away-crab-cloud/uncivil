// What holds for every strategy a commander can pick (src/engine/strategies.ts), on battlefields made at random: STRATEGIES.md.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { nextAIAction } from '../src/engine/ai';
import { performAction } from '../src/engine/actions';
import { TERRAIN, UNIT_STATS } from '../src/engine/data';
import { FOOT, kindsThat } from '../src/engine/kinds';
import { endTurn } from '../src/engine/rules';
import { SIDES } from '../src/engine/sides';
import { type Look, STRATEGIES } from '../src/engine/strategies';
import type { GameState, Side, Task, UnitSpec } from '../src/engine/types';
import { ROSTER_ORDER } from '@setting/units';
import { field, u } from './field';
import { afterLosses, still } from './losses';

const [US, THEM] = SIDES;
const RIDER = kindsThat('rides').find((k) => ROSTER_ORDER.includes(k))!;
const GUN = ROSTER_ORDER.find((k) => UNIT_STATS[k].guns && isFinite(TERRAIN.plain.cost[k]))!;

/** The same numbers for the same seed. */
const dice = (seed: number) => () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 2 ** 32;
};
/** A battlefield with two armies somewhere on it, and a place that one of them holds. */
function anywhere(seed: number, meeting = false): GameState {
  const roll = dice(seed * 7919 + 13);
  const n = (most: number) => Math.floor(roll() * most);
  const [width, height] = [18 + n(8), 11 + n(5)];
  // now and then a river between them, with a ford or two
  const [river, fords] = [roll() < 0.35 ? Math.floor(width / 2) : -1, [2 + n(3), height - 3 - n(2)].slice(0, 1 + n(2))];
  const map = Array.from({ length: height }, (_, y) => Array.from({ length: width }, (_, x) => (x === river ? (fords.includes(y) ? 'F' : 'w') : roll() < 0.75 ? '.' : 'fhW.'[n(4)])).join(''));
  const taken = new Set<string>();
  const put = (side: Side, i: number, left: boolean): UnitSpec => {
    let [x, y] = [0, 0];
    do [x, y] = [left ? n(width / 2) : width - 1 - n(width / 2), n(height)];
    while (taken.has(`${x},${y}`) || x === river);
    taken.add(`${x},${y}`);
    const kind = roll() < 0.6 ? FOOT : roll() < 0.7 ? RIDER : GUN;
    return { ...u(`${side[0]}${i}`, side, x, y, kind), hp: 30 + n(71), order: side === THEM ? { kind: 'defend', x, y, radius: n(3) } : { kind: 'attack' } };
  };
  const units = [...Array.from({ length: 4 + n(9) }, (_, i) => put(US, i, true)), ...Array.from({ length: 3 + n(10) }, (_, i) => put(THEM, i, false))];
  const place = { id: 'hill', name: 'hill', x: width - 3 - n(5), y: 2 + n(height - 4), owner: THEM, capturedBy: US };
  const camp = { id: 'camp', name: 'camp', x: 2, y: 2 + n(height - 4), owner: US, capturedBy: US };
  const s = field(map, units, { objectives: roll() < 0.15 ? [{ ...place, owner: US, capturedBy: THEM }] : roll() < 0.25 ? [place, camp] : [place], turnLimit: 20, firstSide: US });
  // two armies with nothing but each other
  if (meeting) {
    s.objectives = [];
    s.scenario.annihilation = { ordersEnd: 20 };
    for (const v of s.units) v.order = { kind: 'attack' };
  }
  // (and one that has been beaten already)
  if (roll() < 0.25) for (const v of s.units) if (v.side === US) v.hp = Math.ceil(v.hp * 0.45);
  if (roll() < 0.4) endTurn(s);
  return s;
}

/** Every time a strategy was asked something: by whom, and what it said. */
const asked: { id: string; look: Look; fit: number }[] = [];
const gave: { id: string; go: boolean; in: boolean; tasks: Task[] }[] = [];
const real = STRATEGIES.map((s) => ({ ...s }));
const of = (id: string) => real.find((s) => s.id === id)!;
beforeAll(() => {
  for (const s of STRATEGIES) {
    const { fits, tasks } = of(s.id);
    s.fits = (look) => {
      const fit = fits(look);
      asked.push({ id: s.id, look: still(look), fit });
      return fit;
    };
    s.tasks = (look, go) => {
      const list = tasks(look, go);
      gave.push({ id: s.id, go, in: look.in, tasks: list.map(([, t]) => t) });
      return list;
    };
  }
  for (let seed = 0; seed < 120; seed++) {
    const s = anywhere(seed, seed >= 90);
    for (let t = 0; t < 4 && !s.result; t++) {
      for (let a = nextAIAction(s), i = 0; a && i < 60 && !s.result; a = nextAIAction(s), i++) performAction(s, a);
      if (!s.result) endTurn(s);
    }
  }
}, 60_000);
afterAll(() => STRATEGIES.forEach((s) => Object.assign(s, of(s.id))));

/** In their second part everyone simply goes for the place, so these give nobody a task any more. */
const ALL_IN = ['apart', 'center', 'converge', 'draw', 'echelon', 'elephants', 'guard', 'heights', 'hollow', 'oblique', 'recon', 'wings'];
/** These wait at their posts until their moment comes, and may have nothing to say before it. */
const AT_THEIR_POSTS = ['counter', 'delay', 'edge', 'envelop', 'river', 'scatter'];
/** Ways to avoid a fight he is too weak for: the more careful he is, the sooner he takes one. All the others are attacks, for which he wants more. */
const AVOIDS = ['being', 'delay', 'draw', 'narrows'];
const CARE = [0.67, 1, 1.5];

describe('Every strategy', () => {
  it('fits by a number from 0 to 1', () => {
    expect(asked.length).toBeGreaterThan(1000);
    expect([...new Set(asked.filter(({ fit }) => !(fit >= 0 && fit <= 1)).map(({ id, fit }) => `${id} ${fit}`))]).toEqual([]);
  });

  it('gives somebody something to do, before and after its second part begins', () => {
    const wrong = gave.filter((g) => g.in && (g.go ? ALL_IN.includes(g.id) !== !g.tasks.length && g.id !== 'counter' : !g.tasks.length && !AT_THEIR_POSTS.includes(g.id)));
    // (a counterstroke has nobody to go for while no enemy is within its reach)
    expect([...new Set(wrong.map((g) => `${g.id} ${g.go ? 'after' : 'before'}`))]).toEqual([]);
    expect(gave.some((g) => g.go)).toBe(true);
    expect(gave.some((g) => g.id === 'heights' && !g.go)).toBe(true);
  });

  it('can be told to do any of them on any field, whether it fits there or not', () => {
    const broken = new Set<string>();
    // (every strategy that was asked there, as the tournament forces it: scripts/tournament.ts)
    for (const { id, look } of asked) {
      const s = of(id);
      if (!look.force.length) continue;
      try {
        const told: Look = { ...look, told: true, has: undefined, who: undefined, at: undefined };
        s.fits(told);
        if (s.able && !s.able(told)) continue;
        told.at = s.spot?.(told);
        told.who = s.picks?.(told);
        if (s.picks && !told.who?.length) continue;
        if (s.able && !s.able(told)) broken.add(`${id}: can be done, and then not with those it has picked`);
        s.counts(told);
        s.shut?.(told);
        for (const go of [s.begins(told), true]) s.tasks(told, go);
      } catch (e) {
        broken.add(`${id}: ${(e as Error).message}`);
      }
    }
    expect([...broken]).toEqual([]);
  });

  it('never fits where it cannot be done at all', () => {
    const wrong = asked.filter(({ id, look, fit }) => fit > 0 && of(id).able && !of(id).able!(look));
    expect([...new Set(wrong.map((a) => a.id))]).toEqual([]);
  });

  it('never sends two units to stand on the same tile', () => {
    const twice = gave.filter(({ tasks }) => {
      const spots = tasks.filter((t) => t.as === 'back' || t.as === 'bait').map((t) => t.place).filter((p) => p.includes(','));
      return new Set(spots).size < spots.length;
    });
    expect([...new Set(twice.map((g) => g.id))]).toEqual([]);
  });

  it('takes more to convince a more careful general, but for the ways to avoid a fight', () => {
    const wrong = new Set<string>();
    for (const { id, look } of asked) {
      const s = of(id);
      const fits = CARE.map((care) => s.fits({ ...look, care }) > 0);
      // (the center and one wing is not begun against a line that is worn already, and he does not call it worn so soon)
      for (const i of [0, 1]) if (AVOIDS.includes(id) ? fits[i] && !fits[i + 1] : !fits[i] && fits[i + 1] && id !== 'center') wrong.add(`${id} fits`);
      const who = look.who ?? (fits[1] ? s.picks?.(look) : undefined);
      if (!fits[1] || (s.picks && !who?.length)) continue;
      const at = look.at ?? s.spot?.(look);
      const begins = CARE.map((care) => s.begins({ ...look, care, who, at }));
      for (const i of [0, 1]) if (!begins[i] && begins[i + 1]) wrong.add(`${id} begins`);
    }
    expect([...wrong]).toEqual([]);
  });

  it('copes with an army that is gone, and with units that have fallen since they were picked', () => {
    const wrong = new Set<string>();
    const seen = new Map<string, number>();
    for (const { id, look } of asked) {
      seen.set(id, (seen.get(id) ?? 0) + 1);
      if (seen.get(id)! <= 40) for (const w of afterLosses(of(id), look)) wrong.add(w);
    }
    expect([...wrong]).toEqual([]);
  });

  it('is the same however the units are listed', () => {
    const plan = (s: GameState) => {
      nextAIAction(s);
      const d = s.designs![s.active]!;
      return [d.main, d.go, d.strategy, Object.entries(d.tasks).sort(([a], [b]) => (a < b ? -1 : 1))];
    };
    for (let seed = 0; seed < 60; seed++) {
      const [a, b] = [anywhere(seed, seed > 45), anywhere(seed, seed > 45)];
      const roll = dice(seed + 1);
      b.units = b.units.map((v) => ({ v, n: roll() })).sort((x, y) => x.n - y.n).map((x) => x.v);
      expect(plan(b), `battlefield ${seed}`).toEqual(plan(a));
    }
  });
});
