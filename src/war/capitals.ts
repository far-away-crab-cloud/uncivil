// Which cities the map of the war marks with a star.

import { BATTLES } from '@setting/scenario';
import { CAPITALS } from '@setting/ui/capitals';
import { pairOf, SIDES } from '../engine/sides';
import { peopleOf } from './peoples';

/** The capitals of the wars that these battles belong to: nobody marched on Pella in 1805. One that says whose it is counts only where they fight. */
export function capitalsFor(battles: readonly string[]): typeof CAPITALS {
  const fought = BATTLES.filter((b) => battles.includes(b.id));
  const wars = new Set<string>(battles.flatMap((id) => pairOf(fought.find((b) => b.id === id)?.firstSide ?? SIDES[0])));
  const peoples = new Set(fought.flatMap((b) => pairOf(b.firstSide).map((side) => peopleOf(b, side))));
  return CAPITALS.filter((c) => (!wars.size || wars.has(c.side)) && (!c.peoples || !fought.length || c.peoples.some((p) => peoples.has(p))));
}
