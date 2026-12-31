// Two rules of 1.0.1 that pay for coming close: friends beside an objective help to take it, and cavalry that has ridden
// 3 tiles charges home at a side, from behind, or on a unit that cannot meet it. (The third, who turns to face whom, is in facing.test.ts.)
import { describe, expect, it } from 'vitest';
import { performAction } from '../src/engine/actions';
import { CAPTURE_POINTS } from '../src/engine/data';
import { packState, unpackState } from '../src/engine/keep';
import { CAPTURE_HELP, captureHelpers, captureRate, chargeBonus, computeDamage, endTurn, forecast, RIDE_BONUS, RIDE_RUN, ridesHome } from '../src/engine/rules';
import type { GameState, Objective, Scenario, Terrain, UnitSpec } from '../src/engine/types';
import { FIRST as A, SECOND as B } from '../src/engine/sides';
import { field, the, u } from './field';

const open = (w: number, h = 5) => Array.from({ length: h }, () => '.'.repeat(w));

describe('taking a place with friends beside it', () => {
  const PLACE: Omit<Objective, 'capturePoints'> = { id: 'hill', name: 'the hill', x: 3, y: 2, owner: B, capturedBy: A };
  const at = (more: UnitSpec[], rules: Partial<Scenario> = {}): GameState =>
    field(open(7), [u('a', A, 3, 2, 'infantry', 60), u('far', B, 6, 4), ...more], { objectives: [PLACE], ...rules });
  const take = (s: GameState) => performAction(s, { unitId: 'a', to: { x: 3, y: 2 }, then: 'capture' });

  it('takes its health in points alone', () => {
    const s = at([]);
    expect(captureRate(s, the(s, 'a'))).toBe(60);
    take(s);
    expect(s.objectives[0].capturePoints).toBe(CAPTURE_POINTS - 60);
  });

  it(`takes ${CAPTURE_HELP} more for each friendly unit beside it that could take it`, () => {
    const s = at([u('b', A, 2, 2), u('c', A, 3, 1, 'infantry', 30)]);
    expect(captureHelpers(s, the(s, 'a'), the(s, 'a')).map((v) => v.id).sort()).toEqual(['b', 'c']);
    take(s);
    expect(s.objectives[0].capturePoints).toBe(CAPTURE_POINTS - 60 - 2 * CAPTURE_HELP);
  });

  it('gets no help from cavalry on horseback, which cannot take a place itself', () => {
    const s = at([u('c', A, 3, 1, 'cavalry')]);
    expect(captureRate(s, the(s, 'a'))).toBe(60);
  });

  it('gets no help from guns, from the routed or the stunned, from the enemy, or from a unit two tiles off', () => {
    const s = at([u('gun', A, 2, 2, 'artillery'), u('run', A, 4, 2), u('dazed', A, 3, 1), u('foe', B, 3, 3), u('off', A, 1, 2)]);
    the(s, 'run').routed = true;
    the(s, 'dazed').stunned = true;
    expect(captureHelpers(s, the(s, 'a'), the(s, 'a'))).toEqual([]);
  });

  it('never takes a whole place in one turn, with every tile beside it full', () => {
    const s = at([u('b', A, 2, 2), u('c', A, 4, 2), u('d', A, 3, 1), u('e', A, 3, 3)]);
    the(s, 'a').hp = 100;
    expect(captureRate(s, the(s, 'a'))).toBeLessThan(CAPTURE_POINTS);
    take(s);
    expect(s.objectives[0].owner).toBe(B);
  });

  it('takes the health as it is, and rounded up to the next ten in a replay from before', () => {
    const rate = (rules: Partial<Scenario>) => {
      const s = at([], rules);
      the(s, 'a').hp = 52;
      return captureRate(s, the(s, 'a'));
    };
    expect([rate({}), rate({ oldPoints: true })]).toEqual([52, 60]);
  });

  it('is as far on in a saved battle as it was, also in one from when a place had 20 points', () => {
    const s = at([]);
    take(s);
    const { whole, ...before } = packState(s);
    expect(whole).toBe(CAPTURE_POINTS);
    const [now, then] = [at([]), at([])];
    unpackState(now, packState(s));
    unpackState(then, { ...before, objectives: before.objectives.map((o) => ({ ...o, capturePoints: o.capturePoints / 10 })) });
    expect([now, then].map((x) => x.objectives[0].capturePoints)).toEqual([CAPTURE_POINTS - 60, CAPTURE_POINTS - 60]);
  });

  it('goes on with their help on the turns after, and had none in a replay from before', () => {
    const s = at([u('b', A, 2, 2)]);
    take(s);
    endTurn(s);
    endTurn(s);
    take(s);
    expect(s.objectives[0].capturePoints).toBe(CAPTURE_POINTS - 2 * (60 + CAPTURE_HELP));
    const old = at([u('b', A, 2, 2)], { oldPivot: true });
    expect(captureRate(old, the(old, 'a'))).toBe(60);
  });
});

describe('cavalry that has room to charge', () => {
  /** By the rule of then: today's is below. */
  const FACING: Partial<Scenario> = { advanced: ['facing'], oldCharge: true };
  /** The target at (5,2) faces left, toward where the cavalry begins at (1,2). */
  const plain = (rules: Partial<Scenario> = FACING): GameState => {
    const s = field(open(9), [u('cav', A, 1, 2, 'cavalry'), u('foot', A, 0, 0), u('d', B, 5, 2), u('far', B, 8, 4)], rules);
    the(s, 'd').facing = 'w';
    return s;
  };
  const from = (s: GameState, x: number, y: number) => ({ ...the(s, 'cav'), x, y });
  const more = (s: GameState, x: number, y: number) => {
    const base = plain({ ...FACING, oldPivot: true });
    Object.assign(the(base, 'd'), { facing: the(s, 'd').facing, faced: the(s, 'd').faced, pinned: the(s, 'd').pinned });
    return computeDamage(s, from(s, x, y), 100, the(s, 'd'), 100, 5) / computeDamage(base, from(base, x, y), 100, the(base, 'd'), 100, 5);
  };

  it('does 25% more today after 2 tiles, from any side, and nothing more at a target in cover', () => {
    const more = (x: number, ground: Terrain = 'plain') => {
      const s = plain({ advanced: ['facing'] });
      s.terrain[2][5] = ground;
      const at = { ...the(s, 'cav'), x: 4, y: 2, began: { x, y: 2 } };
      return chargeBonus(s, at, the(s, 'd'));
    };
    expect([more(1), more(2), more(3)]).toEqual([0.25, 0.25, 0]);
    expect([more(1, 'road'), more(1, 'woods'), more(1, 'house')]).toEqual([0.25, 0, 0]);
  });

  it('got nothing at the front of troops who stand and face it, however far it rode', () => {
    const s = plain();
    expect(ridesHome(s, from(s, 4, 2), the(s, 'd'))).toBe(false);
    expect(more(s, 4, 2)).toBe(1);
  });

  it(`does ${RIDE_BONUS * 100}% more from behind or at a side after ${RIDE_RUN} tiles, once the target has turned to somebody else`, () => {
    const s = plain();
    the(s, 'd').faced = true; // it has met its one attack of this turn
    expect(ridesHome(s, from(s, 5, 1), the(s, 'd'))).toBe(true); // 4 right and 1 up: at its side
    expect(more(s, 5, 1)).toBeCloseTo(1 + RIDE_BONUS, 1);
    expect(forecast(s, the(s, 'cav'), the(s, 'd'), { x: 5, y: 1 }).maxDamage).toBeGreaterThan(forecast(plain({ ...FACING, oldPivot: true }), the(s, 'cav'), { ...the(s, 'd') }, { x: 5, y: 1 }).maxDamage);
  });

  it('does it on a unit that is pinned, stunned or routed, from any side', () => {
    for (const how of ['pinned', 'shaken', 'stunned', 'routed'] as const) {
      const s = plain();
      the(s, 'd')[how] = true;
      expect(ridesHome(s, from(s, 4, 2), the(s, 'd')), how).toBe(true);
    }
  });

  it('is told in the log and in what the attack reports', () => {
    const s = plain();
    the(s, 'd').faced = true;
    const out = performAction(s, { unitId: 'cav', to: { x: 5, y: 1 }, then: 'attack', targetId: 'd' });
    expect(out.attack?.charge).toBe(true);
    expect(s.log.at(-1)).toContain('cav charges d');
  });

  it('needs the ride: not from 2 tiles, and not for men on foot or for fire that answers an attack', () => {
    const s = plain();
    the(s, 'd').faced = true;
    the(s, 'cav').began = { x: 5, y: 0 };
    expect(ridesHome(s, from(s, 5, 1), the(s, 'd'))).toBe(false);
    the(s, 'cav').began = { x: 1, y: 2 };
    expect(ridesHome(s, { ...the(s, 'foot'), began: { x: 0, y: 0 }, x: 5, y: 1 }, the(s, 'd'))).toBe(false);
    endTurn(s); // it is the other side's turn: the cavalry only answers
    expect(ridesHome(s, from(s, 5, 1), the(s, 'd'))).toBe(false);
  });

  it('counts from where the unit stood when its turn began, each turn anew', () => {
    const s = plain();
    expect(the(s, 'cav').began).toEqual({ x: 1, y: 2 });
    performAction(s, { unitId: 'cav', to: { x: 4, y: 0 }, then: 'wait' });
    endTurn(s);
    endTurn(s);
    expect(the(s, 'cav').began).toEqual({ x: 4, y: 0 });
  });
});
