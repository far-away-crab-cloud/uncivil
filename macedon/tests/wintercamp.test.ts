// Cicero's winter camp: what is its own. What every battle of these wars has to have is checked in the other tests.
import { expect, it } from 'vitest';
import { attack, createGame, endTurn, terrainAt } from '@core/engine/rules';
import { canBurn, chanceOfFire } from '@core/engine/wildfire';
import { climateOf } from '../src/scenario/climate';
import { RELIEF, WINTER_CAMP } from '../src/scenario/wintercamp';

const game = (seed = 1) => createGame(WINTER_CAMP, seed);
const the = (s: ReturnType<typeof game>, id: string) => s.units.find((u) => u.id === id)!;

it('has a rampart all around the camp, and the ditch filled in once on each side', () => {
  const s = game();
  for (let x = 12; x <= 18; x++) for (const y of [4, 10]) expect(terrainAt(s, x, y), `${x},${y}`).toBe('fort');
  for (let y = 4; y <= 10; y++) for (const x of [12, 18]) expect(terrainAt(s, x, y), `${x},${y}`).toBe('fort');
  const ditch = [...[11, 19].flatMap((x) => [4, 5, 6, 7, 8, 9, 10].map((y) => [x, y])), ...[3, 11].flatMap((y) => [12, 13, 14, 15, 16, 17, 18].map((x) => [x, y]))];
  const open = ditch.filter(([x, y]) => terrainAt(s, x, y) !== 'ditch').map((p) => p.join());
  expect(open.sort()).toEqual(['11,7', '14,3', '16,11', '19,7']);
});

it('begins with a roof on fire, and none of the others can start one without hot clay', () => {
  // with the climate that the game gives it, and the strong wind that everybody speaks of
  expect(createGame({ ...WINTER_CAMP, climate: climateOf('lille', 11) }, 1).sky!.mph).toBeGreaterThanOrEqual(26);
  const s = game();
  expect(s.ablaze).toHaveLength(1);
  const man = { ...the(s, 'm_fourth'), x: 17, y: 4 };
  expect(canBurn(s, man)).toBe(false); // the rampart is earth
  expect(chanceOfFire(s, the(s, 'p_sling1'), man)).toBe(0.4);
  expect(chanceOfFire(s, the(s, 'p_nervii1'), man)).toBe(0);
  // at the gate in the top of the map there is no roof beside him
  expect(chanceOfFire(s, the(s, 'p_sling1'), { x: 15, y: 4 })).toBe(0);
});

it('sets the roof behind the man on fire, and not the man', () => {
  let lit = 0;
  for (let seed = 1; seed <= 60; seed++) {
    const s = game(seed);
    s.ablaze = [];
    const sling = the(s, 'p_sling2');
    Object.assign(sling, { x: 17, y: 2 });
    the(s, 'p_levaci').x = 21;
    the(s, 'p_levaci').y = 1;
    const at = attack(s, sling, the(s, 'm_fourth')).lit;
    if (!at) continue;
    lit++;
    expect(at).toEqual({ x: 17, y: 5 });
  }
  expect(lit).toBeGreaterThan(10);
  expect(lit).toBeLessThan(40);
});

it('brings Caesar up on the left, in time to matter', () => {
  const [relief] = WINTER_CAMP.reinforcements;
  expect(relief.turn).toBe(RELIEF);
  expect(RELIEF).toBeLessThan(WINTER_CAMP.turnLimit / 2 + 1);
  for (const u of relief.units) expect(u.x).toBeLessThanOrEqual(1);
});

it('lets the fire run from roof to roof', () => {
  let more = 0;
  for (let seed = 1; seed <= 20; seed++) {
    const s = game(seed);
    endTurn(s);
    endTurn(s);
    if ((s.ablaze?.length ?? 0) > 1) more++;
  }
  expect(more).toBeGreaterThan(3);
});
