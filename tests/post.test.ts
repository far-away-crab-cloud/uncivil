// The computer keeps a unit on a place it has to keep, once an enemy who could take it is near.
import { describe, expect, it } from 'vitest';
import { performAction } from '../src/engine/actions';
import { placeToHelp } from '../src/engine/posts';
import { HELP_ALARM, HELP_REACH, nextAIAction, POST_ALARM, threatened } from '../src/engine/ai';
import { UNIT_STATS } from '../src/engine/data';
import { otherSide } from '../src/engine/sides';
import type { GameState, Scenario } from '../src/engine/types';
import { setTerrain } from '../src/engine/works';
import { field, the, u } from './field';

const open = (w: number, h = 5) => Array.from({ length: h }, () => '.'.repeat(w));
/** The Confederates have to keep the place at (2,2), and move first. */
const place: Partial<Scenario> = { firstSide: 'confederate', objectives: [{ id: 'hill', name: 'The hill', x: 2, y: 2, owner: 'confederate', capturedBy: 'union' }] };
const turn = (s: GameState) => {
  for (let a = nextAIAction(s); a; a = nextAIAction(s)) performAction(s, a);
};
const onIt = (s: GameState) => s.units.filter((x) => x.x === 2 && x.y === 2).map((x) => x.id);
const reach = UNIT_STATS.infantry.move + POST_ALARM;

describe('A place the computer has to keep', () => {
  it('is in danger when an enemy who can capture is within its move and 2 tiles more, and not from guns or the routed', () => {
    const at = (x: number, type: 'infantry' | 'artillery' = 'infantry') => field(open(16), [u('d', 'confederate', 0, 0), u('a', 'union', x, 2, type)], place);
    const hill = (s: GameState) => s.objectives[0];
    expect([reach + 2, reach + 3].map((x) => threatened(at(x), hill(at(x))))).toEqual([true, false]);
    expect(threatened(at(4, 'artillery'), hill(at(4, 'artillery')))).toBe(false);
    const ran = at(4);
    the(ran, 'a').routed = true;
    expect(threatened(ran, hill(ran))).toBe(false);
  });

  it('gets a unit as soon as it is: the first thing the computer does that turn', () => {
    const s = field(open(16), [u('d', 'confederate', 3, 1), u('e', 'confederate', 5, 4), u('a', 'union', 2 + reach, 2)], place);
    expect(nextAIAction(s)).toMatchObject({ unitId: 'd', to: { x: 2, y: 2 } });
    turn(s);
    expect(onIt(s).length).toBe(1);
  });

  it('is left alone while no such enemy is near: nobody is called back to an empty place', () => {
    const s = field(open(16), [u('d', 'confederate', 3, 1), u('e', 'confederate', 5, 4), u('a', 'union', 15, 2)], place);
    expect(threatened(s, s.objectives[0])).toBe(false);
    turn(s);
    expect(onIt(s)).toEqual([]);
  });

  it('is not left by the unit that stands on it, with an enemy near', () => {
    // the enemy stands where the unit would go for it, but for the place
    const s = field(open(16), [u('d', 'confederate', 2, 2), u('a', 'union', 5, 2)], place);
    turn(s);
    expect(onIt(s)).toEqual(['d']);
    // and from there it still attacks what comes beside it
    const near = field(open(16), [u('d', 'confederate', 2, 2), u('a', 'union', 3, 2)], place);
    expect(nextAIAction(near)).toMatchObject({ unitId: 'd', to: { x: 2, y: 2 }, then: 'attack' });
  });

  it('is handed over by a worn-out unit to a fresh one that can get there, and never left empty', () => {
    const keeper = place.firstSide!;
    const make = (hp: number, fresh: number) => field(open(16), [u('d', keeper, 2, 2, 'infantry', hp), u('e', keeper, 0, 2, 'infantry', fresh), u('a', otherSide(keeper), 6, 2)], place);
    const holds = (hp: number, fresh: number) => {
      const s = make(hp, fresh);
      turn(s);
      return onIt(s);
    };
    expect(holds(20, 100)).toEqual(['e']);
    // nobody much better off, and one who is not worn out yet: he stays
    expect(holds(20, 45)).toEqual(['d']);
    expect(holds(60, 100)).toEqual(['d']);
  });

  it('is filled again in the same turn, once the enemy on it is gone', () => {
    // the enemy on the place is all but destroyed: one unit finishes it, and another, that has not acted, steps on
    const s = field(open(16), [u('d', 'confederate', 1, 2), u('e', 'confederate', 2, 0), u('a', 'union', 2, 2, 'infantry', 3), u('b', 'union', 6, 2)], place);
    turn(s);
    expect(s.units.some((x) => x.id === 'a')).toBe(false);
    expect(onIt(s).length).toBe(1);
  });

  it('is not given to guns, who cannot hold anything', () => {
    const s = field(open(16), [u('g', 'confederate', 2, 1, 'artillery'), u('a', 'union', 6, 2)], place);
    expect(nextAIAction(s)!.to).not.toEqual({ x: 2, y: 2 });
    turn(s);
    expect(onIt(s)).toEqual([]);
  });
});

describe('A place in danger that nobody can reach this turn', () => {
  it('has the one nearest unit sent toward it, and no second one after it', () => {
    // two units, 5 and 7 tiles from the place by the way they walk; the enemy is as near to it as the nearer of them
    const s = field(open(16, 7), [u('d', 'confederate', 5, 4), u('e', 'confederate', 7, 4), u('a', 'union', 2, 6), u('b', 'union', 15, 0)], place);
    const before = ['d', 'e'].map((id) => Math.abs(the(s, id).x - 2) + Math.abs(the(s, id).y - 2));
    const first = nextAIAction(s)!;
    expect(first.unitId).toBe('d');
    expect(Math.abs(first.to.x - 2) + Math.abs(first.to.y - 2)).toBeLessThan(before[0]);
    performAction(s, first);
    // the other does as it would have done anyway: it is not sent after the first
    const second = nextAIAction(s)!;
    expect(second.unitId).toBe('e');
    turn(s);
    expect(onIt(s)).toEqual([]);
  });
});

describe('While an enemy stands on the place', () => {
  it('the unit nearest to it acts last, and steps on once the others have driven him off', () => {
    // `a` is all but destroyed: `e`, farther off, finishes it, and `d`, beside the place, is still free to step on
    const s = field(open(16), [u('d', 'confederate', 1, 2), u('e', 'confederate', 3, 2), u('a', 'union', 2, 2, 'infantry', 3), u('b', 'union', 7, 2)], place);
    const first = nextAIAction(s)!;
    expect(first.unitId).toBe('e');
    turn(s);
    expect(onIt(s)).toEqual(['d']);
  });
});

describe('When an enemy who could take the place is on it or within 2 tiles', () => {
  const far = (s: GameState, id: string) => Math.abs(the(s, id).x - 2) + Math.abs(the(s, id).y - 2);
  /** `k` stands on the place; `h` has a post of its own, `off` tiles from the place; the enemy `a` is `near` tiles from the place. */
  const set = (off: number, near: number, more: ReturnType<typeof u>[] = [], type: 'infantry' | 'artillery' = 'infantry') =>
    field(open(16, 9), [u('k', 'confederate', 2, 2), { ...u('h', 'confederate', 2 + off, 2, type), order: { kind: 'hold', radius: 1 } }, u('a', 'union', 2, 2 + near), ...more], place);

  it('a unit with a post of its own within 6 tiles leaves it and goes to fight for the place', () => {
    const s = set(HELP_REACH, HELP_ALARM);
    turn(s);
    expect(far(s, 'h')).toBeLessThan(HELP_REACH - 1);
    // muskets reach 2 tiles: it is near enough to attack on its next turn
    const acts: string[] = [];
    for (let n = 0; n < 2; n++) {
      for (const x of s.units) x.moved = x.acted = false;
      for (let a = nextAIAction(s); a; a = nextAIAction(s)) {
        if (a.unitId === 'h') acts.push(a.then);
        performAction(s, a);
      }
    }
    expect(acts).toEqual(['attack', 'attack']);
  });

  it('it stays at its post while the enemy is farther from the place than that', () => {
    const s = set(HELP_REACH, HELP_ALARM + 1);
    turn(s);
    expect(far(s, 'h')).toBeGreaterThanOrEqual(HELP_REACH - 1);
  });

  it('only as many come as it takes, the nearest first', () => {
    const more = [3, 4, 5].map((n) => ({ ...u(`h${n}`, place.objectives![0].owner, 2 + n, 3), order: { kind: 'hold' as const, radius: 1 } }));
    const s = set(HELP_REACH, HELP_ALARM, more);
    const sent = ['h3', 'h4', 'h5', 'h'].filter((id) => placeToHelp(s, the(s, id)));
    expect(sent).toEqual(['h3', 'h4'].slice(0, sent.length));
    expect(sent.length).toBeGreaterThan(0);
  });

  it('it stays when it is farther off than 6 tiles', () => {
    const s = set(HELP_REACH + 1, HELP_ALARM);
    turn(s);
    expect(far(s, 'h')).toBeGreaterThanOrEqual(HELP_REACH);
  });

  it('it stays when it has an enemy of its own near its post', () => {
    const s = set(HELP_REACH, HELP_ALARM, [u('b', 'union', 2 + HELP_REACH + 3, 2)]);
    turn(s);
    expect(far(s, 'h')).toBeGreaterThanOrEqual(HELP_REACH - 1);
  });

  it('guns stay, and so does a unit in earthworks', () => {
    const guns = set(HELP_REACH, HELP_ALARM, [], 'artillery');
    turn(guns);
    expect(far(guns, 'h')).toBeGreaterThanOrEqual(HELP_REACH - 1);
    const dug = set(HELP_REACH, HELP_ALARM);
    setTerrain(dug, the(dug, 'h'), 'works');
    turn(dug);
    expect(far(dug, 'h')).toBe(HELP_REACH);
  });

  it('it goes back to its post when the enemy is gone from there', () => {
    const s = set(HELP_REACH, HELP_ALARM, [u('z', 'union', 15, 8)]);
    turn(s);
    const there = far(s, 'h');
    s.units = s.units.filter((x) => x.id !== 'a');
    s.active = 'confederate';
    for (const x of s.units) x.moved = x.acted = false;
    turn(s);
    expect(far(s, 'h')).toBeGreaterThan(there);
  });
});
