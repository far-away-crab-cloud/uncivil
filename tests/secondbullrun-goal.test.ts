// Second Bull Run: the Union wins by saving its army. It wins when time runs out, if it still holds Henry Hill and has not broken,
// and it can break although Henry Hill is at 200/200: it spends the battle attacking the unfinished railroad.

import { describe, expect, it } from 'vitest';
import { canRout, checkVictory, createGame, endingOf, shielded, STANDARD_RULES } from '../src/engine/rules';
import { battleBefore } from '../src/replay';
import { findBattle } from '@setting/scenario/index';
import { PAPERS } from '@setting/scenario/papers';
import { frontPages } from '../src/ui/frontPages';

const battle = () => findBattle('second-bull-run-1862')!;
const begin = (sc = battle()) => createGame({ ...sc, advanced: [...STANDARD_RULES] }, 3);
/** The battle with everybody up and the Union at a tenth of its health. */
const wrecked = (sc = battle()) => {
  const s = begin({ ...sc, reinforcements: [] });
  for (const u of s.units) if (u.side === 'union') u.hp = 10;
  s.turn = 12;
  return s;
};

describe('Second Bull Run', () => {
  it('is won by the Union when time runs out, and both briefings say so', () => {
    const b = battle();
    expect(b.turnLimitWinner).toBe('union');
    expect(b.briefing.union.join(' ')).toContain('You also win if you still hold Henry Hill when turn 15 is over, and your army has not broken: it then marches away over the Stone Bridge in the night.');
    expect(b.briefing.confederate.join(' ')).toContain('fail to win within 15 turns');
    expect(b.briefing.confederate.join(' ')).not.toContain('hold the Deep Cut for 15 turns');
  });

  it('has a Union army that breaks at its mark with Henry Hill untouched', () => {
    const s = wrecked();
    expect(s.objectives.find((o) => o.id === 'henryhill')).toMatchObject({ owner: 'union', capturePoints: 200 });
    expect(shielded(s, 'union')).toBe(false);
    expect(canRout(s, 'union')).toBe(true);
    checkVictory(s);
    expect(s.result).toMatchObject({ winner: 'confederate', reason: 'rout' });
  });

  it('prints the paper of the army that got away for a win on time, and the other for a win outright', () => {
    const b = battle();
    const left = { union: 0.3, confederate: 0.4 };
    const onTime = frontPages(b, { winner: 'union', reason: 'turnLimit', turn: 15, left }, 'Continue');
    expect(onTime[0].headline).toBe('POPE SAVES HIS ARMY!');
    expect(onTime[0].text).toContain('After 15 turns of fighting, neither army could break the other.');
    // the real battle was a Confederate victory: the second page tells it
    expect(onTime[1].headline).toBe(PAPERS[b.id].history.headline);
    expect(frontPages(b, { winner: 'union', reason: 'objective', turn: 12, left }, 'Continue')[0].headline).toBe('POPE CATCHES JACKSON!');
    expect(frontPages(b, { winner: 'confederate', reason: 'rout', turn: 14, left }, 'Continue')[0].headline).toBe('LEE CRUSHES POPE!');
  });

  it('ends with words for the way it was won', () => {
    const s = begin();
    s.result = { winner: 'union', reason: 'turnLimit', detail: '' };
    expect(endingOf(s, 'union')[0].text).toContain('Henry Hill is still ours');
    s.result = { winner: 'union', reason: 'objective', detail: '' };
    expect(endingOf(s, 'union')[0].text).toContain('We have beaten Lee');
  });

  it('is won by the Confederates on time in a replay or a saved battle from before 0.24.15, with a Union army that cannot break there', () => {
    const then = battleBefore(battle(), 40);
    expect(then.turnLimitWinner).toBe('confederate');
    expect(then.breaksAnyway).toBeUndefined();
    const s = wrecked(then);
    checkVictory(s);
    expect(s.result?.reason).toBe('rout'); // the Confederates won on time then, so nothing kept the Union from breaking
    expect(battleBefore(battle(), 41).turnLimitWinner).toBe('union');
  });
});
