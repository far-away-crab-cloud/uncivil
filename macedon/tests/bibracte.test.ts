// Bibracte, and Caesar's legionaries, whom it brings: what is their own. What every battle of these wars has to have is checked in the other tests.
import { expect, it } from 'vitest';
import { can } from '@core/engine/kinds';
import { hitOf, openHit } from '@core/engine/hits';
import { createGame, holdsAll, unitAt } from '@core/engine/rules';
import { UNIT_STATS } from '../src/units';
import { BIBRACTE, REAR_GUARD } from '../src/scenario/bibracte';

const taken = (id: string) => {
  const s = createGame(BIBRACTE, 1);
  for (const o of s.objectives) if (o.id === id) Object.assign(o, { owner: o.capturedBy, capturePoints: 0 });
  return holdsAll(s);
};

it('is won by the Romans at the wagons, and by the Helvetii at the baggage', () => {
  expect(taken('wagons')).toBe('macedon');
  expect(taken('baggage')).toBe('persia');
});

it('has six legions, the two new ones on the hilltop and greener than the four in front', () => {
  const s = createGame(BIBRACTE, 1);
  const cohorts = s.units.filter((u) => u.type === 'cohort');
  expect(new Set(cohorts.map((u) => u.name.split(' ')[0]))).toEqual(new Set(['Seventh', 'Eighth', 'Ninth', 'Tenth', 'Eleventh', 'Twelfth']));
  const green = cohorts.filter((u) => BIBRACTE.quality![u.id] < 0);
  expect(new Set(green.map((u) => u.name.split(' ')[0]))).toEqual(new Set(['Eleventh', 'Twelfth']));
  expect(Math.max(...green.map((u) => u.x))).toBeLessThan(Math.min(...cohorts.filter((u) => !green.includes(u)).map((u) => u.x)));
});

it('keeps it a secret that the Boii and the Tulingi are coming, at the end of the line where nobody has a shield', () => {
  const [rear] = BIBRACTE.reinforcements;
  expect(rear.secret).toBe(true);
  expect(rear.units.map((u) => u.id)).toEqual(REAR_GUARD);
  expect(rear.units.every((u) => u.y === BIBRACTE.height - 1)).toBe(true);
  const s = createGame(BIBRACTE, 1);
  for (const u of rear.units) expect(unitAt(s, u.x, u.y)).toBeFalsy();
});

it("arms Caesar's legionaries like the old ones, but against horsemen and not elephants", () => {
  expect(can('cohort', 'relieves')).toBe(true);
  expect(hitOf('cohort')!.far!.throws).toBe(2);
  expect(UNIT_STATS.cohort.nerve).toBeGreaterThan(UNIT_STATS.legion.nerve);
  expect(openHit('cohort', 'lancer', 4.5, {})).toBeGreaterThan(openHit('legion', 'lancer', 4.5, {}));
  expect(openHit('cohort', 'elephant', 4.5, {})).toBeLessThan(openHit('legion', 'elephant', 4.5, {}));
});
