// What makes the computer think faster without changing what it thinks (src/engine/uniform.ts, `key` and `reachableTiles` in rules.ts).
import { describe, expect, it } from 'vitest';
import { nextAIAction } from '../src/engine/ai';
import { performAction } from '../src/engine/actions';
import { createGame, endTurn, key, reachableTiles } from '../src/engine/rules';
import { isStill, uniform } from '../src/engine/uniform';
import { arenaBattle, usualSetup } from '../src/war/arena';

const game = () => createGame(arenaBattle({ ...usualSetup(), seed: 3 }, 0), 5);
/** Some way into the battle, when units have lost fields again. */
const later = () => {
  const s = game();
  for (let i = 0; i < 60 && !s.result; i++) {
    const a = nextAIAction(s);
    if (!a || !performAction(s, a).ok) endTurn(s);
  }
  return s;
};

describe('a battle to think about', () => {
  it('has the same units, all with the same fields in the same order', () => {
    const s = later();
    const still = uniform(s);
    expect(still.units).toEqual(s.units);
    expect(JSON.parse(JSON.stringify(still.units))).toEqual(JSON.parse(JSON.stringify(s.units)));
    expect(new Set(still.units.map((u) => Object.keys(u).join())).size).toBe(1);
    expect(still.units.some((u) => s.units.includes(u))).toBe(false);
  });

  it('is made once, and is not the battle itself', () => {
    const s = game();
    const still = uniform(s);
    expect([isStill(s), isStill(still), uniform(still) === still]).toEqual([false, true, true]);
  });

  it('leaves the units as they are, and keeps what the commander made of them', () => {
    const s = later();
    const before = structuredClone(s.units);
    nextAIAction(s);
    expect(s.units).toEqual(before);
    expect(s.designs?.[s.active]?.turn).toBe(s.turn);
  });
});

describe('where a unit can go', () => {
  it('is the same when it is kept, and is worked out anew in the battle itself', () => {
    const s = later();
    const still = uniform(s);
    for (const [i, u] of s.units.entries()) {
      const reach = reachableTiles(still, still.units[i]);
      expect([...reach]).toEqual([...reachableTiles(s, u)]);
      expect(reachableTiles(still, still.units[i])).toBe(reach);
    }
    const [u] = s.units;
    const was = reachableTiles(s, u);
    u.pinned = true;
    expect(was.size).toBeGreaterThan(1);
    expect(reachableTiles(s, u).size).toBe(1);
  });
});

it('a tile has the same name whether it is on the map or not', () => {
  for (const [x, y] of [[0, 0], [3, 12], [127, 127], [128, 0], [0, 128], [-1, 4], [4, -1], [1.5, 2]]) for (let twice = 0; twice < 2; twice++) expect(key(x, y)).toBe(`${x},${y}`);
});
