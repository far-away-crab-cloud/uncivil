// Jaffa: a line on foot behind tent pegs, and horsemen who cannot get at it.
import { expect, it } from 'vitest';
import { createGame, endTurn, holdsAll, reachableTiles, terrainAt } from '@core/engine/rules';
import { JAFFA } from '../src/scenario/jaffa';

it('has tent pegs that no horse can cross, and men on foot can', () => {
  const s = createGame(JAFFA, 1);
  const pegs = JAFFA.map.flatMap((row, y) => [...row].flatMap((c, x) => (c === 'x' ? [{ x, y }] : [])));
  expect(pegs.length).toBeGreaterThan(4);
  const reaches = (id: string) => {
    const u = s.units.find((v) => v.id === id)!;
    Object.assign(u, { x: 13, y: 7 });
    return [...reachableTiles(s, u).values()].some((p) => terrainAt(s, p.x, p.y) === 'wire');
  };
  s.units = s.units.filter((u) => ['s_mamluks1', 's_kurds2'].includes(u.id));
  expect(reaches('s_mamluks1')).toBe(false);
  s.units = s.units.filter((u) => u.id === 's_kurds2');
  expect(reaches('s_kurds2')).toBe(true);
});

it('brings the crews of the galleys back on turn 5', () => {
  const s = createGame(JAFFA, 1);
  const crews = () => s.units.filter((u) => u.id.startsWith('c_sailors')).length;
  while (s.turn < 5) {
    expect(crews()).toBe(0);
    endTurn(s);
  }
  while (s.active !== 'crusader') endTurn(s);
  expect(crews()).toBe(2);
});

it('is lost with the camp, and with the gate', () => {
  for (const id of ['camp', 'gate']) {
    const s = createGame(JAFFA, 1);
    Object.assign(s.objectives.find((o) => o.id === id)!, { owner: 'ayyubid', capturePoints: 0 });
    expect(holdsAll(s), id).toBe('ayyubid');
  }
});
