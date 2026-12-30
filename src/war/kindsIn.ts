// Which kinds of unit an era or a war has: those that fight in its battles.

import { UNIT_STATS } from '@setting/units';
import type { Scenario, Side, UnitType } from '../engine/types';
import { BATTLES } from '@setting/scenario/index';
import { PAIRS } from '@setting/sides';
import { pairOf } from '../engine/sides';
import { offeredBattles } from './campaigns';
import { eraOf } from './eras';

const has = (b: Scenario, type: UnitType) => [...b.units, ...b.reinforcements.flatMap((r) => r.units)].some((u) => u.type === type);

/** The kinds of the war that a side is in, and its battles. In a game about one war, all there are. */
export function kindsOfWar(side: Side): { types: UnitType[]; battles: Scenario[] } {
  const battles = BATTLES.filter((b) => pairOf(b.firstSide) === pairOf(side));
  return { types: (Object.keys(UNIT_STATS) as UnitType[]).filter((type) => PAIRS.length === 1 || battles.some((b) => has(b, type))), battles };
}

/** In the order of the war's own table. Every kind there is for null. */
export function kindsIn(era: string | null): UnitType[] {
  const all = Object.keys(UNIT_STATS) as UnitType[];
  if (!era) return all;
  const battles = offeredBattles().filter((b) => eraOf(b.id) === era);
  return all.filter((type) => battles.some((b) => has(b, type)));
}
