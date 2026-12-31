// How each kind of unit of this war sounds, what it stirs up, and a few lists of kinds that the screens show.
import type { Side } from '../sides';
import type { UnitType } from '../units';
import type { UnitLook } from '@core/ui/unitLook';

export const UNIT_LOOKS: Record<UnitType, UnitLook> = {
  yari: { strikes: 'clash' },
  yumi: { strikes: 'clash', far: 'arrows' },
  teppo: { strikes: 'clash', far: 'volley' },
  samurai: { strikes: 'clash' },
  kiba: { moves: 'gallop', strikes: 'ride', over: ['horses'], dust: 0.6 },
  hatamoto: { strikes: 'clash' },
  umajirushi: { strikes: 'clash' },
};

/** What is never heard in this war: no trains, and nobody throws rocks. */
export const NOT_HEARD: readonly string[] = ['train', 'rocks'];

export const COST_KINDS: readonly (readonly [string, UnitType])[] = [['foot', 'yari'], ['horse', 'kiba'], ['banner', 'umajirushi']];
export const COST_SHIP: UnitType | null = null;

/** The units on the small map that shows a Terrain style in the options: side, kind, and where. */
export const STYLE_SAMPLE: readonly [Side, UnitType, number, number][] = [
  ['unifier', 'yari', 5, 2],
  ['unifier', 'kiba', 4, 4],
  ['unifier', 'teppo', 8, 2],
  ['warlord', 'yari', 11, 4],
  ['warlord', 'samurai', 15, 4],
  ['warlord', 'yumi', 20, 1],
];
