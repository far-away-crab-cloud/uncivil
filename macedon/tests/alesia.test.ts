// Alesia: what is its own. What every battle of these wars has to have is checked in the other tests.
import { expect, it } from 'vitest';
import { createGame, isSecret, reachableTiles, terrainAt } from '@core/engine/rules';
import type { Point } from '@core/engine/types';
import { TERRAIN } from '../src/units';
import { ALESIA, HORSEMEN, OVER_THE_HILL } from '../src/scenario/alesia';

const game = () => createGame(ALESIA, 1);
const unit = (id: string) => ALESIA.units.find((u) => u.id === id)!;
/** Every tile that this kind of unit could ever walk to from there, with nobody in the way, and not over the ground in `shut`. */
function walk(from: Point, kind: 'warband' | 'lancer', shut: string[] = []): Set<string> {
  const s = game();
  const seen = new Set([`${from.x},${from.y}`]);
  const open = [from];
  while (open.length) {
    const p = open.pop()!;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const [x, y] = [p.x + dx, p.y + dy];
      if (x < 0 || y < 0 || x >= ALESIA.width || y >= ALESIA.height || seen.has(`${x},${y}`)) continue;
      const t = terrainAt(s, x, y);
      if (shut.includes(t) || TERRAIN[t].cost[kind] > 9) continue;
      seen.add(`${x},${y}`);
      open.push({ x, y });
    }
  }
  return seen;
}

it('has two rings without a hole in them', () => {
  const between = { x: 7, y: 8 };
  const strip = walk(between, 'warband', ['fort']);
  expect(strip.has('0,8')).toBe(false);
  expect(strip.has('12,8')).toBe(false);
  expect(strip.has('8,2')).toBe(true);
  expect(strip.has('20,13')).toBe(true);
});

it('lets horses in from the plain by the gate only, and out of the town where the ditch is filled in', () => {
  expect(walk({ x: 0, y: 8 }, 'lancer', ['hill', 'woods']).has('7,8')).toBe(true);
  expect(walk({ x: 0, y: 8 }, 'lancer', ['hill', 'woods', 'road']).has('7,8')).toBe(false);
  expect(terrainAt(game(), 5, 8)).toBe('fort');
  expect(walk({ x: 14, y: 8 }, 'lancer').has('7,8')).toBe(true);
  expect(walk({ x: 14, y: 8 }, 'lancer', ['road']).has('7,8')).toBe(false);
});

it('has stakes and a ditch before the works in the plain, and none under the hill', () => {
  const s = game();
  for (const y of [5, 6, 7, 9, 10, 11, 12, 13, 14]) expect([2, 3, 4, 5].map((x) => terrainAt(s, x, y)), `row ${y}`).toEqual(['spikes', 'spikes', 'ditch', 'fort']);
  for (const y of [2, 3]) expect([terrainAt(s, 5, y), terrainAt(s, 6, y)]).toEqual(['hill', 'fort']);
});

it('keeps both surprises from the other side until they come', () => {
  const s = game();
  const [cousin, horse] = ALESIA.reinforcements;
  expect([cousin.turn, horse.turn]).toEqual([OVER_THE_HILL, HORSEMEN]);
  expect(isSecret(s, cousin, 'macedon')).toBe(true);
  expect(isSecret(s, cousin, 'persia')).toBe(false);
  expect(isSecret(s, horse, 'persia')).toBe(true);
});

it('brings them all to ground that they can stand on and march from', () => {
  const s = game();
  for (const r of ALESIA.reinforcements) for (const u of r.units) expect(TERRAIN[terrainAt(s, u.x, u.y)].cost[u.type], u.name).toBeLessThan(9);
  for (const u of s.units.filter((v) => v.id.startsWith('g_'))) expect(reachableTiles(s, u).size, u.name).toBeGreaterThan(0);
});

it('leaves two commands between the lines with nothing to hold but the camp when it is attacked', () => {
  for (const id of ['m_labienus', 'm_fabius']) expect(unit(id).order, id).toMatchObject({ kind: 'hold', reserveFor: 'camp' });
});
