// Who surrenders: a unit whose nerve fails, or that is routed, with nowhere to go and enemies on two sides of it.
import { describe, expect, it } from 'vitest';
import { divide, menLost, menTaken } from '../src/engine/casualties';
import { hasMorale, moraleForecast } from '../src/engine/morale';
import { attack, endTurn, getUnit } from '../src/engine/rules';
import { SIDES } from '../src/engine/sides';
import { attackWorth, outlook } from '../src/engine/targets';
import type { GameState, Scenario } from '../src/engine/types';
import { field, the, u } from './field';

const [us, them] = SIDES;
const RULE: Partial<Scenario> = { advanced: ['morale'], firstSide: us };
/** `d` in the corner of four tiles, with `a` beside it and somebody of `other` on its last way out. */
const corner = (hp: number, other = us, more: Partial<Scenario> = {}): GameState => field(['..', '..'], [u('a', us, 0, 0), u('b', other, 1, 1), u('d', them, 1, 0, 'infantry', hp)], { ...RULE, ...more });

/** The first of many lucks with which the attack on `d` breaks its nerve and leaves somebody alive to give up, or to stay. */
function broken(make: () => GameState): GameState & { got: NonNullable<ReturnType<typeof attack>['morale']>; lost: number } {
  for (let seed = 1; seed < 400; seed++) {
    const s = make();
    s.rngState = seed * 7919;
    const r = attack(s, the(s, 'a'), the(s, 'd'));
    if (r.morale && r.morale.result !== 'held') return Object.assign(s, { got: r.morale, lost: r.damage });
  }
  throw new Error('its nerve never failed');
}

describe('A unit that is hemmed in', () => {
  it('surrenders when its nerve fails, in good health or nearly broken', () => {
    for (const hp of [100, 30]) {
      const s = broken(() => corner(hp));
      expect(hasMorale(s)).toBe(true);
      expect(s.got.result, `${hp}`).toBe('surrendered');
      expect(getUnit(s, 'd')).toBeUndefined();
      expect(s.losses[them]).toMatchObject({ units: 1, hp });
      expect(s.log.at(-1)).toMatch(/surrenders$/);
    }
  });

  it('does not when only its own side is in the way, when it has a way out, or in a replay from before', () => {
    expect(broken(() => corner(100, them)).got.result).toBe('cornered');
    expect(broken(() => corner(100, us, { oldYield: true })).got.result).toBe('cornered');
    const open = broken(() => field(['...', '...'], [u('a', us, 0, 0), u('b', us, 1, 1), u('d', them, 1, 0)], RULE));
    expect(open.got.result).toBe('back');
  });

  it('surrenders at the start of its turn if it is routed and has nowhere to run', () => {
    const start = (other = us) => {
      const s = corner(25, other);
      the(s, 'd').routed = true;
      return { s, info: endTurn(s) };
    };
    const { s, info } = start();
    expect(info.gaveUp).toEqual([{ x: 1, y: 0 }]);
    expect(getUnit(s, 'd')).toBeUndefined();
    expect(start(them).info.gaveUp).toBeUndefined();
  });

  it('is what the forecast says, and what the computer would rather attack', () => {
    const [shut, open] = [corner(100), corner(100, us, { oldYield: true })];
    expect(moraleForecast(shut, the(shut, 'a'), the(shut, 'd'), 30, 40)?.as).toBe('surrendered');
    const worth = (s: GameState) => attackWorth(outlook(s, the(s, 'a')), the(s, 'd'), the(s, 'a')).worth;
    expect(worth(shut)).toBeGreaterThan(worth(open));
  });
});

it('Men who surrender are all counted, and all as captured', () => {
  const s = broken(() => corner(100));
  const taken = menTaken(s, them);
  expect(taken).toBeGreaterThan(0);
  expect(menLost(s, them)).toBeGreaterThan(taken);
  const [none, some] = [0, 100].map((t) => divide(s.scenario, them, 1000 + t, t)!);
  expect([some.killed, some.wounded, some.missing]).toEqual([none.killed, none.wounded, none.missing + 100]);
});
