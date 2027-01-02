// What makes the computer think faster without changing what it thinks (src/engine/uniform.ts, `key` and `reachableTiles` in rules.ts).
import { describe, expect, it } from 'vitest';
import { distanceField, nextAIAction } from '../src/engine/ai';
import { performAction } from '../src/engine/actions';
import { createGame, endTurn, key, reachableTiles, terrainAt } from '../src/engine/rules';
import { TERRAIN } from '../src/engine/data';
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

describe('the way to a place', () => {
  it('costs what the ground does, step by step, and a goal off the map spoils nothing', () => {
    const s = game();
    const { width, height } = s.scenario;
    const [u] = s.units;
    const goal = { x: 3, y: 4 };
    const field = distanceField(s, u.type, [goal]);
    expect([field.get(key(3, 4)), field.size]).toEqual([0, width * height]);
    for (const [name, d] of field) {
      if (!d) continue;
      const [x, y] = name.split(',').map(Number);
      const next = Math.min(...[[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => field.get(key(x + dx, y + dy)) ?? Infinity));
      expect(d, name).toBe(next + TERRAIN[terrainAt(s, x, y)].cost[u.type]);
    }
    // the tile left of the map in one row is not the last of the row above it
    const off = distanceField(s, u.type, [goal, { x: -1, y: 5 }]);
    expect(off.get(key(width - 1, 4))).toBe(field.get(key(width - 1, 4)));
    expect([off.get(key(-1, 5)), off.get(key(0, 5))]).toEqual([0, Math.min(field.get(key(0, 5))!, TERRAIN[terrainAt(s, 0, 5)].cost[u.type])]);
  });
});
