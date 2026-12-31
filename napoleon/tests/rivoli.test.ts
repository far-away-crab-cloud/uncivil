// Rivoli, 1797: who comes when, and what each side has to hold. The checks that every battle has to pass are in austerlitz.test.ts.
import { describe, expect, it } from 'vitest';
import { createGame, STANDARD_RULES } from '@core/engine/rules';
import { sideIn } from '@core/engine/sides';
import { RIVOLI } from '../src/scenario/rivoli';

const game = () => createGame({ ...RIVOLI, advanced: [...STANDARD_RULES] }, 1);

describe('Rivoli', () => {
  it('has the French first, against an army that is called Austrian and not Allied', () => {
    expect(game().active).toBe('france');
    expect(sideIn(RIVOLI, 'allies').name).toBe('Austrian');
    expect(sideIn(RIVOLI, 'allies').people).toBe('austria');
  });

  it('brings Masséna, then Lusignan behind the French, then Rey behind him', () => {
    expect(RIVOLI.reinforcements!.map((r) => [r.eventId, r.side])).toEqual([['massena_comes', 'france'], ['lusignan_comes', 'allies'], ['rey_comes', 'france']]);
    const turns = RIVOLI.reinforcements!.map((r) => r.turn);
    expect([...turns].sort((a, b) => a - b)).toEqual(turns);
    expect(turns.at(-1)!).toBeLessThan(RIVOLI.turnLimit!);
  });

  it('asks the Austrians for both places, and gives the French the day if they do not have them by dark', () => {
    expect(RIVOLI.needsAll).toEqual(['allies']);
    expect(RIVOLI.objectives.every((o) => o.owner === 'france')).toBe(true);
    expect(RIVOLI.turnLimitWinner).toBe('france');
  });

  it('has a gorge that is walled in by cliffs except at Osteria', () => {
    const road = (y: number) => RIVOLI.map[y][15];
    for (let y = 0; y < 8; y++) expect(road(y), `row ${y}`).toBe('R');
    expect(road(8)).toBe('*');
  });
});
