// Which standard an army or a unit carried, for the Units screen (src/ui/standards.ts draws them).
//
// France: the color of 1804, a white diamond with the corners in red and blue, under the eagle that the Emperor gave out in December
// of that year. Russia: a cross that reaches the corners, with the double eagle in the middle: the colors of 1797 to 1803, which most
// regiments still had. Austria: the yellow regimental color with the double eagle and a border of flames. The beys of Egypt: red with a crescent, for
// want of a good picture of what they carried. Britain: the King's color of a regiment, the flag of the Union of 1801. Prussia: white with black
// corners and the eagle, which has one head. As this game draws them.
import type { Scenario } from '@core/engine/types';
import { peopleOf } from '@core/war/peoples';
import type { Formation } from './orderOfBattle';

/** In the order of the picture napoleon/src/assets/flags/standards.png. */
export const FRAMES = ['france', 'allies', 'austria', 'egypt', 'britain', 'prussia'] as const;
export type Frame = (typeof FRAMES)[number];

/** That of the people its battle says it is of, or else its side's own; a unit of another people has theirs. */
export const flagOf = (f: Formation, battle?: Scenario): { frame: Frame; said: string | null } => {
  const at = battle ?? f.outings[0]?.battle;
  const units = f.outings[0]?.units ?? [];
  const own = units[0]?.people;
  if (own && (FRAMES as readonly string[]).includes(own) && units.every((u) => u.people === own)) return { frame: own as Frame, said: null };
  const people = at ? peopleOf(at, f.side) : f.side;
  return { frame: (FRAMES as readonly string[]).includes(people) ? (people as Frame) : 'allies', said: null };
};
