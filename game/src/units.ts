// The kinds of unit of all eras. None has the name of another, so what is asked by the kind is in one table. What the ground
// does, and a few rules, go with the era that is being played (enterEra in src/engine/sides.ts).
import type { TerrainInfo, UnitStats } from '@core/engine/data';
import { type Before, type Gait, groundOf } from '@core/engine/ground';
import type { Hit } from '@core/engine/hits';
import { onEra } from '@core/engine/sides';
import type { Terrain } from '@core/engine/types';
import * as ancient from '../../macedon/src/units';
import * as crusades from '../../crusades/src/units';
import * as sengoku from '../../sengoku/src/units';
import * as napoleon from '../../napoleon/src/units';
import * as civil from '../../uncivil/src/units';
import { ofEra } from './era';

export type UnitType = string;
type Every<T> = Record<UnitType, T>;

export const UNIT_STATS: Every<UnitStats> = { ...ancient.UNIT_STATS, ...crusades.UNIT_STATS, ...sengoku.UNIT_STATS, ...napoleon.UNIT_STATS, ...civil.UNIT_STATS };
export const HITS: Every<Hit> = { ...ancient.HITS, ...crusades.HITS, ...sengoku.HITS, ...napoleon.HITS, ...civil.HITS };
export const BASE_DAMAGE: Every<Every<number>> = { ...ancient.BASE_DAMAGE, ...crusades.BASE_DAMAGE, ...sengoku.BASE_DAMAGE, ...napoleon.BASE_DAMAGE, ...civil.BASE_DAMAGE };
export const MEN: Every<number> = { ...ancient.MEN, ...crusades.MEN, ...sengoku.MEN, ...napoleon.MEN, ...civil.MEN };
export const VOLLEYS: Partial<Every<number>> = { ...ancient.VOLLEYS, ...crusades.VOLLEYS, ...sengoku.VOLLEYS, ...napoleon.VOLLEYS, ...civil.VOLLEYS };
export const FIRE_CHANCE: Partial<Every<number>> = { ...ancient.FIRE_CHANCE, ...crusades.FIRE_CHANCE, ...sengoku.FIRE_CHANCE, ...napoleon.FIRE_CHANCE, ...civil.FIRE_CHANCE };
export const CRAB_HURTS: Every<number> = { ...ancient.CRAB_HURTS, ...crusades.CRAB_HURTS, ...sengoku.CRAB_HURTS, ...napoleon.CRAB_HURTS, ...civil.CRAB_HURTS };

const now = () => ofEra<typeof ancient | typeof crusades | typeof sengoku | typeof napoleon | typeof civil>(ancient, crusades, sengoku, napoleon, civil);
/** How the units of every era get about: the ground is the same for all, so those of one can walk on the ground of another. */
export const GAITS: Every<Gait> = { ...ancient.GAITS, ...crusades.GAITS, ...sengoku.GAITS, ...napoleon.GAITS, ...civil.GAITS };
const ground = (): Record<Terrain, TerrainInfo> => groundOf(now().LOOKS, GAITS);
export let TERRAIN: Record<Terrain, TerrainInfo> = ground();
export let GROUND_BEFORE: Before = now().GROUND_BEFORE;
export let FOOT: UnitType = now().FOOT;
export let WET = now().WET;
export let FALLS_SINCE = now().FALLS_SINCE;
export let HITS_SINCE = now().HITS_SINCE;
export let SUPPLY_WAGON: { type: UnitType; id: string; name: string; leader: string } | null = now().SUPPLY_WAGON;
export let MEN_NOTE = now().MEN_NOTE;
export let ROSTER_ORDER: readonly UnitType[] = now().ROSTER_ORDER;
onEra(() => {
  TERRAIN = ground();
  ({ GROUND_BEFORE, FOOT, WET, FALLS_SINCE, HITS_SINCE, SUPPLY_WAGON, MEN_NOTE, ROSTER_ORDER } = now());
});
