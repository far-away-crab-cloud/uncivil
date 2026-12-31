// Squares (Scenario.squares): in some battles the infantry of an army fights in squares, with a hedge of bayonets on every side. It has no side and no
// rear for anybody to get around to (hasRear in facing.ts), a charge does not go home on it, and horses will not come close. A square is a big target for guns.
// tests: tests/squares.test.ts

import { UNIT_STATS } from './data';
import { can } from './kinds';
import type { Side, Unit, UnitType } from './types';

/** How much less an attack on a square by men on horseback does. */
export const SQUARE_HORSE = 0.3;
/** How much more guns do to it. */
export const SQUARE_GUNS = 0.25;

/** Whether a kind can form one: men on foot who fight. */
const formsSquare = (type: UnitType): boolean => UNIT_STATS[type].canCapture && !can(type, 'rides') && !can(type, 'sails');

/** Whether a unit begins the battle in square, and stays in it. */
export const squareAtFirst = (squares: Side[] | undefined, spec: { side: Side; type: UnitType }): boolean => !!squares?.includes(spec.side) && formsSquare(spec.type);

/** Not once it has broken and runs. */
export const inSquare = (u: Pick<Unit, 'square' | 'routed'>): boolean => !!u.square && !u.routed;

/** What a hit on the unit is multiplied by for that. */
export const squareFactor = (attacker: Pick<Unit, 'type'>, defender: Unit): number =>
  !inSquare(defender) ? 1 : can(attacker.type, 'rides') ? 1 - SQUARE_HORSE : UNIT_STATS[attacker.type].guns ? 1 + SQUARE_GUNS : 1;
