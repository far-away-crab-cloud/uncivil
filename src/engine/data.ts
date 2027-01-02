import { BASE_DAMAGE, TERRAIN, UNIT_STATS } from '@setting/units';
import type { Trait } from './kinds';
import type { Terrain, UnitType } from './types';

// (the kinds of unit, what they do to each other and what ground costs them are the war's own)
export { BASE_DAMAGE, TERRAIN, UNIT_STATS };

export interface UnitStats {
  label: string;
  move: number;
  /** What it was in a replay from before 1.28.0 (Scenario.oldPace), if it was another. */
  moveBefore?: number;
  minRange: number;
  maxRange: number;
  /** The most it was in a replay from before HITS (Scenario.oldHits), for a kind that fires back: with more reach it would answer what it did not. */
  rangeBefore?: number;
  /** The most it was before version 78 of the rules (`fires` in src/replay.ts). */
  reachBefore?: number;
  /** Indirect units cannot move and fire in the same turn, and never counterattack. */
  indirect: boolean;
  /** Cannon: they reach a tile further from high ground, and look and sound like guns. */
  guns: boolean;
  canCapture: boolean;
  /** It could not before version 77 of the rules (`fires` in src/replay.ts). */
  tookNone?: true;
  /** Rough worth used by the AI when weighing trades. */
  value: number;
  /** How steady it is, 1 to 9: how many times in 10 it holds when it is hit hard, and fires back again (morale.ts). A ship has one for firing back only. 0: it makes no nerve checks. */
  nerve: number;
  /** What it can do that not every kind can (kinds.ts): the rules ask for this, never for a kind by its name. */
  can?: Trait[];
  /** The kind it becomes when it gets off its horses, and when it gets on them again. */
  afoot?: UnitType;
  mounted?: UnitType;
  description: string;
}


/** Strength (0-100) an ambulance brings back to a unit each time it tends the wounded, at most. */
export const AID_STRENGTH = 20;
/** An ambulance's supplies: what it can bring back in a battle, as a share of all the strength its side has brought to the field so far. */
export const AID_SHARE = 0.15;


export interface TerrainInfo {
  /** Mud that is a rice field: drawn as water with rows of seedlings, and a low bank around it. */
  paddy?: boolean;
  label: string;
  /** Stars of cover: each takes 10% off a hit. */
  defense: number;
  /** They count only against what is shot or thrown, and not hand to hand: open fields. */
  shots?: boolean;
  /** Movement cost by unit type; Infinity = impassable. */
  cost: Record<UnitType, number>;
  /**
   * Ground that is worse than no cover: a unit in it is hit 10% harder for each of these, by anyone who is not in such
   * ground too. Shown as a minus and as many skulls, where the stars would be.
   */
  trap?: number;
  /** What standing on it adds to a unit's Nerve when it is hit hard (engine/morale.ts): walls steady men, and here woods and hills do not. */
  steadies?: number;
  /** What it turns into when it burns down, for ground that can be set on fire (engine/wildfire.ts). */
  burns?: Terrain;
  /** What it is, for a kind of ground whose name does not say it. Shown when a tile of it is pointed at. */
  note?: string;
}

/** What standing in rifle pits adds to a unit's Nerve. It does not add to what the ground under them gives: the greater of the two counts. */
export const PITS_STEADY = 1;


/** Map legend used by scenario files. */
export const MAP_LEGEND: Record<string, Terrain> = {
  '.': 'plain',
  '=': 'road',
  '#': 'rail',
  f: 'woods',
  h: 'hill',
  '~': 'river',
  w: 'water',
  m: 'mines',
  c: 'chain',
  s: 'lane',
  W: 'fort',
  F: 'ford',
  d: 'ditch',
  x: 'wire',
  k: 'spikes',
  u: 'mud',
  R: 'rock',
  '^': 'mountain',
  D: 'boulders',
  v: 'ravine',
  S: 'swamp',
  M: 'wall',
  b: 'breach',
  r: 'corn',
  B: 'bridge',
  o: 'house',
  t: 'town',
  '*': 'objective',
};

/** How many stars of cover a mortar's shells ignore, coming down from above. */
export const PLUNGING = 2;

export const CAPTURE_POINTS = 200;
/** The capture points of a place that is untouched: the usual number, unless it has its own. */
export const wholeOf = (o: { whole?: number; unit?: string }): number => (o.unit ? FULL_HEALTH : o.whole ?? CAPTURE_POINTS);
/** The health of a whole unit. */
const FULL_HEALTH = 100;

/** How far a mortar boat throws its shells (Scenario.mortars). */
export const MORTAR_RANGE = { min: 3, max: 7 };

/** Strength lost by whoever stands on top of a mine, and right beside it, when it goes off (Scenario.mine). */
export const BLAST_DAMAGE = 90;
export const BLAST_EDGE_DAMAGE = 25;
/** Enemies this near to it are stunned. */
export const BLAST_REACH = 3;
/** How much harder a unit in this ground is hit by anyone who is not in a trap too: 0.3 is 30%. */
export const trapped = (t: Terrain): number => (TERRAIN[t].trap ?? 0) / 10;

/** The chance that a torpedo goes off under an enemy ship that stops over it. Most had been in the water too long. */
export const MINE_CHANCE = 0.2;
/** Strength lost to one. */
export const MINE_DAMAGE = 80;

/**
 * Global lethality knob. Lower = longer, grindier battles.
 * The quickest single lever for tuning how long a scenario lasts.
 */
export const DAMAGE_SCALE = 0.6;

/**
 * How much of the defender's pre-attack strength is used for its return fire.
 * 0 = classic first-strike (defender fires back with what survives).
 * 1 = fully simultaneous volleys. Civil War firefights were closer to 1, which
 * makes frontal attacks costly and artillery preparation matter.
 */
export const SIMULTANEOUS_FIRE = 1;
/** How much less fire from more than one tile away does at night (Scenario.nights). */
export const NIGHT_CUT = 0.4;

/** How much less a unit that gives ground takes from an attack on its front (givesTo in morale.ts). */
export const GIVE_CUT = 0.4;
