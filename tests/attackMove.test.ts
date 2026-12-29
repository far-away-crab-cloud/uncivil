// Attack move: a march that goes for the enemy on the way (engine/attackMove.ts).
import { expect, it } from 'vitest';
import { performAction } from '../src/engine/actions';
import { EAGER, engage, engageReach } from '../src/engine/attackMove';
import { attackRange } from '../src/engine/rules';
import { SIDES } from '../src/engine/sides';
import type { UnitSpec } from '../src/engine/types';
import { field, the, u } from './field';

const [WE, THEY] = SIDES;
const open = (w: number, h = 5) => Array.from({ length: h }, () => '.'.repeat(w));
const setOut = (map: string[], units: UnitSpec[]) => field(map, units, { advanced: [] });
const FAR = { x: 19, y: 2 };

it('takes no notice of an enemy farther off than its longest range and 2 tiles, along the way it goes this turn', () => {
  const s = setOut(open(20), [u('me', WE, 0, 2), u('foe', THEY, 19, 0)]);
  const me = the(s, 'me');
  expect(engageReach(s, me)).toBe(attackRange(s, me, me).max + EAGER);
  expect(engage(s, me, [FAR])).toBeNull();
});

it('attacks an enemy it can get at this turn', () => {
  const s = setOut(open(20), [u('me', WE, 0, 2), u('foe', THEY, 3, 1)]);
  const act = engage(s, the(s, 'me'), [FAR])!;
  expect(act).toMatchObject({ then: 'attack', targetId: 'foe' });
  expect(performAction(s, act).attack?.damage).toBeGreaterThan(0);
});

it('goes toward an enemy it cannot reach yet', () => {
  // he is near where this turn's march would end, and out of reach until the next
  const s = setOut(open(20, 9), [u('me', WE, 0, 4), u('foe', THEY, 5, 6)]);
  const me = the(s, 'me');
  const act = engage(s, me, [{ x: 19, y: 4 }]);
  expect(act).toMatchObject({ then: 'wait' });
  const off = (p: { x: number; y: number }) => Math.abs(p.x - 5) + Math.abs(p.y - 6);
  expect(off(act!.to)).toBeLessThan(off(me));
});

it('does not go a long way around for one on the other side of the water', () => {
  const s = setOut(['..........', '..........', 'wwwwwwwww.', '..........', '..........'], [u('me', WE, 0, 0), u('foe', THEY, 0, 4)]);
  const act = engage(s, the(s, 'me'), [{ x: 9, y: 0 }]);
  expect(act?.then === 'wait').toBe(false);
});

it('is not for those who cannot fight, and nobody runs after civilians', () => {
  const s = setOut(open(20), [u('w', WE, 0, 2, 'wagon'), u('me', WE, 0, 3), u('c', THEY, 2, 2, 'civilian'), u('foe', THEY, 19, 0)]);
  expect(engageReach(s, the(s, 'w'))).toBe(0);
  expect(engage(s, the(s, 'w'), [FAR])).toBeNull();
  expect(engage(s, the(s, 'me'), [FAR])).toBeNull();
});
