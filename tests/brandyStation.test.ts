// Brandy Station: Gregg's wing comes onto the map at the hour that puts it at Fleetwood Hill when it really came, and the two Confederate
// detachments that were sent to the hill apart from their brigades are units of their own.
import { describe, expect, it } from 'vitest';
import { canRout, createGame, endTurn, STANDARD_RULES } from '../src/engine/rules';
import type { GameState } from '../src/engine/types';
import { Player, Recorder, type Replay } from '../src/replay';
import { BRANDY_STATION_HISTORY } from '../src/scenario/brandystationHistory';
import { findBattle } from '../src/scenario/index';
import { start } from './playOut';

const battle = findBattle('brandy-station-1863')!;
const game = (): GameState => createGame({ ...battle, advanced: [...STANDARD_RULES] }, 1);
const has = (s: GameState, id: string) => s.units.some((u) => u.id === id);
/** To the start of a side's turn. */
const until = (s: GameState, turn: number, side: 'union' | 'confederate') => {
  while (s.turn < turn || s.active !== side) endTurn(s);
};

describe('Brandy Station', () => {
  it("brings Gregg's wing onto the map on turn 6 and Duffié's division on turn 7", () => {
    const s = game();
    until(s, 5, 'confederate');
    expect([has(s, 'u_wyndham'), has(s, 'u_cesnola')]).toEqual([false, false]);
    until(s, 6, 'union');
    expect([has(s, 'u_wyndham'), has(s, 'u_kilpatrick'), has(s, 'u_martin'), has(s, 'u_russell'), has(s, 'u_cesnola')]).toEqual([true, true, true, true, false]);
    until(s, 7, 'union');
    expect([has(s, 'u_cesnola'), has(s, 'u_igregg')]).toEqual([true, true]);
  });

  it('lets neither army break before the last of its men are up', () => {
    const s = game();
    expect([canRout(s, 'union'), canRout(s, 'confederate')]).toEqual([false, false]);
    until(s, 5, 'confederate'); // Munford is up
    expect([canRout(s, 'union'), canRout(s, 'confederate')]).toEqual([false, true]);
    until(s, 7, 'union'); // and Duffié
    expect(canRout(s, 'union')).toBe(true);
  });

  it('has the two Confederate detachments on the map from the start, each with the reason for its health', () => {
    const s = game();
    const of = (id: string) => battle.units.find((u) => u.id === id)!;
    expect(s.units.filter((u) => ['c_harman', 'c_young'].includes(u.id)).map((u) => [u.name, u.hp])).toEqual([
      ["12th Virginia and White's Battalion", 55],
      ["Cobb's Legion and 1st South Carolina", 55],
    ]);
    expect([of('c_harman').under, of('c_young').under]).toEqual(['a regiment and a battalion', 'only two regiments']);
    for (const id of ['c_harman', 'c_young']) expect(BRANDY_STATION_HISTORY.units[id]?.track.length, id).toBeGreaterThan(0);
  });

  it("keeps the computer's first lines where they stood in the morning: Buford by the ford, Jones by St. James Church", () => {
    const order = (id: string) => battle.units.find((u) => u.id === id)!.order;
    expect(order('u_davis')).toMatchObject({ kind: 'defend', x: 12, y: 2, untilTurn: 6, then: { kind: 'defend', x: 11, y: 7 } });
    expect(order('c_jones')).toMatchObject({ kind: 'defend', x: 12, y: 4, untilTurn: 5, then: { kind: 'defend', x: 11, y: 7 } });
  });

  it('tells both sides when the second Union column arrives', () => {
    expect(battle.briefing.union.join(' ')).toMatch(/Kelly's Ford, in the southeast, on turn 6.*on turn 7/);
    expect(battle.briefing.confederate.join(' ')).toMatch(/Kelly's Ford.*on turns 6 and 7/);
  });
});

describe('a replay of Brandy Station from before level 33', () => {
  const record = new Recorder(start(battle, 'standard', 1), { battle: battle.id, mode: 'watch', annihilation: false, advanced: [], build: 'test' }).finish(null, 1);
  const then = (fires: number) => new Player({ ...record, fires: fires as Replay['fires'] }).begin()!.scenario;

  it('is played as the battle was: no detachments, Gregg on turn 3, and only the Confederates waiting', () => {
    const [old, now] = [then(32), then(33)];
    expect([old.units.some((u) => u.id === 'c_harman'), now.units.some((u) => u.id === 'c_harman')]).toEqual([false, true]);
    expect(old.reinforcements.filter((r) => r.side === 'union').map((r) => r.turn)).toEqual([3, 4]);
    expect(now.reinforcements.filter((r) => r.side === 'union').map((r) => r.turn)).toEqual([6, 7]);
    expect(old.reinforcements.find((r) => r.side === 'confederate')!.turn).toBe(5);
    expect(old.noRoutWhileWaiting).toEqual(['confederate']);
    const jones = old.units.find((u) => u.id === 'c_jones')!;
    expect([jones.x, jones.y, jones.order]).toEqual([12, 3, { kind: 'attack' }]);
  });
});
