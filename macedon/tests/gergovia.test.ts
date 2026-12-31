// Gergovia: what is its own. What every battle of these wars has to have is checked in the other tests.
import { expect, it } from 'vitest';
import { createGame, endTurn, manhattan, reachableTiles, terrainAt } from '@core/engine/rules';
import { errandFor } from '@core/engine/errand';
import { TERRAIN } from '../src/units';
import { AEDUI_COME, FOOLED, GERGOVIA, TO_THE_HILL } from '../src/scenario/gergovia';

const unit = (s: ReturnType<typeof createGame>, id: string) => s.units.find((u) => u.id === id)!;

it('has the Gauls march to the wrong hill, and nobody can call them back before turn 3', () => {
  const s = createGame(GERGOVIA, 1);
  for (const [id, to] of Object.entries(TO_THE_HILL)) {
    expect(['hill', 'plain'], id).toContain(terrainAt(s, to.x, to.y));
    expect(errandFor(s, unit(s, id)), id).toEqual(to);
  }
  const before = Object.keys(TO_THE_HILL).map((id) => manhattan(unit(s, id), TO_THE_HILL[id]));
  endTurn(s); // Rome's turn, then that of the Gauls, who march as it ends
  endTurn(s);
  const after = Object.keys(TO_THE_HILL).map((id) => manhattan(unit(s, id), TO_THE_HILL[id]));
  expect(after.reduce((a, b) => a + b)).toBeLessThan(before.reduce((a, b) => a + b));
  s.turn = FOOLED + 1;
  expect(Object.keys(TO_THE_HILL).some((id) => errandFor(s, unit(s, id)))).toBe(false);
});

it('has them run back to the town once the Romans are near it', () => {
  for (const u of GERGOVIA.units.filter((v) => v.id in TO_THE_HILL)) expect(u.order, u.name).toMatchObject({ kind: 'hold', reserveFor: 'town' });
});

it('leaves almost nobody in the town and the camps', () => {
  const home = GERGOVIA.units.filter((u) => u.side === 'persia' && !(u.id in TO_THE_HILL));
  expect(home.length).toBeLessThan(Object.keys(TO_THE_HILL).length / 2);
  expect(GERGOVIA.unready!.units).toEqual(['g_nitiobriges']);
});

it('has a stone wall that no horse crosses, and a town with two gates and one low place in its wall', () => {
  const s = createGame(GERGOVIA, 1);
  expect(terrainAt(s, 10, 7)).toBe('wire');
  expect(TERRAIN.wire.cost.lancer).toBeGreaterThan(9);
  for (const t of ['wire', 'breach'] as const) expect(TERRAIN[t].cost.cohort, t).toBeLessThan(9);
  expect(TERRAIN.wall.cost.cohort).toBeGreaterThan(9);
  const wall = GERGOVIA.map.flatMap((row, y) => [...row].map((_, x) => ({ x, y }))).filter((p) => (p.y === 3 && p.x >= 7 && p.x <= 18) || (p.y < 3 && (p.x === 7 || p.x === 18)));
  expect(wall.filter((p) => terrainAt(s, p.x, p.y) !== 'wall').map((p) => terrainAt(s, p.x, p.y)).sort()).toEqual(['breach', 'road', 'road']);
});

it('lets every Roman legion get to the objective, and its mules get about', () => {
  const s = createGame(GERGOVIA, 1);
  for (const u of s.units.filter((v) => v.side === 'macedon')) expect(reachableTiles(s, u).size, u.name).toBeGreaterThan(1);
});

it('brings the Aedui from the east, who are Gauls and on the Roman side', () => {
  const [aedui] = GERGOVIA.reinforcements;
  expect(aedui.turn).toBe(AEDUI_COME);
  expect(aedui.units.every((u) => u.side === 'macedon' && u.people === 'gaul' && u.x === GERGOVIA.width - 1)).toBe(true);
});
