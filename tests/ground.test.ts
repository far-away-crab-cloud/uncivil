// The ground is one thing in every war (src/engine/ground.ts): what it does, and the star of an open field that counts only against shots.

import { describe, expect, it } from 'vitest';
import { TERRAIN } from '../src/engine/data';
import { costFor, GROUND, groundBefore } from '../src/engine/ground';
import { isShooter } from '../src/engine/hits';
import { FOOT, kindsThat } from '../src/engine/kinds';
import { coverAt, coverFrom, createGame, groundAt } from '../src/engine/rules';
import type { Terrain } from '../src/engine/types';
import { BATTLES } from '@setting/scenario/index';
import { GAITS, GROUND_BEFORE, UNIT_STATS } from '@setting/units';

const kinds = Object.keys(GROUND) as Terrain[];
const on = (ground: Terrain, more = {}) => {
  const s = createGame({ ...BATTLES[0], ...more }, 1);
  s.terrain = s.terrain.map((row) => row.map(() => ground));
  return s;
};

describe('the ground', () => {
  it('has a name for every kind in this war, and a way to get about for every kind of unit', () => {
    for (const t of kinds) expect(TERRAIN[t].label, t).toBeTruthy();
    for (const type of Object.keys(UNIT_STATS)) expect(GAITS[type as keyof typeof GAITS], type).toBeTruthy();
  });

  it('does here what it does everywhere', () => {
    for (const t of kinds) {
      expect(TERRAIN[t].defense, t).toBe(GROUND[t].cover);
      for (const [type, gait] of Object.entries(GAITS)) expect(TERRAIN[t].cost[type as keyof typeof GAITS], `${type} on ${t}`).toBe(costFor(gait, t));
    }
  });

  it('gives the star of an open field against what is shot, and not hand to hand', () => {
    const [d, near, far] = [{ x: 5, y: 5 }, { type: FOOT, x: 6, y: 5 }, { type: FOOT, x: 7, y: 5 }];
    const stars = (ground: Terrain) => [near, far].map((a) => coverFrom(on(ground), a, d));
    expect(stars('plain')).toEqual([0, 1]);
    expect(stars('woods')).toEqual([2, 2]);
    expect(stars('road')).toEqual([0, 0]);
    // guns have nothing but shot, in the next tile too
    for (const type of kindsThat('battery').filter((k) => isShooter(k))) expect(coverFrom(on('plain'), { type, x: 6, y: 5 }, d), type).toBe(1);
  });

  it('is in an old replay what it was in this war then', () => {
    const changed = Object.keys(GROUND_BEFORE) as Terrain[];
    expect(changed.length).toBeGreaterThan(0);
    for (const t of changed) {
      const then = groundAt(on(t, { oldGround: true }), 3, 3);
      expect(then, t).toEqual(groundBefore(TERRAIN, GROUND_BEFORE)[t]);
      expect(then, t).not.toEqual(groundAt(on(t), 3, 3));
      expect(then.label, t).toBe(TERRAIN[t].label);
    }
    const field = on('plain', { oldGround: true });
    expect(coverFrom(field, { type: FOOT, x: 6, y: 5 }, { x: 5, y: 5 })).toBe(coverAt(field, 5, 5));
  });
});
