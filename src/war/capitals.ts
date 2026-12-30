// Which cities the map of the war marks with a star.

import { BATTLES } from '@setting/scenario';
import { CAPITALS } from '@setting/ui/capitals';
import { pairOf, SIDES } from '../engine/sides';

/** The capitals of the wars that these battles belong to: nobody marched on Pella in 1805. */
export function capitalsFor(battles: readonly string[]): typeof CAPITALS {
  const wars = new Set<string>(battles.flatMap((id) => pairOf(BATTLES.find((b) => b.id === id)?.firstSide ?? SIDES[0])));
  return CAPITALS.filter((c) => !wars.size || wars.has(c.side));
}
