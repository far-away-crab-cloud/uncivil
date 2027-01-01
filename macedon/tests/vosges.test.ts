// Caesar against Ariovistus: what is its own. What every battle of these wars has to have is checked in the other tests.
import { expect, it } from 'vitest';
import { createGame, terrainAt } from '@core/engine/rules';
import { PEOPLES } from '../src/ui/armySets';
import { THIRD_LINE, VOSGES } from '../src/scenario/vosges';

const game = () => createGame(VOSGES, 1);

it('draws the Germans as Germans, and has a row for them on the sheet', () => {
  expect(PEOPLES).toContain('german');
  for (const u of game().units) expect(u.people, u.name).toBe(u.side === 'persia' ? 'german' : 'caesar');
});

it('has the wagons behind the whole line of the Germans, so that nobody can run', () => {
  const s = game();
  for (let y = 2; y <= 12; y++) expect(terrainAt(s, 20, y) === 'fort' || terrainAt(s, 19, y) === 'fort', `row ${y}`).toBe(true);
  for (const u of s.units.filter((u) => u.side === 'persia')) expect(u.x, u.name).toBeLessThan(20);
});

it('leaves the small camp open at the front, on the road that it is there for', () => {
  const s = game();
  const camp = VOSGES.objectives.find((o) => o.id === 'smallcamp')!;
  expect(terrainAt(s, 4, camp.y)).toBe('plain');
  for (let x = 0; x <= 4; x++) for (const y of [camp.y - 1, camp.y + 1]) expect(terrainAt(s, x, y), `${x},${y}`).toBe('ditch');
});

it('gives the third line to young Crassus, behind the other two', () => {
  const s = game();
  const crassus = VOSGES.characters.find((c) => c.id === 'publius-crassus')!;
  const front = s.units.filter((u) => u.type === 'cohort' && u.side === 'macedon' && !THIRD_LINE.includes(u.id) && u.id !== 'm_guard');
  for (const id of THIRD_LINE) {
    expect(crassus.units).toContain(id);
    expect(s.units.find((u) => u.id === id)!.x).toBeLessThan(Math.min(...front.map((u) => u.x)));
  }
});

it('runs out of daylight for Caesar, not for Ariovistus', () => expect(VOSGES.turnLimitWinner).toBe('persia'));
