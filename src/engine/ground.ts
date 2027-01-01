// What the ground does, in every war alike: the cover it gives, what it costs to cross, what it does to whoever is caught in it. A war says
// only what it calls each kind and how it looks (LOOKS in its units.ts), and how each of its units gets about (GAITS there).

import type { TerrainInfo } from './data';
import type { Terrain, UnitType } from './types';

/**
 * How a unit gets about. `sappers` go on foot, and through obstacles as if they were not there; `townsfolk` go on foot, but not down into a
 * pit; `wallguards` go on foot, and are the only ones on a city wall. `guns` have teams that pull them through most things, `wagons` bog
 * down in mud, and `engines` are heavy or on light wheels: they keep to open ground. Of the ships the `heavyships` cannot shove through a chain.
 */
export type Gait = 'foot' | 'sappers' | 'townsfolk' | 'wallguards' | 'horses' | 'guns' | 'wagons' | 'engines' | 'ships' | 'heavyships';

/** What a war calls a kind of ground, and what it says about it. `paddy`: mud that is a rice field. `burns`: for what is of wood in one war and of iron in another. */
export type Look = Pick<TerrainInfo, 'label' | 'note' | 'paddy' | 'burns'>;

const I = Infinity;
type Costs = [foot: number, horses: number, guns: number, wagons: number, engines: number];
const ALL: Costs = [1, 1, 1, 1, 1];
const NONE: Costs = [I, I, I, I, I];
const ON_FOOT = (n: number): Costs => [n, I, I, I, I];

interface Ground {
  /** Stars of cover. `shots`: they count only against what is shot or thrown, and not hand to hand. */
  cover: number;
  shots?: true;
  trap?: number;
  steadies?: number;
  burns?: Terrain;
  cost: Costs;
  /** Where others than these can go, or go differently. */
  but?: Partial<Record<Gait, number>>;
}

export const GROUND: Record<Terrain, Ground> = {
  // folds in the ground, and grass to lie down in: of use against arrows and bullets, and none at all when the enemy is there
  plain: { cover: 1, shots: true, cost: ALL },
  road: { cover: 0, cost: ALL },
  rail: { cover: 0, cost: ALL },
  woods: { cover: 2, burns: 'burnt', cost: [1, 2, 2, 2, I] },
  hill: { cover: 3, cost: [2, 2, 2, 2, 3] },
  river: { cover: 0, cost: NONE },
  water: { cover: 0, cost: NONE, but: { ships: 1, heavyships: 1 } },
  // only ships go there, slowly; see strikeMine in rules.ts
  mines: { cover: 0, cost: NONE, but: { ships: 2, heavyships: 2 } },
  // a ship can shove through, but it takes nearly all of her turn
  chain: { cover: 0, cost: NONE, but: { ships: 4 } },
  ford: { cover: 0, cost: [2, 2, 3, 3, 3] },
  bridge: { cover: 0, cost: ALL },
  house: { cover: 2, burns: 'ruins', steadies: 1, cost: [1, 1, 1, 1, 2] },
  town: { cover: 3, burns: 'ruins', steadies: 1, cost: [1, 1, 1, 1, 2] },
  lane: { cover: 3, cost: [1, 1, 1, 1, 2] },
  fort: { cover: 3, cost: [1, 2, 2, 2, I] },
  works: { cover: 3, cost: [1, 2, 2, 2, I] },
  crater: { cover: 0, trap: 3, cost: ON_FOOT(3), but: { townsfolk: I } },
  ditch: { cover: 0, trap: 3, cost: ON_FOOT(2), but: { townsfolk: I } },
  corn: { cover: 2, cost: [1, 2, 2, 2, 2] },
  stubble: { cover: 0, cost: ALL },
  burnt: { cover: 0, cost: [1, 1, 1, 1, 2] },
  ruins: { cover: 0, cost: [1, 1, 1, 1, 2] },
  spikes: { cover: 0, trap: 2, cost: ON_FOOT(2), but: { sappers: 1 } },
  wire: { cover: 0, trap: 1, cost: ON_FOOT(2), but: { sappers: 1 } },
  mud: { cover: 0, cost: [2, 3, 3, I, I] },
  rock: { cover: 0, cost: NONE },
  mountain: { cover: 0, cost: NONE },
  boulders: { cover: 3, cost: ON_FOOT(2) },
  ravine: { cover: 2, cost: ON_FOOT(2) },
  swamp: { cover: 0, cost: ON_FOOT(3) },
  wall: { cover: 3, steadies: 1, cost: NONE, but: { wallguards: 1 } },
  breach: { cover: 1, cost: ON_FOOT(2) },
  objective: { cover: 3, cost: ALL },
};

/** What a tile of it costs a unit that gets about like this. Infinity: it cannot go there. */
export function costFor(gait: Gait, t: Terrain): number {
  const { cost: [foot, horses, guns, wagons, engines], but } = GROUND[t];
  return but?.[gait] ?? { foot, sappers: foot, townsfolk: foot, wallguards: foot, horses, guns, wagons, engines, ships: I, heavyships: I }[gait];
}

/** Whether it holds up men, horses or guns that can cross it at all. */
export const slowsSome = (t: Terrain): boolean => GROUND[t].cost.slice(0, 3).some((c) => c > 1 && isFinite(c));

/** The table of a war: the ground as it is everywhere, under its own names, with what it costs each of its kinds of unit. */
export const groundOf = (looks: Record<Terrain, Look>, gaits: Record<UnitType, Gait>): Record<Terrain, TerrainInfo> =>
  Object.fromEntries((Object.keys(GROUND) as Terrain[]).map((t) => {
    const { cover, shots, trap, steadies, burns } = GROUND[t];
    const cost = Object.fromEntries(Object.entries(gaits).map(([type, gait]) => [type, costFor(gait, t)])) as TerrainInfo['cost'];
    return [t, { ...(trap && { trap }), ...(steadies && { steadies }), ...(burns && { burns }), ...(shots && { shots }), ...looks[t], defense: cover, cost }];
  })) as Record<Terrain, TerrainInfo>;

/** What was otherwise in a war's own table, when each had one: for replays from then (Scenario.oldGround). */
export type Before = Partial<Record<Terrain, { defense?: number; steadies?: number; cost?: Partial<Record<UnitType, number>> }>>;
export const groundBefore = (now: Record<Terrain, TerrainInfo>, before: Before): Record<Terrain, TerrainInfo> =>
  Object.fromEntries((Object.keys(now) as Terrain[]).map((t) => [t, { ...now[t], shots: undefined, ...before[t], cost: { ...now[t].cost, ...before[t]?.cost } }])) as Record<Terrain, TerrainInfo>;
