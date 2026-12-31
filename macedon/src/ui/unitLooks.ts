// How each kind of unit of this war sounds, what it stirs up, and a few lists of kinds that the screens show.

import type { Side, UnitType } from '@core/engine/types';
import type { UnitLook } from '@core/ui/unitLook';

export const UNIT_LOOKS: Record<UnitType, UnitLook> = {
  pike: { strikes: 'clash' },
  guard: { strikes: 'clash' },
  hoplite: { strikes: 'clash' },
  levy: { strikes: 'clash' },
  lancer: { moves: 'gallop', strikes: 'ride', over: ['horses'], dust: 0.55 },
  trooper: { strikes: 'clash' },
  hero: { moves: 'gallop', strikes: 'ride', over: ['horses'], dust: 0.6 },
  lighthorse: { moves: 'gallop', strikes: 'ride', over: ['horses'], dust: 0.55 },
  horsearcher: { moves: 'gallop', strikes: 'ride', far: 'arrows', over: ['horses'], dust: 0.55 },
  javelin: { strikes: 'clash', far: 'arrows' },
  archer: { strikes: 'clash', far: 'arrows' },
  chariot: { moves: 'gallop', strikes: 'ride', over: ['horses'], dust: 0.7 },
  bowchariot: { moves: 'gallop', strikes: 'ride', far: 'arrows', over: ['horses'], dust: 0.7 },
  elephant: { strikes: 'clash', far: 'arrows', over: ['trumpet'], dust: 0.5 },
  galley: { strikes: 'clash' },
  ramship: { strikes: 'clash' },
  transport: { strikes: 'clash' },
  garrison: { strikes: 'clash', far: 'arrows' },
  engine: { strikes: 'stone' },
  legion: { strikes: 'clash', far: 'arrows' },
  cohort: { strikes: 'clash', far: 'arrows' },
  triarii: { strikes: 'clash' },
  warband: { strikes: 'clash' },
  slinger: { strikes: 'clash', far: 'arrows' },
};

/** What happens in other wars' battles and is never heard in this one (src/audio/soundList.ts): no trains, no shells, no guns beyond the hills, no thrown rocks, and a scroll is unrolled without a sound. */
export const NOT_HEARD: readonly string[] = ['train', 'shell', 'rocks', 'far', 'news'];

/** The kinds whose cost to cross a tile is shown when the tile is pointed at, each with its short word, and the kind that stands for the ships. */
export const COST_KINDS: readonly (readonly [string, UnitType])[] = [['foot', 'hoplite'], ['horse', 'lancer'], ['chariot', 'chariot']];
export const COST_SHIP: UnitType | null = 'galley';

/** The units on the small map that shows a Terrain style in the options: side, kind, and where. */
export const STYLE_SAMPLE: readonly [Side, UnitType, number, number][] = [
  ['macedon', 'pike', 5, 2],
  ['macedon', 'lancer', 4, 4],
  ['macedon', 'javelin', 8, 2],
  ['persia', 'levy', 11, 4],
  ['persia', 'chariot', 15, 4],
  ['persia', 'lancer', 20, 1],
];
/** The same by era, for a game that has several. */
export const notHeard = (_era: string | null): readonly string[] => NOT_HEARD;
