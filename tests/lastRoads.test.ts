// The last two battles of Lee's army can be won by getting men away: seven units at Sailor's Creek, and at Appomattox Court House six by the
// Lynchburg Road, as most of Fitz Lee's cavalry really did, and two more.
import { describe, expect, it } from 'vitest';
import { awayCount, createGame, escape, leavesMap, mayLeave, STANDARD_RULES } from '../src/engine/rules';
import type { GameState } from '../src/engine/types';
import { Player, Recorder, type Replay } from '../src/replay';
import { findBattle } from '@setting/scenario/index';
import { start } from './playOut';

const game = (id: string): GameState => createGame({ ...findBattle(id)!, advanced: [...STANDARD_RULES] }, 1);
const leave = (s: GameState, n: number) => {
  for (const u of s.units.filter((v) => v.side === 'confederate').slice(0, n)) escape(s, u);
};

describe('Appomattox Court House', () => {
  it('is won by the Confederates when six of their units have left by the Lynchburg Road, and not by five', () => {
    const s = game('appomattox-1865');
    leave(s, 5);
    expect([awayCount(s), s.result]).toEqual([5, null]);
    leave(s, 1);
    expect(s.result).toMatchObject({ winner: 'confederate', reason: 'objective', detail: "Part of Lee's army got away." });
  });

  it('lets a unit leave on the west edge within two tiles of the road, and nowhere else', () => {
    const s = game('appomattox-1865');
    const cox = s.units.find((u) => u.id === 'c_cox')!;
    expect(mayLeave(s, cox)).toBe(true);
    const leaves = (x: number, y: number) => leavesMap(s, { ...cox, x, y });
    expect([7, 9, 11].map((y) => leaves(0, y))).toEqual([true, true, true]);
    expect([leaves(0, 6), leaves(0, 12), leaves(1, 9)]).toEqual([false, false, false]);
  });

  it('still goes to the Union when the turns run out with the crossroads held and too few away', () => {
    const s = game('appomattox-1865');
    expect([s.scenario.turnLimitWinner, s.objectives.map((o) => [o.name, o.owner])]).toEqual(['union', [['the crossroads', 'union']]]);
    expect(findBattle('appomattox-1865')!.briefing.confederate.join(' ')).toMatch(/six of your units leave by the Lynchburg Road before the end of turn 9/);
    expect(findBattle('appomattox-1865')!.briefing.union.join(' ')).toMatch(/six of their units leave by the Lynchburg Road/);
  });
});

describe("Sailor's Creek", () => {
  it('is won by the Confederates when seven units have left by the west edge, and not by six', () => {
    const s = game('sailors-creek-1865');
    leave(s, 6);
    expect(s.result).toBeNull();
    leave(s, 1);
    expect(s.result).toMatchObject({ winner: 'confederate', reason: 'objective' });
    const told = findBattle('sailors-creek-1865')!.briefing;
    expect(told.confederate.join(' ')).toMatch(/any seven of your units/);
    expect(told.union.join(' ')).toMatch(/no more than six Confederate units/);
  });
});

describe('a replay of the last two battles from before 0.20.2', () => {
  const record = (id: string) => new Recorder(start(findBattle(id)!, 'standard', 1), { battle: id, mode: 'watch', annihilation: false, advanced: [], build: 'test' }).finish(null, 1);
  const then = (id: string, fires: number) => new Player({ ...record(id), fires: fires as Replay['fires'] }).begin()!.scenario.exit;

  it('has eight to get away at Sailor\'s Creek and then six, and no way out at Appomattox and then five', () => {
    expect([25, 26, 48, 49].map((level) => then('sailors-creek-1865', level)?.need)).toEqual([8, 6, 6, 7]);
    expect([then('appomattox-1865', 25), then('appomattox-1865', 26)?.need, then('appomattox-1865', 47)?.need, then('appomattox-1865', 48)?.need]).toEqual([undefined, 5, 5, 6]);
  });
});
