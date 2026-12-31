// Gaines's Mill: Porter's corps cannot break. It was driven off Turkey Hill at sunset and crossed the river in order, so the hill decides the day.

import { describe, expect, it } from 'vitest';
import { checkVictory, createGame, neverBreaks, STANDARD_RULES } from '../src/engine/rules';
import { breakingPoint, why } from '../src/engine/why';
import { battleBefore } from '../src/replay';
import { findBattle } from '@setting/scenario/index';

const battle = () => findBattle('gaines-mill-1862')!;
const begin = (sc = battle()) => createGame({ ...sc, advanced: [...STANDARD_RULES] }, 7);

describe("Gaines's Mill", () => {
  it('has a Union army that cannot break, and says so', () => {
    const s = begin();
    expect(neverBreaks(s, 'union')).toBe(true);
    expect(neverBreaks(s, 'confederate')).toBe(false);
    expect(breakingPoint(s, 'union')).toBe('Will not break or rout');
    expect(why(s, null).join('\n')).toContain('Union army: 100% left, cannot break in this battle.');
    expect(battle().briefing.union.join(' ')).toContain('Your corps cannot break in this battle');
    expect(battle().briefing.confederate.join(' ')).toContain('The Union corps cannot break in this battle');
  });

  it('goes on with one Union brigade in ten left, while Turkey Hill is not captured', () => {
    const s = begin();
    for (const u of s.units) if (u.side === 'union') u.hp = 5;
    s.turn = 10;
    // the enemy has begun to take the hill, which is when an army that wins on time can break elsewhere
    s.objectives.find((o) => o.id === 'turkey')!.capturePoints = 100;
    checkVictory(s);
    expect(s.result).toBeNull();
  });

  it('is still lost by breaking in a replay or a saved battle from before 0.24.14', () => {
    const then = battleBefore(battle(), 39);
    expect(then.routThreshold).toEqual({ union: 0.2, confederate: 0.2 });
    const s = begin(then);
    for (const u of s.units) if (u.side === 'union') u.hp = 5;
    s.turn = 10;
    s.objectives.find((o) => o.id === 'turkey')!.capturePoints = 100;
    checkVictory(s);
    expect(s.result).toMatchObject({ winner: 'confederate', reason: 'rout' });
    expect(battleBefore(battle(), 40).routThreshold.union).toBe(0);
  });

  it('does not call an army in the fight to the last unit one that cannot break here', () => {
    const s = begin();
    s.scenario = { ...s.scenario, annihilation: { ordersEnd: 14 } };
    expect(neverBreaks(s, 'union')).toBe(false);
  });
});
