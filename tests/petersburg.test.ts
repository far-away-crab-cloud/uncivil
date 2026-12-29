// Petersburg: the ditch in front of the Dimmock Line.
import { expect, it } from 'vitest';
import { TERRAIN } from '../src/engine/data';
import { createGame, parseMap, reachableTiles, STANDARD_RULES } from '../src/engine/rules';
import { BATTLES } from '@setting/scenario/index';

const PETERSBURG = BATTLES.find((b) => b.id === 'petersburg-1864')!;
const ground = parseMap(PETERSBURG);
/** Each row's tile of the line, and the tile in front of it, to the east. */
const line = ground.map((row, y) => ({ y, wall: row.lastIndexOf('fort') })).filter((r) => r.wall >= 0);

it('the line has a ditch in front of it, everywhere but where a road or a railroad goes through', () => {
  expect(line.length).toBeGreaterThan(10);
  const gaps = line.filter((r) => ground[r.y][r.wall + 1] !== 'ditch');
  expect(gaps).toHaveLength(4); // as the orders of both sides say
  for (const g of gaps) expect(['road', 'rail'], `row ${g.y}`).toContain(ground[g.y][g.wall + 1]);
});

it('infantry beside the ditch gets a tile past the wall and no further that turn, and cavalry and guns go round by a gap', () => {
  const s = createGame({ ...PETERSBURG, advanced: [...STANDARD_RULES] }, 1);
  const row = line.find((r) => ground[r.y][r.wall + 1] === 'ditch' && ground[r.y][r.wall + 2] === 'plain' && !s.units.some((u) => u.y === r.y && Math.abs(u.x - r.wall) < 4))!;
  const from = { x: row.wall + 2, y: row.y };
  const reach = (type: 'infantry' | 'cavalry' | 'artillery') => {
    const u = { ...s.units.find((v) => v.side === 'union' && v.type === (type === 'artillery' ? 'infantry' : type))!, ...from, type };
    return [...reachableTiles({ ...s, units: [u] }, u).values()];
  };
  const foot = reach('infantry');
  expect(foot.some((t) => t.x === row.wall && t.y === row.y), 'through the ditch and onto the wall').toBe(true);
  expect(foot.some((t) => t.x < row.wall - 1), 'far past the wall in the same turn').toBe(false); // over open ground it would be 2 tiles past it
  for (const type of ['cavalry', 'artillery'] as const) {
    expect(TERRAIN.ditch.cost[type]).toBe(Infinity);
    expect(reach(type).some((t) => ground[t.y][t.x] === 'ditch')).toBe(false);
  }
});
