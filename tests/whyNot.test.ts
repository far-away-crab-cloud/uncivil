import { describe, expect, it } from 'vitest';
import { createGame } from '../src/engine/rules';
import type { UnitType } from '../src/engine/types';
import { BATTLES } from '@setting/scenario/index';
import { whyNot } from '../src/ui/whyNot';

const state = createGame(BATTLES.find((b) => b.id === 'antietam-1862')!, 1);
const one = (type: UnitType) => {
  const u = state.units.find((x) => x.type === type)!;
  return { ...u, x: 10, y: 6, moved: false };
};

describe('why a unit cannot attack an enemy', () => {
  it('says that guns are too close', () => {
    expect(whyNot(state, one('artillery'), { x: 10, y: 7 })).toBe('Too close to fire at');
  });

  it('says that guns cannot fire once they have moved, or if they are about to', () => {
    expect(whyNot(state, { ...one('artillery'), moved: true }, { x: 10, y: 8 })).toBe('Cannot fire after moving');
    expect(whyNot(state, one('artillery'), { x: 10, y: 8 }, { x: 10, y: 5 })).toBe('Cannot fire after moving');
  });

  it('says that the enemy is too far away, with how far the unit fires and how near it can get', () => {
    // guns fire from where they are
    expect(whyNot(state, one('artillery'), { x: 20, y: 6 })).toMatch(/^Out of reach: fires \d tiles, 10 away$/);
    // infantry can go nearer first, and still not near enough
    const said = whyNot(state, one('infantry'), { x: 18, y: 6 });
    expect(said).toMatch(/^Out of reach: fires 2 tiles, \d away at best$/);
    expect(Number(said.match(/(\d) away/)![1])).toBeGreaterThan(2);
    // with the place it goes to chosen, it is the distance from there
    expect(whyNot(state, one('infantry'), { x: 18, y: 6 }, { x: 12, y: 6 })).toBe('Out of reach: fires 2 tiles, 6 away');
  });

  it('says that some units never attack', () => {
    expect(whyNot(state, one('ambulance'), { x: 10, y: 7 })).toBe('This unit cannot attack');
    expect(whyNot(state, one('signal'), { x: 10, y: 7 })).toBe('This unit cannot attack');
  });
});
