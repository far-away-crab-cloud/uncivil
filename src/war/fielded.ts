// Which kinds of unit an army brings to the battles on offer, for the Unit types screen and its address.

import { sideIn } from '../engine/sides';
import type { Scenario, Side, UnitType } from '../engine/types';
import { offeredBattles } from './campaigns';
import { eraOf } from './eras';

/** The battles on offer: all, or those of one era. */
export const battlesOf = (era: string | null): Scenario[] => offeredBattles().filter((b) => !era || eraOf(b.id) === era);

/** Who brings this kind to a battle. */
export const sidesWith = (b: Scenario, type: UnitType): Side[] => [...new Set([...b.units, ...b.reinforcements.flatMap((r) => r.units)].filter((u) => u.type === type).map((u) => u.side))];

/** The kinds of unit that fight in an era, or only those of one side of it, by the side's name there. */
export const fielded = (era: string | null, side: string | null = null): Set<UnitType> =>
  new Set(battlesOf(era).flatMap((b) => [...b.units, ...b.reinforcements.flatMap((r) => r.units)].filter((u) => !side || sideIn(b, u.side).name === side).map((u) => u.type)));
