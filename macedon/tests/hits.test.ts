// Base damage, armor and toughness (HITS in units.ts, src/engine/hits.ts).

import { describe, expect, it } from 'vitest';
import { damageSaid, hitOf, openHit, throwsLeft, versusSaid } from '@core/engine/hits';
import { UNIT_STATS } from '@core/engine/data';
import { attack, attackRange, canCounter, computeDamage, createGame, getUnit, STANDARD_RULES, targetsFrom } from '@core/engine/rules';
import type { Scenario, UnitType } from '@core/engine/types';
import { GAUGAMELA } from '@setting/scenario/gaugamela';
import { TYRE } from '@setting/scenario/tyre';
import { BASE_DAMAGE, HITS } from '@setting/units';
import { unitRow } from '@core/ui/unitRow';

const TYPES = Object.keys(HITS) as UnitType[];
const LUCK = 4.5;
const hit = (a: UnitType, d: UnitType) => openHit(a, d, LUCK);
const shot = (a: UnitType, d: UnitType) => openHit(a, d, LUCK, { far: true });

describe('base damage, armor and toughness', () => {
  it('armor comes off first, and then 10% for each point of toughness', () => {
    expect(hit('legion', 'warband')).toBeCloseTo((21 - 0) * 0.7);
    expect(hit('warband', 'legion')).toBeCloseTo((18 - 4) * 0.8);
  });

  it('a unit without armor loses to one as strong that has it, and arrows show it most', () => {
    expect(hit('legion', 'warband')).toBeGreaterThan(hit('warband', 'legion'));
    expect(hit('lancer', 'lighthorse')).toBeGreaterThan(hit('lighthorse', 'lancer'));
    expect(shot('archer', 'warband') / shot('archer', 'legion')).toBeGreaterThan(hit('guard', 'warband') / hit('guard', 'legion'));
  });

  it('every kind has at least 1 toughness, and no armor below 0', () => {
    expect(TYPES.filter((t) => HITS[t].toughness < 1 || HITS[t].toughness > 5 || HITS[t].armor < 0)).toEqual([]);
  });

  it('foot against foot has no multiplier, and every class that is named is there', () => {
    const classes = new Set(TYPES.map((t) => HITS[t].class));
    for (const t of TYPES) {
      expect(Object.keys(HITS[t].versus ?? {}).filter((c) => !classes.has(c)), t).toEqual([]);
      if (HITS[t].class === 'foot') expect(HITS[t].versus?.foot, t).toBeUndefined();
    }
  });

  it('a stone goes through armor and toughness, and a ram takes the men on the wall with it', () => {
    expect(shot('engine', 'legion')).toBe(hitOf('engine')!.far!.damage);
    expect(hit('engine', 'legion'), 'one that goes wide, into the next tile').toBe(shot('engine', 'legion'));
    expect(hit('ramship', 'garrison')).toBe(HITS.ramship.exactly!.garrison);
    expect(versusSaid('lancer')).toEqual(['elephants ×0.5', 'ships: none']);
  });

  it('armor of 3 or more costs a tile of movement, on foot and on a horse, and only the phalanx is slower than that', () => {
    const should = (t: UnitType) => (HITS[t].class === 'horse' ? 7 : 4) - (HITS[t].armor >= 3 ? 1 : 0);
    const walkers = TYPES.filter((t) => ['foot', 'light troops', 'horse'].includes(HITS[t].class));
    expect(walkers.filter((t) => UNIT_STATS[t].move !== should(t))).toEqual(['pike']);
  });

  it('archers and wall guards reach farther than javelins, and a replay from before keeps the old reach of the wall', () => {
    for (const t of ['archer', 'garrison'] as const) expect(UNIT_STATS[t].maxRange, t).toBe(UNIT_STATS.javelin.maxRange + 1);
    const reach = (oldHits?: boolean) => {
      const s = createGame({ ...TYRE, oldHits, advanced: [...STANDARD_RULES] }, 332);
      const u = s.units.find((v) => v.type === 'garrison')!;
      return attackRange(s, u, u).max;
    };
    expect([reach(), reach(true)]).toEqual([3, 2]);
  });

  it('a kind has a ranged damage if it reaches beyond the next tile, and nobody else', () => {
    expect(TYPES.filter((t) => !!HITS[t].far !== UNIT_STATS[t].maxRange > 1)).toEqual([]);
    for (const t of ['archer', 'slinger', 'javelin', 'horsearcher'] as const) expect(shot(t, 'levy'), t).toBeGreaterThan(hit(t, 'levy'));
    expect(versusSaid('javelin')).toEqual(['ranged: elephants ×1.5', 'ranged: chariots ×1.5']);
    expect(damageSaid(HITS.legion)).toBe('melee damage 21, ranged damage 14 (2 times in a battle)');
  });

  /** A legion and one other unit on open ground, alone, that many tiles apart. */
  const pair = (other: UnitType, apart: number, extra: Partial<Scenario> = {}) => {
    const s = createGame({ ...GAUGAMELA, ...extra, advanced: [...STANDARD_RULES] }, 331);
    const [a, d] = [s.units.find((u) => u.side === 'macedon')!, s.units.find((u) => u.side === 'persia')!];
    s.terrain = s.terrain.map((row) => row.map(() => 'plain' as const));
    Object.assign(a, { type: 'legion', x: 10, y: 6, hp: 100, facing: 'e' });
    Object.assign(d, { type: other, x: 10 + apart, y: 6, hp: 100, facing: 'w' });
    s.units = [a, d];
    return { s, a, d };
  };

  it('legionaries throw twice in a battle, the card counts it, and then they have the sword', () => {
    const { s, a, d } = pair('hoplite', 2);
    for (const left of [2, 1]) {
      expect([throwsLeft(s, a), unitRow(s, a).supply, unitRow(s, a).range]).toEqual([left, `${left}/2`, '1–2']);
      d.hp = 100;
      expect(unitRow(s, a).hit!.ranged).toBe('14 (2)');
      expect(targetsFrom(s, a, a)).toContain(d);
      expect(attack(s, a, d).counter, 'nobody with a spear can answer').toBe(0);
    }
    expect([throwsLeft(s, a), unitRow(s, a).supply, unitRow(s, a).range]).toEqual([0, '0/2', '1']);
    expect(targetsFrom(s, a, a)).toEqual([]);
    expect(unitRow(s, a).hit!.ranged).toBe('–');
    Object.assign(d, { x: 11, hp: 100, routed: false });
    expect(targetsFrom(s, a, a), 'the sword').toContain(d);
    attack(s, a, d);
    expect(a.thrown).toBe(2);
  });

  it('the sword costs no throw, and a throw is never an answer', () => {
    const near = pair('hoplite', 1);
    attack(near.s, near.a, near.d);
    expect(near.a.thrown ?? 0).toBe(0);
    const { s, a, d } = pair('javelin', 2);
    expect(canCounter(s, d, d, a)).toBe(false);
    expect(canCounter(s, a, a, d), 'a javelineer answers from 2 tiles').toBe(true);
  });

  it('archers answer hand to hand and not from afar, engines never do, and in a replay from before neither does', () => {
    const answers = (t: UnitType, apart: number, extra?: Partial<Scenario>) => {
      const { s, a, d } = pair(t, apart, extra);
      return canCounter(s, a, a, d);
    };
    expect([answers('archer', 1), answers('archer', 2), answers('engine', 1), answers('archer', 1, { oldHits: true })]).toEqual([true, false, false, false]);
  });

  it('in a replay from before, legionaries have no javelins', () => {
    const { s, a } = pair('hoplite', 2, { oldHits: true });
    expect([throwsLeft(s, a), attackRange(s, a, a).max]).toEqual([null, 1]);
  });

  it('rain weakens what is thrown and shot, and not a sword, also in an answer', () => {
    const hits = (apart: number, weather: 'clear' | 'rain', answers: boolean) => {
      const { s, a, d } = pair('javelin', apart);
      s.sky = { ...s.sky!, weather };
      return answers ? computeDamage(s, d, 100, a, 100, 5) : computeDamage(s, a, 100, d, 100, 5);
    };
    expect(hits(2, 'rain', false)).toBeLessThan(hits(2, 'clear', false));
    for (const answers of [false, true]) expect(hits(1, 'rain', answers)).toBe(hits(1, 'clear', answers));
  });

  it('luck is up to 10% either way', () => {
    expect(openHit('pike', 'pike', 0) / hit('pike', 'pike')).toBeCloseTo(0.9);
    expect(openHit('pike', 'pike', 9) / hit('pike', 'pike')).toBeCloseTo(1.1);
  });

  it('a replay from before goes by the old table, and its cards do not show the new numbers', () => {
    const at = (sc: Scenario) => {
      const s = createGame({ ...sc, advanced: [...STANDARD_RULES] }, 331);
      const [a, d] = [getUnit(s, 'm_companions')!, getUnit(s, 'p_kinsmen')!];
      return { hit: computeDamage(s, a, 100, d, 100, 0), row: unitRow(s, a).hit, a, d };
    };
    const [now, before] = [at(GAUGAMELA), at({ ...GAUGAMELA, oldHits: true })];
    expect(openHit(now.a.type, now.d.type, 0, { old: true })).toBeCloseTo(BASE_DAMAGE[now.a.type][now.d.type] * 0.6);
    expect(now.hit).not.toBe(before.hit);
    expect(now.row).toEqual({ melee: '22', ranged: '–', armor: 3, toughness: 2 });
    expect(before.row).toBeUndefined();
  });
});
