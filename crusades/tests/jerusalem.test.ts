// Jerusalem, and what a siege of the Crusades is fought with: wall guards, miners and mangonels.
import { expect, it } from 'vitest';
import { performAction } from '@core/engine/actions';
import { TERRAIN } from '@core/engine/data';
import { createGame, holdsAll, terrainAt } from '@core/engine/rules';
import type { GameState } from '@core/engine/types';
import { BATTER, wallFull, wallLeft, workTiles } from '@core/engine/works';
import { JERUSALEM } from '../src/scenario/jerusalem';
import { UNIT_STATS, type UnitType } from '../src/units';

const unit = (s: GameState, id: string) => s.units.find((u) => u.id === id)!;

it('lets nobody but wall guards stand on a wall, and men on foot on a breach', () => {
  const on = (t: 'wall' | 'breach') => (Object.keys(UNIT_STATS) as UnitType[]).filter((k) => isFinite(TERRAIN[t].cost[k]));
  expect(on('wall')).toEqual(['wallguard']);
  expect(on('breach').sort()).toEqual(['bowman', 'crossbow', 'footknight', 'miner', 'spearman', 'wallguard']);
});

it('has miners who dig down a wall next to them, and get no farther with one that is not', () => {
  const s = createGame(JERUSALEM, 1);
  const u = unit(s, 's_miners1');
  expect(workTiles(s, u, { x: 14, y: 2 }, 'batter')).toEqual([]);
  expect(workTiles(s, u, { x: 15, y: 3 }, 'batter')).toEqual([{ x: 15, y: 4 }]);
  performAction(s, { unitId: u.id, to: { x: 15, y: 3 }, then: 'work', work: 'batter', at: { x: 15, y: 4 } });
  expect(wallLeft(s, { x: 15, y: 4 })).toBe(18 - BATTER);
  (s.works ??= []).push({ x: 15, y: 4, terrain: 'wall', was: 'wall', wall: 1 });
  Object.assign(u, { acted: false, moved: false });
  performAction(s, { unitId: u.id, to: { x: 15, y: 3 }, then: 'work', work: 'batter', at: { x: 15, y: 4 } });
  expect(terrainAt(s, 15, 4)).toBe('breach');
});

it('has mangonels that throw at a wall from a distance', () => {
  const s = createGame(JERUSALEM, 1);
  const tiles = workTiles(s, unit(s, 's_mangonel2'), { x: 15, y: 1 }, 'batter');
  expect(tiles).toContainEqual({ x: 15, y: 4 });
  // and the city's own never throws at the city's wall
  expect(workTiles(s, unit(s, 'c_mangonel'), { x: 11, y: 5 }, 'batter')).toEqual([]);
});

it('has a weaker wall at the northeast corner than anywhere else', () => {
  const s = createGame(JERUSALEM, 1);
  expect([wallFull(s, { x: 14, y: 4 }), wallFull(s, { x: 16, y: 6 }), wallFull(s, { x: 8, y: 4 })]).toEqual([18, 18, 30]);
});

it('is lost with the market', () => {
  const s = createGame(JERUSALEM, 1);
  Object.assign(s.objectives[0], { owner: 'ayyubid', capturePoints: 0 });
  expect(holdsAll(s)).toBe('ayyubid');
});
