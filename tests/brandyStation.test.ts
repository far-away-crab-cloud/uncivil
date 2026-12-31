// Brandy Station: Gregg's wing comes onto the map at the hour that puts it at Fleetwood Hill when it really came, and the two Confederate
// detachments that were sent to the hill apart from their brigades are units of their own.
import { describe, expect, it } from 'vitest';
import { checkVictory, createGame, endTurn, neverBreaks, STANDARD_RULES } from '../src/engine/rules';
import type { GameState } from '../src/engine/types';
import { Player, Recorder, type Replay } from '../src/replay';
import { BRANDY_STATION_HISTORY } from '@setting/scenario/brandystationHistory';
import { findBattle } from '@setting/scenario/index';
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

  it('lets neither army break, whatever it has lost: Fleetwood Hill at nightfall decides it', () => {
    const s = game();
    expect(battle.routThreshold).toEqual({ union: 0, confederate: 0 });
    until(s, 8, 'union'); // everybody is up
    for (const u of s.units) u.hp = Math.min(u.hp, 5);
    expect([neverBreaks(s, 'union'), neverBreaks(s, 'confederate')]).toEqual([true, true]);
    checkVictory(s);
    expect(s.result).toBeNull();
    for (const side of ['union', 'confederate'] as const) {
      expect(battle.briefing[side].join(' ')).toContain('Neither army can break in this battle, whatever it loses: only Fleetwood Hill decides it.');
      expect(battle.briefing[side].join(' ')).not.toContain('below 20%');
    }
  });

  it("starts six of the seven Union cavalry brigades at 80 health, smaller than Stuart's, and says so on their cards and in both briefings", () => {
    const all = [...battle.units, ...battle.reinforcements.flatMap((r) => r.units)];
    const cavalry = all.filter((u) => u.side === 'union' && u.type === 'cavalry');
    expect(cavalry.map((u) => [u.id, u.hp ?? 100])).toEqual([['u_davis', 80], ['u_devin', 80], ['u_whiting', 100], ['u_wyndham', 80], ['u_kilpatrick', 80], ['u_cesnola', 80], ['u_igregg', 80]]);
    for (const u of cavalry.filter((v) => v.hp === 80)) expect(u.under, u.id).toBe("smaller than Stuart's brigades");
    // Stuart's own are untouched
    expect(all.filter((u) => u.side === 'confederate' && u.type === 'cavalry' && !u.under).every((u) => (u.hp ?? 100) === 100)).toBe(true);
    expect(battle.briefing.union.join(' ')).toContain("Most of your cavalry brigades are smaller than General Stuart's: they start at 80 health.");
    expect(battle.briefing.confederate.join(' ')).toContain('Most of the Union cavalry brigades are smaller than yours: they start at 80 health.');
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

  it('from before level 44 has armies that break below 20%, and every Union cavalry brigade at full health', () => {
    const [old, now] = [then(43), then(44)];
    expect(old.routThreshold).toEqual({ union: 0.2, confederate: 0.2 });
    expect(old.noRoutWhileWaiting).toEqual(['union', 'confederate']);
    expect(now.routThreshold).toEqual({ union: 0, confederate: 0 });
    const davis = (sc: typeof old) => sc.units.find((u) => u.id === 'u_davis')!;
    expect([davis(old).hp ?? 100, davis(old).under, davis(now).hp]).toEqual([100, undefined, 80]);
    const wyndham = (sc: typeof old) => sc.reinforcements.flatMap((r) => r.units).find((u) => u.id === 'u_wyndham')!;
    expect([wyndham(old).hp ?? 100, wyndham(now).hp]).toEqual([100, 80]);
  });
});
