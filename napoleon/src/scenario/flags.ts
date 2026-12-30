// Which standard an army or a unit carried, for the Units screen (src/ui/standards.ts draws them).
//
// France: the color of 1804, a white diamond with the corners in red and blue, under the eagle that the Emperor gave out in December
// of that year. Russia: a cross that reaches the corners, with the double eagle in the middle: the colors of 1797 to 1803, which most
// regiments still had. Austria: the yellow regimental color with the double eagle and a border of flames. As this game draws them.
import type { Scenario } from '@core/engine/types';
import { peopleOf } from '@core/war/peoples';
import type { Formation } from './orderOfBattle';

/** In the order of the picture napoleon/src/assets/flags/standards.png. */
export const FRAMES = ['france', 'allies', 'austria'] as const;
export type Frame = (typeof FRAMES)[number];

/** That of the people its battle says it is of, or else its side's own; a unit of Austrians has theirs. */
export const flagOf = (f: Formation, battle?: Scenario): { frame: Frame; said: string | null } => {
  const at = battle ?? f.outings[0]?.battle;
  const units = f.outings[0]?.units ?? [];
  if (units.length && units.every((u) => u.people === 'austria')) return { frame: 'austria', said: null };
  const people = at ? peopleOf(at, f.side) : f.side;
  return { frame: (FRAMES as readonly string[]).includes(people) ? (people as Frame) : 'allies', said: null };
};
