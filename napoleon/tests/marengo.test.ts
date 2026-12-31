// Marengo, 1800: the brook, who comes when, and what each side has to hold. The checks that every battle has to pass are in austerlitz.test.ts.
import { describe, expect, it } from 'vitest';
import { UNIT_STATS } from '@core/engine/data';
import { MARENGO } from '../src/scenario/marengo';

const all = [...MARENGO.units, ...MARENGO.reinforcements!.flatMap((r) => r.units)];

describe('Marengo', () => {
  it('can be got at only by a bridge and two fords: the brook has no other gap', () => {
    // one crossing of the Fontanone at most in a row, and none of its rows without water
    const rows = MARENGO.map.map((row) => row.slice(3, 9));
    for (const [y, row] of rows.entries()) expect(row, `row ${y}`).toMatch(/[~FB]/);
    expect(rows.join('').match(/[FB]/g)).toHaveLength(3);
  });

  it('brings the Guard, and Desaix last of all', () => {
    const french = MARENGO.reinforcements!.filter((r) => r.side === 'france');
    expect(french.map((r) => r.eventId)).toEqual(['consul_comes', 'desaix_comes']);
    expect(Math.max(...MARENGO.reinforcements!.map((r) => r.turn))).toBe(french[1].turn);
  });

  it('gives the Austrians many more guns', () => {
    const guns = (side: string) => all.filter((u) => u.side === side && UNIT_STATS[u.type].guns).length;
    expect(guns('allies')).toBeGreaterThan(guns('france') * 2);
  });

  it('asks the Austrians for Marengo and San Giuliano, before dark', () => {
    expect(MARENGO.needsAll).toEqual(['allies']);
    expect(MARENGO.objectives.map((o) => o.name)).toEqual(['Marengo', 'San Giuliano']);
    expect(MARENGO.turnLimitWinner).toBe('france');
  });
});
