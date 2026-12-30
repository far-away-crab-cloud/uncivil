// Morale: a unit that is hit hard holds as many times in 10 as its Nerve says, and is pinned, driven back or routed if it does not.
import { describe, expect, it } from 'vitest';
import { UNIT_STATS } from '../src/engine/data';
import { CORNERED, fallBackTile, gotAway, hasMorale, holdChance, KNOWN, NERVE_LEAST, NERVE_MOST, nerveOf, moraleForecast, moraleNeeds, ROUT_AT } from '../src/engine/morale';
import { attack, canCapture, canCounter, endTurn, forecast, manhattan, reachableTiles, STANDARD_RULES, targetsFrom, unitAt } from '../src/engine/rules';
import { otherSide, SIDES } from '../src/engine/sides';
import { attackWorth, outlook } from '../src/engine/targets';
import type { GameState, Scenario, UnitSpec, UnitType } from '../src/engine/types';
import { unitRow } from '../src/ui/unitRow';
import { whyNot } from '../src/ui/whyNot';
import { field, the, u } from './field';

const RULE: Partial<Scenario> = { advanced: ['morale'] };
const open = (w: number, h = 3) => Array.from({ length: h }, () => '.'.repeat(w));
const named = (spec: UnitSpec, name: string): UnitSpec => ({ ...spec, name });

/** The same attack with each of many lucks: what each made of the defender. */
function outcomes(make: () => GameState, a = 'a', d = 'd') {
  return Array.from({ length: 300 }, (_, seed) => {
    const s = make();
    s.rngState = seed * 7919 + 1;
    const before = { ...the(s, d) };
    const result = attack(s, the(s, a), the(s, d));
    return { s, before, result, after: s.units.find((v) => v.id === d) };
  });
}

describe('Nerve', () => {
  it('is a number for each kind of unit, those who follow the army too, and none for civilians', () => {
    const s = field(open(3), [], RULE);
    const of = (type: UnitType) => nerveOf(s, { side: 'union', name: 'x', type });
    expect((['infantry', 'cavalry', 'dismounted', 'engineer'] as const).map(of)).toEqual([6, 6, 6, 6]);
    expect((['artillery', 'horse', 'mortar', 'sharpshooter'] as const).map(of)).toEqual([7, 7, 7, 7]);
    expect((['civilian', 'wagon', 'signal', 'ambulance', 'ordnance'] as const).map(of)).toEqual([0, 5, 5, 5, 5]);
    expect((['ironclad', 'gunboat'] as const).map(of)).toEqual([8, 7]); // for firing back only
  });

  it('is their own for brigades known for their nerve, whoever leads them', () => {
    const s = field(open(3), [], RULE);
    expect(nerveOf(s, { side: 'union', name: 'Iron Brigade (Meredith)', type: 'infantry' })).toBe(8);
    expect(nerveOf(s, { side: 'confederate', name: 'Georgia Militia (Smith)', type: 'infantry' })).toBe(3);
    expect(nerveOf(s, { side: 'confederate', name: 'Iron Brigade', type: 'infantry' })).toBe(6); // the other side has none of that name
    for (const n of Object.values(KNOWN)) expect(n >= NERVE_LEAST && n <= NERVE_MOST).toBe(true);
  });

  it('is lower in a raw army, but not for a brigade with its own', () => {
    const s = field(open(3), [], { ...RULE, raw: 1 });
    expect(nerveOf(s, { side: 'union', name: 'x', type: 'infantry' })).toBe(5);
    expect(nerveOf(s, { side: 'confederate', name: 'Stonewall Brigade', type: 'infantry' })).toBe(8);
  });

  it('is how many times in 10 the unit holds, and never none or all of them', () => {
    expect([-2, 0, 1, 3, 6, 7, 9, 10, 14].map((n) => Math.round(holdChance(n) * 100))).toEqual([10, 10, 10, 30, 60, 70, 90, 90, 90]);
  });
});

describe('The test of nerve', () => {
  const duel = (more: Partial<Scenario> = RULE, extra: UnitSpec[] = [], hp = 100) => field(open(7), [u('a', 'union', 2, 1), u('d', 'confederate', 3, 1, 'infantry', hp), ...extra], more);

  it('is not made without the rule, in a lesson, or where history is shown as it went', () => {
    for (const more of [{}, { advanced: [...STANDARD_RULES].filter((r) => r !== 'morale') }, { ...RULE, asItWas: true }] as Partial<Scenario>[]) {
      expect(hasMorale(duel(more))).toBe(false);
      for (const o of outcomes(() => duel(more))) expect(o.result.morale).toBeUndefined();
    }
    expect(STANDARD_RULES).toContain('morale');
  });

  it('takes no luck from a battle that goes without it', () => {
    const [without, other] = [duel({}), duel({ advanced: ['flanking'] })];
    attack(without, the(without, 'a'), the(without, 'd'));
    attack(other, the(other, 'a'), the(other, 'd'));
    expect(without.rngState).toBe(other.rngState);
  });

  it('needs a hit that takes a fifth of what the unit had', () => {
    const s = duel();
    const d = the(s, 'd');
    expect(moraleNeeds(s, d, 19, 100)).toBeNull();
    expect(moraleNeeds(s, d, 20, 100)).toBe(6);
    expect(moraleNeeds(s, d, 10, 50)).toBe(6);
    expect(moraleNeeds(s, d, 100, 100)).toBeNull(); // nobody is left to test
  });

  it('counts a heavy blow and enemies on two sides against the unit, and a friend beside it for it', () => {
    const s = duel();
    expect(moraleNeeds(s, the(s, 'd'), 40, 100)).toBe(5);
    const crowded = duel(RULE, [u('b', 'union', 3, 0)]);
    expect(moraleNeeds(crowded, the(crowded, 'd'), 20, 100)).toBe(5);
    const backed = duel(RULE, [u('e', 'confederate', 4, 1)]);
    expect(moraleNeeds(backed, the(backed, 'd'), 20, 100)).toBe(7);
    const both = duel(RULE, [u('b', 'union', 3, 0), u('e', 'confederate', 4, 1)]);
    expect(moraleNeeds(both, the(both, 'd'), 45, 100)).toBe(5);
    // those who cannot fight count for nobody
    const wagons = duel(RULE, [u('b', 'union', 3, 0, 'wagon'), u('e', 'confederate', 4, 1, 'ambulance')]);
    expect(moraleNeeds(wagons, the(wagons, 'd'), 20, 100)).toBe(6);
  });

  it('counts a veteran star for the unit', () => {
    const s = field(open(7), [u('a', 'union', 2, 1), named(u('d', 'confederate', 3, 1), 'Texas Brigade (Hood)')], { ...RULE, veterans: { 'confederate:Texas Brigade': 2 } });
    expect(moraleNeeds(s, the(s, 'd'), 20, 100)).toBe(9); // 8 and 2 stars, and 9 is the most
  });

  it('is never made by ships, by civilians, or behind works', () => {
    const ships = field(['wwwww'], [u('a', 'union', 1, 0, 'gunboat'), u('d', 'confederate', 2, 0, 'gunboat')], RULE);
    expect(moraleNeeds(ships, the(ships, 'd'), 50, 100)).toBeNull();
    const train = duel(RULE, [u('w', 'confederate', 5, 1, 'civilian')]);
    expect(moraleNeeds(train, the(train, 'w'), 50, 100)).toBeNull();
    for (const ground of ['W', 's']) {
      const s = field([`..${ground}....`], [u('a', 'union', 1, 0), u('d', 'confederate', 2, 0)], RULE);
      expect(moraleNeeds(s, the(s, 'd'), 50, 100), ground).toBeNull();
    }
  });

  it('holds or drives the unit back when the enemy is beside it, about as often as its Nerve says', () => {
    const all = outcomes(() => duel());
    const tested = all.filter((o) => o.result.morale);
    expect(tested.length).toBeGreaterThan(100);
    for (const { result, after, s } of tested) {
      const m = result.morale!;
      expect(m.needs).toBe(6);
      const held = m.result === 'held';
      expect(['held', 'back']).toContain(m.result);
      expect([after!.x, after!.y]).toEqual(held ? [3, 1] : [m.to!.x, m.to!.y]);
      if (!held) {
        expect(manhattan(m.to!, the(s, 'a'))).toBe(2);
        expect(m.from).toEqual({ x: 3, y: 1 });
        expect(s.log.at(-1)).toContain('driven back');
      }
    }
    expect(new Set(tested.map((o) => o.result.morale!.result))).toEqual(new Set(['held', 'back']));
    // a light hit calls for no test
    for (const o of all.filter((x) => !x.result.morale)) expect(o.result.damage / 100).toBeLessThan(0.2);
  });

  it('falls straight back if it can, and out of reach of the enemy before that', () => {
    const s = duel();
    expect(fallBackTile(s, the(s, 'd'), the(s, 'a'))).toEqual({ x: 4, y: 1 });
    const taken = duel(RULE, [u('e', 'confederate', 4, 1)]);
    expect(fallBackTile(taken, the(taken, 'd'), the(taken, 'a'))!.x).toBe(3); // to one side
    const watched = duel(RULE, [u('b', 'union', 5, 1)]);
    expect(fallBackTile(watched, the(watched, 'd'), the(watched, 'a'))!.x).toBe(3); // straight back is beside another enemy
  });

  it('costs a unit with nowhere to go 1 health more', () => {
    const corner = () => field(['..'], [u('a', 'union', 0, 0), u('d', 'confederate', 1, 0)], RULE);
    const failed = outcomes(corner).filter((o) => o.result.morale && o.result.morale.result !== 'held');
    expect(failed.length).toBeGreaterThan(10);
    for (const { result, before, after } of failed) {
      expect(result.morale).toMatchObject({ result: 'cornered', loss: CORNERED });
      expect(after!.hp).toBe(before.hp - result.damage - CORNERED);
      expect([after!.x, after!.y]).toEqual([1, 0]);
    }
  });

  it('pins a unit that is fired at from a distance: it does not move on its next turn, and then it is over', () => {
    const guns = () => field(open(8), [u('a', 'union', 1, 1, 'artillery'), u('d', 'confederate', 4, 1)], RULE);
    const failed = outcomes(guns).filter((o) => o.result.morale && o.result.morale.result !== 'held');
    expect(failed.length).toBeGreaterThan(10);
    const { s, result } = failed[0];
    expect(result.morale!.result).toBe('pinned');
    const d = the(s, 'd');
    expect(d.pinned).toBe(true);
    expect([d.x, d.y]).toEqual([4, 1]);
    endTurn(s); // its own turn
    expect([...reachableTiles(s, d).keys()]).toEqual(['4,1']);
    expect(d.acted).toBe(false); // it can still fight where it stands
    endTurn(s);
    expect(d.pinned).toBeUndefined();
    endTurn(s);
    expect(reachableTiles(s, d).size).toBeGreaterThan(1);
  });

  it('routs a unit that fails with 3 health or less left', () => {
    const weak = () => field(open(9), [u('a', 'union', 2, 1), u('d', 'confederate', 3, 1, 'infantry', 45), u('far', 'confederate', 8, 1)], RULE);
    const failed = outcomes(weak).filter((o) => o.after && o.result.morale && o.result.morale.result !== 'held');
    expect(failed.length).toBeGreaterThan(10);
    for (const { s, result, after } of failed) {
      expect(after!.hp).toBeLessThanOrEqual(ROUT_AT);
      expect(result.morale!.result).toBe('routed');
      expect(after!.routed).toBe(true);
      expect(after!.fled).toBe(true);
      expect(manhattan(after!, the(s, 'a'))).toBeGreaterThan(1);
      expect(canCounter(s, the(s, 'a'), the(s, 'a'), after!)).toBe(false);
    }
  });

  it('runs half as far as it can march, tile by tile, and all of it in a replay from before', () => {
    const [side] = SIDES;
    const make = (more: Partial<Scenario> = {}) => field(open(12), [u('a', side, 2, 1), u('d', otherSide(side), 3, 1, 'infantry', 45), u('far', otherSide(side), 11, 0)], { ...RULE, ...more });
    const run = (more?: Partial<Scenario>) => outcomes(() => make(more)).find((o) => o.after?.routed)!.result.morale!;
    const now = run();
    expect([now.from, now.to, now.path]).toEqual([{ x: 3, y: 1 }, { x: 5, y: 1 }, [{ x: 4, y: 1 }, { x: 5, y: 1 }]]);
    expect(manhattan(run({ oldRun: true }).to!, { x: 3, y: 1 })).toBe(UNIT_STATS.infantry.move);
  });

  it('lets a unit get away in the turn it was routed: only cavalry can attack it before the turn ends', () => {
    // routed, and stopped between infantry, cavalry and guns of the enemy's that have not acted yet
    const s = field(open(9, 5), [u('foot', 'union', 2, 1), u('horse', 'union', 4, 1, 'cavalry'), u('guns', 'union', 3, 3, 'artillery'), u('d', 'confederate', 3, 1, 'infantry', 25)], RULE);
    const d = the(s, 'd');
    d.routed = d.fled = true;
    const ids = (id: string) => targetsFrom(s, the(s, id), the(s, id)).map((t) => t.id);
    expect([ids('foot'), ids('guns'), ids('horse')]).toEqual([[], [], ['d']]);
    expect([gotAway(the(s, 'foot'), d), gotAway(the(s, 'horse'), d)]).toEqual([true, false]);
    expect(whyNot(s, the(s, 'foot'), d)).toBe('Routed this turn: only cavalry can catch it');
    // from further off it is the same answer, not that it is too far: a march up to it would be for nothing
    expect(whyNot(s, the(s, 'foot'), d, { x: 0, y: 4 })).toBe('Routed this turn: only cavalry can catch it');
    expect(whyNot(s, the(s, 'horse'), d, { x: 8, y: 4 })).toBe('Out of reach: fires 1 tile, 8 away');
    // the cavalry rides it down
    expect(attack(s, the(s, 'horse'), d, false)).toMatchObject({ damage: 25, defenderDestroyed: true });
  });

  it('lets anyone attack it again from the next turn on, and as it was in a replay from before', () => {
    const make = (more: Partial<Scenario> = {}) => field(open(9), [u('a', 'union', 2, 1), u('d', 'confederate', 3, 1, 'infantry', 45), u('far', 'confederate', 8, 1)], { ...RULE, ...more });
    const ran = outcomes(make).find((o) => o.after?.routed)!;
    expect(ran.after!.fled).toBe(true);
    endTurn(ran.s);
    expect(ran.after!.fled).toBeUndefined();
    const old = outcomes(() => make({ oldRout: true })).find((o) => o.after?.routed)!;
    expect(old.after!.fled).toBeUndefined();
  });

  it('has the computer count a rout for less, and not on finishing whoever it routs', () => {
    const make = (more: Partial<Scenario> = {}) => field(open(9), [u('a', 'union', 2, 1), u('b', 'union', 3, 0), u('d', 'confederate', 3, 1, 'infantry', 45)], { ...RULE, ...more });
    const worth = (s: GameState) => attackWorth(outlook(s, the(s, 'a')), the(s, 'd'), the(s, 'a'));
    const [now, before] = [worth(make()), worth(make({ oldRout: true }))];
    expect(now.runs).toBeGreaterThan(0);
    expect(before.runs).toBe(0);
    expect(now.worth).toBeLessThan(before.worth);
  });

  it('lets a routed unit do nothing but run, and whoever attacks it destroys it', () => {
    const s = field(open(9), [u('a', 'union', 2, 1), u('b', 'union', 0, 0), u('d', 'confederate', 3, 1, 'infantry', 25)], { ...RULE, objectives: [{ id: 'o', name: 'The farm', x: 3, y: 1, owner: 'union', capturedBy: 'confederate' }] });
    const d = the(s, 'd');
    d.routed = true;
    d.guard = true;
    expect(canCapture(s, d)).toBe(false);
    expect(forecast(s, the(s, 'a'), d, the(s, 'a'))).toMatchObject({ minDamage: 25, maxDamage: 25, canCounter: false });
    const info = endTurn(s); // its own turn: the enemy is beside it, so it runs on
    expect(info.fled).toEqual([{ id: 'd', from: { x: 3, y: 1 }, to: { x: d.x, y: d.y }, path: info.fled![0].path }]);
    expect(info.fled![0].path.at(-1)).toEqual({ x: d.x, y: d.y });
    expect(manhattan(d, the(s, 'a'))).toBe(1 + Math.ceil(UNIT_STATS.infantry.move / 2));
    expect(d).toMatchObject({ routed: true, acted: true, moved: true });
    expect(d.guard).toBeUndefined();
    endTurn(s);
    const result = attack(s, the(s, 'b'), d, false);
    expect(result).toMatchObject({ damage: 25, defenderDestroyed: true, counter: 0 });
    expect(result.morale).toBeUndefined();
  });

  it('rallies a routed unit at the start of its turn, once no enemy that can fight is within 3 tiles', () => {
    const s = field(open(9), [u('a', 'union', 0, 1), u('w', 'union', 5, 1, 'wagon'), u('d', 'confederate', 4, 1, 'infantry', 25)], RULE);
    const d = the(s, 'd');
    d.routed = true;
    const info = endTurn(s);
    expect(info.rallied).toEqual(['d']);
    expect(d.routed).toBeUndefined();
    expect(d.acted).toBe(false);
    expect([d.x, d.y]).toEqual([4, 1]);
  });

  it('gives no zone of control to a routed unit', () => {
    const s = field(open(7, 1), [u('a', 'union', 0, 0, 'cavalry'), u('d', 'confederate', 3, 0, 'wagon'), u('r', 'confederate', 2, 0, 'infantry', 20)], { advanced: ['morale', 'zoc'] });
    expect(unitAt(s, 2, 0)!.id).toBe('r');
    the(s, 'r').y = 0;
    const lane = field(['.......', '.......'], [u('a', 'union', 0, 0, 'cavalry'), u('r', 'confederate', 2, 1, 'infantry', 20)], { advanced: ['morale', 'zoc'] });
    expect(reachableTiles(lane, the(lane, 'a')).has('5,0')).toBe(false); // it must stop beside him
    the(lane, 'r').routed = true;
    expect(reachableTiles(lane, the(lane, 'a')).has('5,0')).toBe(true);
  });
});

describe("The unit's card", () => {
  it('has Nerve as it stands now, and says what counts for and against it', () => {
    const s = field(open(7), [u('a', 'union', 2, 1), u('b', 'union', 3, 0), u('d', 'confederate', 3, 1), u('e', 'confederate', 5, 1), u('w', 'confederate', 6, 1, 'civilian')], RULE);
    expect(unitRow(s, the(s, 'd')).nerve).toBe('6'); // its own: nerveNow has what it comes to where it stands
    expect(unitRow(s, the(s, 'd')).nerveNow).toBe('Hit hard where it stands now, it would hold 5 times in 10: −1 enemies on two sides');
    expect(unitRow(s, the(s, 'e')).nerve).toBe('6');
    expect(unitRow(s, the(s, 'e')).nerveNow).toBe('Hit hard where it stands now, it would hold 6 times in 10');
    expect(unitRow(s, the(s, 'w')).nerve).toBe('–');
    the(s, 'd').pinned = true;
    the(s, 'e').routed = true;
    expect(unitRow(s, the(s, 'd')).notes).toContain('Pinned: cannot move next turn');
    expect(unitRow(s, the(s, 'e')).notes).toContain('Routed: any attack destroys it');
    // its nerve has failed already: nothing about the next check
    expect(unitRow(s, the(s, 'e')).nerveNow).toBeUndefined();
    expect(unitRow(s, the(s, 'e')).notes.join()).not.toMatch(/no nerve checks/);
  });

  it('says that troops behind works are not tested, and why there is no Nerve in a battle from before it', () => {
    const works = field(['..W....'], [u('a', 'union', 1, 0), u('d', 'confederate', 2, 0)], RULE);
    expect(unitRow(works, the(works, 'd'))).toMatchObject({ nerve: '–' });
    expect(unitRow(works, the(works, 'd')).notes).toContain('Behind works: no nerve checks');
    const without = field(open(7), [u('a', 'union', 2, 1), u('d', 'confederate', 3, 1)]);
    expect(unitRow(without, the(without, 'd')).nerve).toBe('–');
    expect(unitRow(without, the(without, 'd')).notes).toContain('From before Nerve: no nerve checks');
    // historical mode has none either, and says nothing of it
    const lesson = field(open(7), [u('a', 'union', 2, 1), u('d', 'confederate', 3, 1)], { asItWas: true });
    expect(unitRow(lesson, the(lesson, 'd')).notes.join()).not.toContain('Nerve');
  });

  it('says of a unit that does not fight that it does not fire back or check its nerve, and keeps the other notes short', () => {
    const s = field(open(7), [u('a', 'union', 2, 1, 'civilian'), u('g', 'union', 4, 1), u('d', 'confederate', 6, 1)], RULE);
    expect(unitRow(s, the(s, 'a'))).toMatchObject({ nerve: '–' });
    expect(unitRow(s, the(s, 'a')).notes).toContain('Cannot fight: no fire back, no nerve checks');
    the(s, 'g').guard = true;
    expect(unitRow(s, the(s, 'g')).notes).toContain('On guard: attacks what comes in range');
    // no note is longer than a short line
    for (const id of ['a', 'g', 'd']) for (const note of unitRow(s, the(s, id)).notes) expect(note.length, note).toBeLessThanOrEqual(60);
  });
});

describe('The forecast of an attack', () => {
  it('says how likely the target is to fail, and what failing means', () => {
    const s = field(open(8), [u('a', 'union', 2, 1), u('g', 'union', 0, 1, 'artillery'), u('d', 'confederate', 3, 1), u('w', 'confederate', 6, 1, 'infantry', 40)], RULE);
    const f = forecast(s, the(s, 'a'), the(s, 'd'), the(s, 'a'));
    const near = moraleForecast(s, the(s, 'a'), the(s, 'd'), f.minDamage, f.maxDamage)!;
    expect(near.as).toBe('back');
    expect(near.most).toBeCloseTo(0.4); // Nerve 6
    expect(near.least).toBeLessThanOrEqual(near.most);
    const g = forecast(s, the(s, 'g'), the(s, 'd'), the(s, 'g'));
    expect(moraleForecast(s, the(s, 'g'), the(s, 'd'), g.minDamage, g.maxDamage)!.as).toBe('pinned');
    expect(moraleForecast(s, the(s, 'a'), the(s, 'd'), 5, 10)).toBeNull();
    expect(moraleForecast(s, { x: 5, y: 1 }, the(s, 'w'), 12, 15)!.as).toBe('routed');
  });

  it('is nothing without the rule', () => {
    const s = field(open(8), [u('a', 'union', 2, 1), u('d', 'confederate', 3, 1)]);
    expect(moraleForecast(s, the(s, 'a'), the(s, 'd'), 21, 26)).toBeNull();
  });
});

describe('The computer', () => {
  it('thinks more of an attack that may drive a unit off a place it has to hold', () => {
    const place: Scenario['objectives'] = [{ id: 'o', name: 'The farm', x: 3, y: 1, owner: 'confederate', capturedBy: 'union' }];
    const worth = (more: Partial<Scenario>) => {
      const s = field(open(7), [u('a', 'union', 2, 1), u('d', 'confederate', 3, 1)], { ...more, objectives: place });
      return attackWorth(outlook(s, the(s, 'a')), the(s, 'd'), the(s, 'a')).worth;
    };
    expect(worth(RULE)).toBeGreaterThan(worth({}));
  });

  it('knows that an attack on a routed unit destroys it', () => {
    const s = field(open(7), [u('a', 'union', 2, 1, 'engineer', 30), u('d', 'confederate', 3, 1, 'infantry', 30)], RULE);
    the(s, 'd').routed = true;
    expect(attackWorth(outlook(s, the(s, 'a')), the(s, 'd'), the(s, 'a')).kill).toBe(1);
  });

  it('has a Nerve in the table for every kind of unit', () => {
    for (const s of Object.values(UNIT_STATS)) expect(s.nerve === 0 || (s.nerve >= NERVE_LEAST && s.nerve <= NERVE_MOST)).toBe(true);
  });
});
