// The Pyramids, 1798: squares, the guns that cannot be turned, and what each side has to hold. The checks that every battle has to pass are in austerlitz.test.ts.
import { describe, expect, it } from 'vitest';
import { createGame, STANDARD_RULES } from '@core/engine/rules';
import { sideIn } from '@core/engine/sides';
import { PYRAMIDS } from '../src/scenario/pyramids';

const game = () => createGame({ ...PYRAMIDS, advanced: [...STANDARD_RULES] }, 1);

describe('The Pyramids', () => {
  it('has all the French infantry in squares, and nobody else', () => {
    const s = game();
    expect(s.units.filter((u) => u.square).map((u) => u.id).sort()).toEqual(s.units.filter((u) => u.type === 'fusilier' && u.side === 'france').map((u) => u.id).sort());
  });

  it('calls the kinds of the beys what they were, and leaves the French alone', () => {
    expect(sideIn(PYRAMIDS, 'allies').name).toBe('Mamluk');
    for (const u of PYRAMIDS.units.filter((x) => x.side === 'allies')) expect(PYRAMIDS.kindNames!.allies![u.type], u.id).toBeTruthy();
    expect(PYRAMIDS.kindNames!.france).toBeUndefined();
  });

  it('leaves the guns of Embabeh where they are', () => {
    for (const u of PYRAMIDS.units.filter((x) => x.id.startsWith('a_guns'))) expect(u.order).toEqual({ kind: 'hold', radius: 0 });
  });

  it('asks the French for both villages before dark', () => {
    expect(PYRAMIDS.needsAll).toEqual(['france']);
    expect(PYRAMIDS.objectives.every((o) => o.owner === 'allies')).toBe(true);
    expect(PYRAMIDS.turnLimitWinner).toBe('allies');
  });
});
