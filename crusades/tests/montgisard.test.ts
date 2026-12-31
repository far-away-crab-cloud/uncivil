// Montgisard: Saladin's flight ends it, and his wings are caught while they change places.
import { expect, it } from 'vitest';
import { createGame, holdsAll } from '@core/engine/rules';
import { MONTGISARD } from '../src/scenario/montgisard';
import { UNIT_STATS, type UnitType } from '../src/units';

it('is won by the Crusaders with the hill, and by Saladin with the road back to Ascalon', () => {
  for (const [id, owner] of [['hill', 'crusader'], ['road', 'ayyubid']]) {
    const s = createGame(MONTGISARD, 1);
    Object.assign(s.objectives.find((o) => o.id === id)!, { owner, capturePoints: 0 });
    expect(holdsAll(s), id).toBe(owner);
  }
});

it('turns on the unit that Saladin leads himself, who is on the field from the start', () => {
  const guard = MONTGISARD.units.find((u) => u.id === MONTGISARD.heart!.ayyubid!.unit);
  expect(guard?.leader).toBe('Saladin');
  expect(MONTGISARD.heart!.crusader).toBeUndefined();
});

it('catches horsemen who are not ready on turn 1, and gives the knights room for a charge at them', () => {
  const caught = MONTGISARD.units.filter((u) => MONTGISARD.unready!.units.includes(u.id));
  expect(caught).toHaveLength(MONTGISARD.unready!.units.length);
  const knights = MONTGISARD.units.filter((u) => u.type === 'knight' || u.type === 'brother');
  for (const k of knights) for (const u of caught) expect(Math.abs(k.x - u.x) + Math.abs(k.y - u.y), `${k.id} and ${u.id}`).toBeGreaterThan(2);
  const reach = (k: (typeof knights)[number]) => caught.some((u) => Math.abs(k.x - u.x) + Math.abs(k.y - u.y) <= UNIT_STATS[k.type as UnitType].move + 1);
  expect(knights.filter(reach).length).toBeGreaterThanOrEqual(5);
});
