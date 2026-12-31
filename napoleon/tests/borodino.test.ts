// Borodino, 1812: the two earthworks, who stays away, and who comes late. The checks that every battle has to pass are in austerlitz.test.ts.
import { describe, expect, it } from 'vitest';
import { UNIT_STATS } from '@core/engine/data';
import { createGame, terrainAt } from '@core/engine/rules';
import { BORODINO } from '../src/scenario/borodino';

const french = [...BORODINO.units, ...BORODINO.reinforcements!.flatMap((r) => r.units)].filter((u) => u.side === 'france');

describe('Borodino', () => {
  it('asks the French for both earthworks, each with Russians in it', () => {
    const s = createGame(BORODINO, 1);
    expect(BORODINO.needsAll).toEqual(['france']);
    for (const o of s.objectives) {
      expect(terrainAt(s, o.x, o.y), o.name).toBe('fort');
      expect(s.units.find((u) => u.x === o.x && u.y === o.y)?.side, o.name).toBe('allies');
    }
    expect(BORODINO.turnLimitWinner).toBe('allies');
  });

  it('leaves the Guard behind, all but its guns', () => {
    const guard = french.filter((u) => /Guard/.test(u.name));
    expect(guard.map((u) => u.id)).toEqual(['f_guns5']);
    expect(UNIT_STATS[guard[0].type].guns).toBeTruthy();
    expect(french.some((u) => u.type === 'guardsman')).toBe(false);
  });

  it('brings the Russian reserve guns last of all', () => {
    const last = [...BORODINO.reinforcements!].sort((a, b) => b.turn - a.turn)[0];
    expect(last.units.map((u) => u.id)).toEqual(['a_guns4']);
  });
});
