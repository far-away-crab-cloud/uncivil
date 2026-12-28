// Chancellorsville: the Union army can break although it still holds the crossroads, and General Reynolds's First Corps, which
// General Hooker never used, is not on the map.

import { describe, expect, it } from 'vitest';
import { canRout, checkVictory, createGame, shielded, STANDARD_RULES } from '../src/engine/rules';
import { battleBefore } from '../src/replay';
import { COMMANDS } from '@setting/scenario/command';
import { findBattle } from '@setting/scenario/index';

const battle = () => findBattle('chancellorsville-1863')!;
/** The battle with everybody up and the Union at a tenth of its health. */
const wrecked = (sc = battle()) => {
  const s = createGame({ ...sc, advanced: [...STANDARD_RULES], reinforcements: [] }, 3);
  for (const u of s.units) if (u.side === 'union') u.hp = 10;
  s.turn = 12;
  return s;
};

describe('Chancellorsville', () => {
  it('has a Union army that breaks at its mark with Chancellorsville untouched, and both briefings say so', () => {
    const s = wrecked();
    expect(s.objectives[0]).toMatchObject({ name: 'Chancellorsville', owner: 'union', capturePoints: 20 });
    expect(shielded(s, 'union')).toBe(false);
    expect(canRout(s, 'union')).toBe(true);
    checkVictory(s);
    expect(s.result).toMatchObject({ winner: 'confederate', reason: 'rout' });
    const b = battle();
    expect(b.briefing.union.join(' ')).toContain('Holding Chancellorsville does not stop your army from breaking.');
    expect(b.briefing.confederate.join(' ')).toContain('The Union army can break while it still holds Chancellorsville');
  });

  it('gets no more Union men: the First Corps is north of the map, and the briefing says where', () => {
    const b = battle();
    expect(b.reinforcements.filter((r) => r.side === 'union')).toEqual([]);
    const ids = [...b.units, ...b.reinforcements.flatMap((r) => r.units)].map((u) => u.id);
    expect(ids).not.toContain('u_meredith');
    expect(ids).not.toContain('u_root');
    expect(JSON.stringify(COMMANDS[b.id])).not.toContain('u_meredith');
    expect(b.briefing.union.join(' ')).toContain('the First Corps of Maj. Gen. John Reynolds guards the roads to the river, north of the map.');
    expect(b.briefing.union.join(' ')).not.toContain('brings two brigades');
    // the orders of both sides are short enough to be read without scrolling: six paragraphs, and the line about the night
    expect(b.briefing.union).toHaveLength(6);
    expect(b.briefing.confederate).toHaveLength(6);
  });

  it('is as it was in a replay or a saved battle from before 0.24.20', () => {
    const then = battleBefore(battle(), 42);
    expect(then.breaksAnyway).toBeUndefined();
    const came = then.reinforcements.filter((r) => r.side === 'union');
    expect(came.map((r) => [r.turn, r.units.map((u) => u.id)])).toEqual([[9, ['u_meredith', 'u_root']]]);
    // they came last of all, so that the units of an old replay get the same numbers
    expect(then.reinforcements.at(-1)).toBe(came[0]);
    const s = wrecked(then);
    expect(shielded(s, 'union')).toBe(true);
    const now = battleBefore(battle(), 43);
    expect(now.breaksAnyway).toEqual(['union']);
    expect(now.reinforcements.some((r) => r.side === 'union')).toBe(false);
  });
});
