// The ancient part of RULES.md and the game: every table is the code's. When one fails after the file was edited, the code follows the file;
// after a change in the code, UPDATE_RULES=1 puts the new tables into the file.

import { readFileSync, writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { TERRAIN, UNIT_STATS } from '@core/engine/data';
import { SYRACUSE } from '@setting/scenario/syracuse';
import { TYRE } from '@setting/scenario/tyre';
import { HITS } from '@setting/units';
import { powerOf } from '@core/engine/hits';
import { computeDamage, createGame, STANDARD_RULES } from '@core/engine/rules';
import { GAUGAMELA } from '@setting/scenario/gaugamela';
import { EVERY, every, IN_BATTLE, inBattle, TABLES } from './rulebook';

const FILE = 'RULES.md';
let rules = readFileSync(FILE, 'utf8').replace(/\r\n/g, '\n');

/** Where the first table under a heading begins and ends. */
function span(heading: string): [number, number] {
  const head = rules.search(new RegExp(`^#+ (\\d+\\. )?${heading}$`, 'm'));
  expect(head, `the heading "${heading}"`).toBeGreaterThan(-1);
  const from = rules.indexOf('\n|', head) + 1;
  const end = /\n(?!\|)/.exec(rules.slice(from))!.index;
  return [from, from + end];
}

/** With nobody better or worse than the rest of their kind, so that the numbers of a kind are what is compared. */
const PLAIN = { ...GAUGAMELA, quality: Object.fromEntries(GAUGAMELA.units.map((u) => [u.id, 0])) };

describe('The ancient part of RULES.md and the game', () => {
  if (process.env.UPDATE_RULES) {
    for (const [heading, table] of Object.entries(TABLES)) rules = rules.slice(0, span(heading)[0]) + table() + rules.slice(span(heading)[1]);
    writeFileSync(FILE, rules);
  }
  it.each(Object.keys(TABLES))('agree on the table: %s', (heading) => {
    expect(rules.slice(...span(heading)).split('\n')).toEqual(TABLES[heading]().split('\n'));
  });
  it.each(IN_BATTLE.map((e) => [`${e.a} on ${e.d}: ${e.why}`, e] as const))('agree on the example of %s', (_, e) => {
    const s = createGame({ ...PLAIN, characters: [], advanced: [...STANDARD_RULES] }, 1);
    s.terrain = s.terrain.map((row) => row.map(() => (e.stars ? ('woods' as const) : ('plain' as const))));
    if (e.stars) expect(TERRAIN.woods.defense).toBe(e.stars);
    const [a, d] = [s.units.find((u) => u.side === 'macedon')!, s.units.find((u) => u.side === 'persia')!];
    const from = 10 + (e.far ? 2 : 1);
    Object.assign(a, { type: e.a, x: from, y: 6, hp: e.hp, facing: 'w', began: { x: from + (e.more ? 3 : 0), y: 6 } });
    Object.assign(d, { type: e.d, x: 10, y: 6, hp: 100, facing: 'e' });
    s.units = [a, d];
    s.active = 'macedon';
    // average luck is between the 4 and the 5 of 0 to 9
    const [least, most] = [4, 5].map((luck) => computeDamage(s, a, a.hp, d, d.hp, luck));
    expect(least).toBeLessThanOrEqual(Math.round(inBattle(e)));
    expect(most).toBeGreaterThanOrEqual(Math.round(inBattle(e)));
    expect(most - least).toBeLessThanOrEqual(1);
  });
  it.each(['melee', 'ranged'] as const)('agree on every number of the %s attack', (way) => {
    const e = EVERY[way];
    const far = way === 'ranged';
    const [mine, theirs] = GAUGAMELA.units.filter((u) => u.side === 'macedon' && !u.name.includes('Greek'));
    const foe = GAUGAMELA.units.find((u) => u.side === 'persia')!;
    const led = { id: 'led', side: far ? foe.side : mine.side, name: 'Somebody Else', title: '', units: [far ? foe.id : mine.id], bonus: { kind: far ? ('defend' as const) : ('attack' as const), name: '' } };
    const s = createGame({ ...PLAIN, quality: { ...PLAIN.quality, [far ? foe.id : mine.id]: far ? 3 : 1 }, characters: [led as (typeof GAUGAMELA.characters)[number]], advanced: [...STANDARD_RULES, 'flanking'] }, 1);
    s.terrain = s.terrain.map((row) => row.map(() => (far ? ('woods' as const) : ('plain' as const))));
    s.sky = { ...s.sky!, weather: far ? 'rain' : 'clear' };
    s.difficulty = 'easy';
    s.computer = far ? mine.side : foe.side;
    s.active = mine.side;
    const [a, friend, d] = [mine, theirs, foe].map((u) => s.units.find((v) => v.id === u.id)!);
    Object.assign(a, { type: e.a, x: far ? 12 : 11, y: 6, hp: e.hp, facing: 'w', began: { x: far ? 12 : 14, y: 6 } });
    Object.assign(d, { type: e.d, x: 10, y: 6, hp: 100, facing: 'n', faced: true });
    Object.assign(friend, { type: 'legion', x: 10, y: 5, hp: 100, facing: 's' });
    s.units = far ? [a, d] : [a, friend, d];
    // with the luck it shows, and with any other
    const lucks = Array.from({ length: 10 }, (_, luck) => luck);
    expect(lucks).toContain(e.luck);
    expect(lucks.map((luck) => computeDamage(s, a, a.hp, d, d.hp, luck))).toEqual(lucks.map((luck) => Math.round(every(way, luck).damage)));
  });
  it('agree that between the two attacks every factor counts', () => {
    const [near, far] = [every('melee').rows, every('ranged').rows];
    expect(near.filter(([, k], i) => i > 1 && Math.abs(k - 1) < 1e-9 && Math.abs(far[i][1] - 1) < 1e-9)).toEqual([]);
  });
  it('agree that power goes down in steps of 20%, but by tenths in a replay from before 1.24.0', () => {
    const hits = (oldPower?: true) => {
      const s = createGame({ ...PLAIN, characters: [], advanced: [...STANDARD_RULES], oldPower }, 1);
      s.terrain = s.terrain.map((row) => row.map(() => 'plain' as const));
      const [a, d] = [s.units.find((u) => u.side === 'macedon')!, s.units.find((u) => u.side === 'persia')!];
      Object.assign(a, { type: 'legion', x: 11, y: 6, facing: 'w', began: { x: 11, y: 6 } });
      Object.assign(d, { type: 'warband', x: 10, y: 6, hp: 100, facing: 'e' });
      s.units = [a, d];
      s.active = 'macedon';
      return [100, 75, 50, 1].map((hp) => computeDamage(s, { ...a, hp }, hp, d, d.hp, 4));
    };
    expect([100, 81, 80, 61, 60, 41, 40, 21, 20, 1].map((hp) => powerOf({ scenario: {} }, hp))).toEqual([1, 1, 0.8, 0.8, 0.6, 0.6, 0.4, 0.4, 0.2, 0.2]);
    expect(hits()).toEqual([15, 12, 9, 3]);
    expect(hits(true)).toEqual([15, 12, 7, 1]);
  });
  it('agree that a star of cover does as much for a unit that has little health left, but not in a replay from before 1.23.0', () => {
    const hit = (hp: number, oldCover?: true) => {
      const s = createGame({ ...PLAIN, characters: [], advanced: [...STANDARD_RULES], oldCover }, 1);
      s.terrain = s.terrain.map((row) => row.map(() => 'woods' as const));
      const [a, d] = [s.units.find((u) => u.side === 'macedon')!, s.units.find((u) => u.side === 'persia')!];
      Object.assign(a, { type: 'legion', x: 11, y: 6, hp: 100, facing: 'w', began: { x: 11, y: 6 } });
      Object.assign(d, { type: 'warband', x: 10, y: 6, hp, facing: 'e' });
      s.units = [a, d];
      s.active = 'macedon';
      return computeDamage(s, a, a.hp, d, d.hp, 4);
    };
    expect([hit(100), hit(50), hit(10)]).toEqual([12, 12, 12]);
    expect([hit(100, true), hit(50, true), hit(10, true)]).toEqual([12, 13, 14]);
  });
  it('agree on the numbers in the text', () => {
    const { minRange, maxRange } = UNIT_STATS.engine;
    for (const fact of [
      `throws ${minRange} to ${maxRange} tiles`,
      `wall guards on it reach ${UNIT_STATS.garrison.maxRange}`,
      `At Tyre the wall has a strength of ${TYRE.walls!.strength}`,
      `at Syracuse ${SYRACUSE.walls!.strength}, and ${SYRACUSE.walls!.parts![0].strength} at the gate`,
      `takes ${HITS.ramship.exactly!.garrison} off them`,
    ])
      expect(rules, fact).toContain(fact);
  });
});
