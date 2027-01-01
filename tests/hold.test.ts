// What steadies a unit, where it falls back to, and what happens when it is driven off a place its side has to keep.
import { describe, expect, it } from 'vitest';
import { fallBackTile, keeps, moraleForecast, moraleMods, moraleNeeds, steadiedBy } from '../src/engine/morale';
import { attack, canCapture, endTurn, forecast, waitsToCapture } from '../src/engine/rules';
import { TERRAIN } from '../src/engine/data';
import { standsFirm } from '../src/engine/bonus';
import { findBattle } from '@setting/scenario/index';
import type { GameState, Scenario, Terrain } from '../src/engine/types';
import { objectiveStatus } from '../src/ui/goalLine';
import { unitRow } from '../src/ui/unitRow';
import { field, the, u } from './field';
import { start } from './playOut';

const RULE: Partial<Scenario> = { advanced: ['morale', 'facing'] };
const open = (w: number, h = 3) => Array.from({ length: h }, () => '.'.repeat(w));
const on = (s: GameState, x: number, y: number, ground: Terrain) => {
  s.terrain = s.terrain.map((row, j) => row.map((t, i) => (i === x && j === y ? ground : t)));
  return s;
};

describe('Cover that men dug or built', () => {
  const at = (ground: Terrain, more: Partial<Scenario> = {}) => on(field(open(5), [u('a', 'union', 1, 1), u('d', 'confederate', 2, 1)], { ...RULE, ...more }), 2, 1, ground);

  it('counts 1 more Nerve on a farmhouse or village tile, and none in woods or on a hill', () => {
    const needs = (ground: Terrain) => moraleNeeds(at(ground), the(at(ground), 'd'), 25, 100);
    expect((['plain', 'house', 'town', 'woods', 'hill'] as const).map(needs)).toEqual([6, 7, 7, 6, 6]);
    expect(steadiedBy(at('town'), { x: 2, y: 1 })).toEqual({ n: 1, why: 'village' });
    // which ground steadies, and by how much, is a number in the terrain table: one line to change
    expect(Object.entries(TERRAIN).filter(([, t]) => t.steadies).map(([k, t]) => [k, t.steadies])).toEqual([['house', 1], ['town', 1], ['wall', 1]]);
  });

  it('counts 1 more in rifle pits, and once only when the pits are in a village', () => {
    const pits = at('plain', { pits: [[2, 1]] });
    expect(moraleMods(pits, the(pits, 'd'), 0.25)).toContainEqual({ n: 1, why: 'in rifle pits' });
    const both = at('town', { pits: [[2, 1]] });
    expect(moraleNeeds(both, the(both, 'd'), 25, 100)).toBe(7);
  });

  it('is said on the card, and counts for nothing in a replay from before it did', () => {
    const s = at('house');
    expect(unitRow(s, the(s, 'd')).nerveNow).toContain('+1 farmhouse');
    const old = at('house', { oldNerve: true });
    expect(moraleNeeds(old, the(old, 'd'), 25, 100)).toBe(6);
  });
});

describe('A unit that is driven back', () => {
  it('takes an open tile beside it before one behind a friend', () => {
    const s = field(open(6), [u('a', 'union', 1, 1), u('d', 'confederate', 2, 1), u('f', 'confederate', 3, 1)], RULE);
    const to = fallBackTile(s, the(s, 'd'), the(s, 'a'))!;
    expect([[2, 0], [2, 2]]).toContainEqual([to.x, to.y]);
  });

  it('passes through one friend to the free tile straight behind him when no tile beside it is open', () => {
    const s = field(open(6, 1), [u('a', 'union', 1, 0), u('d', 'confederate', 2, 0), u('f', 'confederate', 3, 0)], RULE);
    expect(fallBackTile(s, the(s, 'd'), the(s, 'a'))).toEqual({ x: 4, y: 0 });
    expect(the(s, 'f')).toMatchObject({ x: 3, y: 0 }); // the friend does not move
  });

  it('is cornered when the tile behind the friend is taken too, or an enemy stands in the way, or in a replay from before', () => {
    const two = field(open(6, 1), [u('a', 'union', 1, 0), u('d', 'confederate', 2, 0), u('f', 'confederate', 3, 0), u('g', 'confederate', 4, 0)], RULE);
    expect(fallBackTile(two, the(two, 'd'), the(two, 'a'))).toBeNull();
    const foe = field(open(6, 1), [u('a', 'union', 1, 0), u('d', 'confederate', 2, 0), u('b', 'union', 3, 0)], RULE);
    expect(fallBackTile(foe, the(foe, 'd'), the(foe, 'a'))).toBeNull();
    const old = field(open(6, 1), [u('a', 'union', 1, 0), u('d', 'confederate', 2, 0), u('f', 'confederate', 3, 0)], { ...RULE, oldNerve: true });
    expect(fallBackTile(old, the(old, 'd'), the(old, 'a'))).toBeNull();
  });
});

describe('A unit on a place its side has to keep', () => {
  const HILL = [{ id: 'o', name: 'Henry House Hill', x: 3, y: 1, owner: 'confederate' as const, capturedBy: 'union' as const, capturePoints: 200 }];
  const make = (more: Partial<Scenario> = {}) => field(open(7), [u('a', 'union', 2, 1), u('b', 'union', 3, 0), u('d', 'confederate', 3, 1, 'infantry', 65)], { ...RULE, ...more, objectives: HILL.map((o) => ({ ...o })) });
  /** The first luck with which the attack drives it off. */
  const drivenOff = (more: Partial<Scenario> = {}) => {
    for (let seed = 1; seed < 400; seed++) {
      const s = make(more);
      s.rngState = seed * 7919 + 1;
      const result = attack(s, the(s, 'a'), the(s, 'd'));
      if (result.morale?.result === 'back') return { s, result };
    }
    throw new Error('never driven back');
  };

  it('is named in the forecast of an attack that may drive it off', () => {
    const s = make();
    expect(keeps(s, the(s, 'd'))?.name).toBe('Henry House Hill');
    const f = forecast(s, the(s, 'a'), the(s, 'a'), the(s, 'd'));
    expect(moraleForecast(s, the(s, 'a'), the(s, 'd'), f.minDamage, f.maxDamage)).toMatchObject({ as: 'back', off: 'Henry House Hill' });
    // an attacker on the place it means to take is no keeper of it
    expect(keeps(s, the(s, 'a'))).toBeNull();
  });

  it('is said to be driven off it, by name, and nobody takes the place before the turn ends', () => {
    const { s, result } = drivenOff();
    expect(result.morale).toMatchObject({ off: 'Henry House Hill' });
    expect(s.log.at(-1)).toBe('d is driven off Henry House Hill. Nobody can take it before the turn ends.');
    expect(s.objectives[0].driven).toBe(true);
    expect(objectiveStatus(s.objectives[0], true)).toBe('safe this turn');
    // the other Union brigade walks onto it, and cannot start to take it
    const b = the(s, 'b');
    Object.assign(b, { x: 3, y: 1 });
    expect(canCapture(s, b)).toBe(false);
    expect(waitsToCapture(s, b)?.name).toBe('Henry House Hill'); // and the game says so over the tile
    endTurn(s);
    expect(s.objectives[0].driven).toBeUndefined();
    expect(canCapture(s, b)).toBe(true);
    expect(waitsToCapture(s, b)).toBeUndefined();
    expect(objectiveStatus(s.objectives[0], true, true)).toBe('enemy on it 200/200');
  });

  it('can walk straight back onto it on its own turn, if nobody has', () => {
    const { s } = drivenOff();
    endTurn(s);
    const d = the(s, 'd');
    expect(d.pinned).toBeFalsy();
    expect(Math.abs(d.x - 3) + Math.abs(d.y - 1)).toBe(1);
  });

  it('could lose the place in the same turn in a replay from before', () => {
    const { s } = drivenOff({ oldNerve: true });
    expect(s.objectives[0].driven).toBeUndefined();
    expect(s.log.at(-1)).toBe('d is driven off Henry House Hill.');
  });

  it('has its danger on its card: the place it holds, and an enemy at its side or behind it', () => {
    const s = make();
    const d = the(s, 'd');
    d.facing = 'e';
    d.faced = true; // attacked once already this turn: it does not turn again
    const notes = unitRow(s, d).notes.join(' | ');
    expect(notes).toContain('Holds Henry House Hill: can be driven off');
    expect(notes).toContain('Enemy behind it: −2 Nerve, no fire back');
    d.facing = 'w';
    expect(unitRow(s, d).notes.join(' | ')).toContain('Enemy at its side: −1 Nerve');
  });
});

describe('First Bull Run', () => {
  it("has Jackson's brigade stand firm, as it did on Henry House Hill", () => {
    const s = start(findBattle('bull-run-1861')!, 'standard', 1, false);
    expect(standsFirm(s, the(s, 'c_jackson'))).toBe(true);
  });

});
