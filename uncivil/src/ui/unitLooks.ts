// How each kind of unit of this war sounds, what it stirs up, and a few lists of kinds that the screens show.

import type { Side, UnitType } from '@core/engine/types';
import type { UnitLook } from '@core/ui/unitLook';

export const UNIT_LOOKS: Record<UnitType, UnitLook> = {
  infantry: { strikes: 'bayonet', far: 'volley' },
  cavalry: { moves: 'gallop', strikes: 'charge', dust: 0.55 },
  dismounted: { strikes: 'bayonet', far: 'volley', borrows: 'infantry' },
  artillery: { dust: 0.4, flash: 1 },
  // light guns, fired straight at the target
  horse: { strikes: 'gun', dust: 0.4, borrows: 'artillery' },
  mortar: { dust: 0.4, flash: 1 },
  // one aimed shot
  sharpshooter: { strikes: 'bayonet', far: 'shot', flash: 0.55, borrows: 'infantry' },
  civilian: { dust: 0.4 },
  wagon: { dust: 0.4 },
  engineer: { strikes: 'bayonet', far: 'volley', borrows: 'infantry' },
  signal: { borrows: 'infantry' },
  ambulance: { dust: 0.4, borrows: 'wagon' },
  ordnance: { dust: 0.4, borrows: 'wagon' },
  ironclad: { moves: 'steamer' },
  gunboat: { moves: 'steamer' },
};

/** What happens in other wars' battles and is never heard in this one (src/audio/soundList.ts): nothing. */
export const NOT_HEARD: readonly string[] = [];

/** The kinds whose cost to cross a tile is shown when the tile is pointed at, each with its short word, and the ship that stands for all ships. */
export const COST_KINDS: readonly (readonly [string, UnitType])[] = [['inf', 'infantry'], ['cav', 'cavalry'], ['art', 'artillery']];
export const COST_SHIP: UnitType = 'gunboat';

/** The units on the small map that shows a Terrain style in the options: side, kind, and where. */
export const STYLE_SAMPLE: readonly [Side, UnitType, number, number][] = [
  ['confederate', 'infantry', 5, 2],
  ['confederate', 'cavalry', 4, 4],
  ['confederate', 'artillery', 8, 2],
  ['union', 'infantry', 11, 4],
  ['union', 'artillery', 15, 4],
  ['union', 'infantry', 20, 1],
];
/** The same by era, for a game that has several. */
export const notHeard = (_era: string | null): readonly string[] => NOT_HEARD;
