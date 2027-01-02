// Base damage, armor and toughness (HITS in units.ts, src/engine/hits.ts).

import { describe, expect, it } from 'vitest';
import { damageSaid, hitOf, openHit, throwsLeft, versusSaid } from '@core/engine/hits';
import { UNIT_STATS } from '@core/engine/data';
import { attack, attackRange, canCounter, CHARGE_RUN, chargeBonus, computeDamage, createGame, getUnit, STANDARD_RULES, targetsFrom } from '@core/engine/rules';
import type { Scenario, UnitType } from '@core/engine/types';
import { GAUGAMELA } from '@setting/scenario/gaugamela';
import { TYRE } from '@setting/scenario/tyre';
import { BASE_DAMAGE, HITS } from '@setting/units';
import { kindRow, unitRow } from '@core/ui/unitRow';
import { UNIT_NOTES } from '@setting/ui/unitNotes';
import { battleBefore } from '@setting/scenario/before';
import { HYDASPES } from '@setting/scenario/hydaspes';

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

  it('triarii stand as much as legionaries, mail stops more, and a replay from before has the old numbers', () => {
    expect(hit('hoplite', 'triarii')).toBeCloseTo(hit('hoplite', 'legion'));
    expect(hit('hoplite', 'cohort')).toBeLessThan(hit('hoplite', 'legion'));
    const then = (t: UnitType) => openHit('hoplite', t, 4.5, { oldGrit: true });
    for (const t of ['triarii', 'cohort', 'levy'] as const) expect(then(t), t).toBeGreaterThan(openHit('hoplite', t, 4.5));
    expect(then('chariot')).toBeLessThan(openHit('hoplite', 'chariot', 4.5));
    expect(then('legion')).toBe(openHit('hoplite', 'legion', 4.5));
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
    expect(versusSaid('lancer')).toEqual(['elephants ×0.5', 'ships: none', 'a charge +30%']);
  });

  it('armor of 3 or more costs a tile of movement, on foot and on a horse, and only the phalanx is slower than that', () => {
    const should = (t: UnitType) => (HITS[t].class === 'horse' ? 7 : 4) - (HITS[t].armor >= 3 ? 1 : 0);
    const walkers = TYPES.filter((t) => ['foot', 'light troops', 'horse'].includes(HITS[t].class));
    expect(walkers.filter((t) => UNIT_STATS[t].move !== should(t))).toEqual(['pike']);
  });

  it('archers, javelineers and wall guards reach 3 tiles, and a replay from before keeps the old reach of the wall', () => {
    for (const t of ['archer', 'javelin', 'garrison'] as const) expect(UNIT_STATS[t].maxRange, t).toBe(3);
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

  /** The unit `type` beside a hoplite unit, having come `ran` tiles. */
  const charging = (type: UnitType, ran: number, other: UnitType = 'hoplite', extra: Partial<Scenario> = {}) => {
    const p = pair(other, 1, extra);
    Object.assign(p.a, { type, began: { x: p.a.x - ran, y: p.a.y } });
    p.s.active = 'macedon';
    return { ...p, more: chargeBonus(p.s, p.a, p.d) };
  };

  it('a charge needs a run, and does what the kind says and no more', () => {
    for (const t of ['lancer', 'hero', 'warband', 'lighthorse'] as const) expect([charging(t, CHARGE_RUN).more, charging(t, CHARGE_RUN - 1).more], t).toEqual([HITS[t].charge, 0]);
    expect(charging('legion', 3).more).toBe(0);
    const [run, stood] = [charging('lancer', 3), charging('lancer', 0)].map(({ s, a, d }) => computeDamage(s, a, 100, d, 100, 4));
    expect(run / stood).toBeCloseTo(1.3, 1);
    expect(attack(charging('lancer', 3).s, ...(({ a, d }) => [a, d] as const)(charging('lancer', 3))).charge).toBe(true);
  });

  it('there is no charge into cover, into pikes, by whoever is attacked, or in a replay from before', () => {
    const woods = charging('lancer', 3);
    woods.s.terrain[woods.d.y][woods.d.x] = 'woods';
    expect(chargeBonus(woods.s, woods.a, woods.d)).toBe(0);
    expect(charging('lancer', 3, 'pike').more).toBe(0);
    const { s, a, d } = charging('lancer', 3, 'pike');
    Object.assign(d, { facing: 'e', faced: true }); // it has turned to somebody else
    expect(chargeBonus(s, a, d)).toBe(0.3);
    s.active = 'persia';
    expect(chargeBonus(s, a, d)).toBe(0);
    expect(charging('lancer', 3, 'hoplite', { oldCharge: true }).more).toBe(0);
  });

  it('a phalanx that will turn to meet an attack is forecast with its pikes in front', () => {
    const at = (facing: 'w' | 'n') => {
      const { s, a, d } = charging('legion', 0, 'pike');
      d.facing = facing;
      return computeDamage(s, a, 100, d, 100, 4);
    };
    expect(at('n')).toBe(at('w'));
  });

  it('Indian chariots shoot and move, have no single charge, and a replay from before has the scythed ones', () => {
    const types = (sc: Scenario) => new Set(sc.units.map((u) => u.type));
    expect([types(HYDASPES).has('bowchariot'), types(HYDASPES).has('chariot')]).toEqual([true, false]);
    expect([types(battleBefore(HYDASPES, 52)).has('bowchariot'), types(battleBefore(HYDASPES, 52)).has('chariot')]).toEqual([false, true]);
    expect(battleBefore(HYDASPES, 71)).toBe(HYDASPES);
    expect(kindRow('bowchariot')).toMatchObject({ both: 'Y', hit: { ranged: '14 (2)' } });
  });

  it('the row of a kind says what the card of a fresh unit says, and its arms fit its numbers', () => {
    for (const t of TYPES) {
      const { arms } = UNIT_NOTES[t];
      expect([!!arms.melee, !!arms.ranged, !!arms.armor], t).toEqual([!!HITS[t].damage, !!HITS[t].far, true]);
      const { s, a } = pair('hoplite', 2);
      a.type = t;
      s.units = [a];
      const { hit, move, range, both, supply } = unitRow(s, a);
      const kind = kindRow(t);
      expect({ hit: kind.hit, move: kind.move, range: kind.range, both: kind.both, supply: kind.supply }, t).toEqual({ hit, move, range, both, supply });
    }
  });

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

  it('javelineers and horse archers reach 3 tiles and legionaries 2, and in a replay from before all three 2', () => {
    const reach = (t: UnitType, extra?: Partial<Scenario>) => {
      const { s, d } = pair(t, 3, extra);
      return attackRange(s, d, d).max;
    };
    expect((['javelin', 'horsearcher', 'legion'] as const).map((t) => reach(t))).toEqual([3, 3, 2]);
    expect((['javelin', 'horsearcher', 'legion'] as const).map((t) => reach(t, { oldReach: true }))).toEqual([2, 2, 2]);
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

  it('the card shows the damage a unit does with the health it has, and more again once it is healed', () => {
    const s = createGame({ ...GAUGAMELA, advanced: [...STANDARD_RULES] }, 331);
    const [horse, archers] = [getUnit(s, 'm_companions')!, getUnit(s, 'm_archers')!];
    expect(unitRow(s, horse).powerNow).toBeUndefined();
    horse.hp = archers.hp = 55;
    expect(unitRow(s, horse)).toMatchObject({ hit: { melee: '13' }, powerNow: { melee: '60% power at 55 health: 13 of 22' } });
    expect(unitRow(s, horse).powerNow!.ranged).toBeUndefined();
    expect(unitRow(s, archers)).toMatchObject({ hit: { melee: '5', ranged: '8 (2–3)' }, powerNow: { ranged: '60% power at 55 health: 8 of 14' } });
    horse.hp = 65;
    expect(unitRow(s, horse).hit!.melee).toBe('18');
  });
});
