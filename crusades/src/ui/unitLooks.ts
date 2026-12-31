// How each kind of unit of this war sounds, what it stirs up, and a few lists of kinds that the screens show.
import type { Side } from '../sides';
import type { UnitType } from '../units';
import type { UnitLook } from '@core/ui/unitLook';

export const UNIT_LOOKS: Record<UnitType, UnitLook> = {
  spearman: { strikes: 'clash' },
  crossbow: { strikes: 'clash', far: 'arrows' },
  bowman: { strikes: 'clash', far: 'arrows' },
  footknight: { strikes: 'clash' },
  knight: { moves: 'gallop', strikes: 'ride', over: ['horses'], dust: 0.65 },
  brother: { moves: 'gallop', strikes: 'ride', over: ['horses'], dust: 0.65 },
  mountedbow: { moves: 'gallop', strikes: 'ride', far: 'arrows', over: ['horses'], dust: 0.55 },
  mamluk: { moves: 'gallop', strikes: 'ride', far: 'arrows', over: ['horses'], dust: 0.6 },
  raider: { moves: 'gallop', strikes: 'ride', over: ['horses'], dust: 0.55 },
  standard: { strikes: 'clash', dust: 0.4 },
  wallguard: { strikes: 'clash', far: 'arrows' },
  miner: { strikes: 'clash' },
  mangonel: { strikes: 'stone' },
};

/** What is never heard in this war: no trains, and nobody throws rocks. */
export const NOT_HEARD: readonly string[] = ['train', 'rocks'];

export const COST_KINDS: readonly (readonly [string, UnitType])[] = [['foot', 'spearman'], ['horse', 'knight'], ['banner', 'standard']];
export const COST_SHIP: UnitType | null = null;

/** The units on the small map that shows a Terrain style in the options: side, kind, and where. */
export const STYLE_SAMPLE: readonly [Side, UnitType, number, number][] = [
  ['crusader', 'spearman', 5, 2],
  ['crusader', 'knight', 4, 4],
  ['crusader', 'crossbow', 8, 2],
  ['ayyubid', 'spearman', 11, 4],
  ['ayyubid', 'mamluk', 15, 4],
  ['ayyubid', 'mountedbow', 20, 1],
];
