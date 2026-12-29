import { expect, test } from 'vitest';
import { blockedShots, canFireAt, clearShot, createGame, inTheWay, OVER_WALLS, STANDARD_RULES, targetsFrom, terrainAt } from '../src/engine/rules';
import { TERRAIN, UNIT_STATS } from '@setting/units';
import { setTerrain } from '../src/engine/works';
import { MALVERN_HILL } from '@setting/scenario/malvernhill';
import { SEVEN_PINES } from '@setting/scenario/sevenpines';

const battle = () => {
  const s = createGame(MALVERN_HILL, 1);
  const put = (id: string, x: number, y: number) => Object.assign(s.units.find((u) => u.id === id)!, { x, y });
  s.units = s.units.filter((u) => ['u_tyler', 'u_howe', 'u_aroostook', 'c_gordon', 'c_tew'].includes(u.id));
  return { s, put };
};

test('a gun behind the crest is told which enemies the hill keeps it from hitting, and where the hill is', () => {
  const { s, put } = battle();
  const guns = put('u_tyler', 4, 10); // hills at 4,9 and 4,8 in front of it
  const near = put('c_gordon', 4, 7);
  put('c_tew', 12, 1); // out of range
  expect(targetsFrom(s, guns, guns)).toEqual([]);
  expect(blockedShots(s, guns, guns)).toEqual([{ target: near, by: [{ x: 4, y: 9 }] }]);
});

test('nothing is blocked with a clear shot, for a gun that has moved, for infantry, or for the ships', () => {
  const { s, put } = battle();
  const guns = put('u_tyler', 4, 8); // on the front edge of the hill
  const enemy = put('c_gordon', 4, 6);
  expect(targetsFrom(s, guns, guns)).toEqual([enemy]);
  expect(blockedShots(s, guns, guns)).toEqual([]);
  put('u_tyler', 4, 10);
  put('c_gordon', 4, 7);
  expect(blockedShots(s, { ...guns, moved: true }, guns)).toEqual([]);
  for (const id of ['u_howe', 'u_aroostook']) {
    const u = s.units.find((v) => v.id === id)!;
    expect(blockedShots(s, u, u), id).toEqual([]);
  }
});

test('round a corner, the cover on each way there is named', () => {
  const { s } = battle();
  expect(inTheWay(s, { x: 10, y: 10 }, { x: 9, y: 7 })).toEqual([{ x: 10, y: 9 }, { x: 9, y: 10 }]); // the one straight ahead first
  expect(inTheWay(s, { x: 11, y: 5 }, { x: 11, y: 3 })).toEqual([]); // up the road
});

// Seven Pines: the earthworks at 7,9, with open ground on both sides of them.
const sevenPines = (old = false) => {
  const s = createGame({ ...SEVEN_PINES, advanced: [...STANDARD_RULES], oldWalls: old || undefined }, 1);
  const put = (id: string, x: number, y: number) => Object.assign(s.units.find((u) => u.id === id)!, { x, y });
  s.units = s.units.filter((u) => ['u_bailey', 'u_naglee', 'c_garland'].includes(u.id));
  return { s, put };
};

test('guns fire over earthworks, trenches and fort walls, and rifles do not', () => {
  const { s, put } = sevenPines();
  expect([terrainAt(s, 6, 9), terrainAt(s, 7, 9), terrainAt(s, 8, 9)]).toEqual(['plain', 'fort', 'plain']);
  const guns = put('u_bailey', 8, 9);
  const enemy = put('c_garland', 6, 9); // straight behind the earthworks
  expect(targetsFrom(s, guns, guns)).toEqual([enemy]);
  expect(blockedShots(s, guns, guns)).toEqual([]);
  expect(OVER_WALLS).toEqual(['artillery', 'horse', 'ironclad', 'gunboat']);
  for (const type of OVER_WALLS) expect(clearShot(s, guns, enemy, { type }), type).toBe(true);
  for (const type of ['infantry', 'sharpshooter', 'dismounted'] as const) expect(clearShot(s, guns, enemy, { type }), type).toBe(false);
  expect(inTheWay(s, guns, enemy, { type: 'sharpshooter' })).toEqual([{ x: 7, y: 9 }]);
  // and the enemy's guns fire back over it
  expect(canFireAt(s, { ...enemy, type: 'artillery' }, enemy, guns)).toBe(true);
});

test('woods still stop a gun, and spiked logs and dug earthworks stop nothing', () => {
  const { s, put } = sevenPines();
  const guns = put('u_bailey', 8, 9);
  const enemy = put('c_garland', 6, 9);
  for (const [ground, clear] of [['woods', false], ['house', false], ['hill', false], ['mountain', false], ['boulders', false], ['rock', true], ['ravine', true], ['swamp', true], ['town', false], ['spikes', true], ['works', true]] as const) {
    setTerrain(s, { x: 7, y: 9 }, ground);
    expect(canFireAt(s, guns, guns, enemy), ground).toBe(clear);
    expect(clearShot(s, guns, enemy, { type: 'sharpshooter' }), `a rifle, ${ground}`).toBe(clear);
  }
});

test('in a replay from before guns fired over them, earthworks stop a gun as they did', () => {
  const { s, put } = sevenPines(true);
  const guns = put('u_bailey', 8, 9);
  const enemy = put('c_garland', 6, 9);
  expect(targetsFrom(s, guns, guns)).toEqual([]);
  expect(blockedShots(s, guns, guns)).toEqual([{ target: enemy, by: [{ x: 7, y: 9 }] }]);
});

test('only units on foot can cross a ravine or a swamp, and only the ravine is cover', () => {
  for (const ground of ['ravine', 'swamp'] as const) {
    const { cost } = TERRAIN[ground];
    for (const type of ['infantry', 'sharpshooter', 'dismounted', 'engineer'] as const) expect(cost[type], `${type}, ${ground}`).toBeLessThanOrEqual(UNIT_STATS[type].move);
    for (const type of ['cavalry', 'artillery', 'horse', 'wagon', 'ambulance'] as const) expect(cost[type], `${type}, ${ground}`).toBeGreaterThanOrEqual(99);
  }
  expect(TERRAIN.ravine.defense).toBeGreaterThan(0);
  expect(TERRAIN.swamp.defense).toBe(0);
});
