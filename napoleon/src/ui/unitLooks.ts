// How each kind of unit of these wars sounds, what it stirs up, and a few lists of kinds that the screens show.
import type { Side } from '../sides';
import type { UnitType } from '../units';
import type { UnitLook } from '@core/ui/unitLook';

export const UNIT_LOOKS: Record<UnitType, UnitLook> = {
  fusilier: { strikes: 'bayonet', far: 'volley' },
  voltigeur: { strikes: 'bayonet', far: 'volley' },
  guardsman: { strikes: 'bayonet', far: 'volley' },
  cuirassier: { moves: 'gallop', strikes: 'charge', dust: 0.65 },
  dragoon: { moves: 'gallop', strikes: 'charge', dust: 0.55 },
  footdragoon: { strikes: 'bayonet', far: 'volley' },
  hussar: { moves: 'gallop', strikes: 'charge', dust: 0.5 },
  cossack: { moves: 'gallop', strikes: 'charge', dust: 0.5 },
  fieldgun: { dust: 0.4, flash: 1 },
  horsegun: { strikes: 'gun', dust: 0.4 },
};

/** What is never heard in these wars: no trains, and nobody throws rocks. */
export const NOT_HEARD: readonly string[] = ['train', 'rocks'];

export const COST_KINDS: readonly (readonly [string, UnitType])[] = [['foot', 'fusilier'], ['horse', 'hussar'], ['guns', 'fieldgun']];
export const COST_SHIP: UnitType | null = null;

/** The units on the small map that shows a Terrain style in the options: side, kind, and where. */
export const STYLE_SAMPLE: readonly [Side, UnitType, number, number][] = [
  ['france', 'fusilier', 5, 2],
  ['france', 'cuirassier', 4, 4],
  ['france', 'fieldgun', 8, 2],
  ['allies', 'fusilier', 11, 4],
  ['allies', 'fieldgun', 15, 4],
  ['allies', 'cossack', 20, 1],
];
