// The two sides of a battle. Which two they are, what they are called and how they are drawn belongs to the war that is
// played (@setting/sides): the rules and the screens ask here, and spell no side out themselves.

import { SIDE, SIDES, type Side } from '@setting/sides';
import type { SideFacts } from './sideFacts';

export { SIDE, SIDES };
export type { Side };

/** The first side of the two, and the second: see SIDES in the war's own file for what the first is used for. */
export const [FIRST, SECOND] = SIDES;

export const otherSide = (s: Side): Side => (s === FIRST ? SECOND : FIRST);

export const isSide = (v: unknown): v is Side => v === FIRST || v === SECOND;

/** How a side is spoken of: what a battle may say otherwise than its war does. */
export type SideWords = Pick<SideFacts, 'name' | 'they' | 'many' | 'theirs' | 'heads' | 'cause' | 'brief' | 'letter' | 'home' | 'people'>;

/** What may name its own sides: a battle, or a campaign. */
export type NamesSides = { sides?: Partial<Record<Side, Partial<SideWords>>> } | null | undefined;

/**
 * A side as a battle has it. A war has two sides, but not every battle of it was fought by the same two peoples: a battle
 * says in `sides` what its own are called, and everything else about the side (its color, its mark) stays the war's.
 * Whatever speaks of a side where a battle is at hand asks here, and SIDE only where there is none.
 */
export const sideIn = (battle: NamesSides, s: Side): SideFacts => {
  const own = battle?.sides?.[s];
  return own ? { ...SIDE[s], ...own } : SIDE[s];
};

/** oneOrMany, They and bareSide for a side as a battle has it. */
export const oneOrManyIn = (battle: NamesSides, s: Side, one: string, many: string): string => (sideIn(battle, s).many ? many : one);
export const TheyIn = (battle: NamesSides, s: Side): string => sideIn(battle, s).they.replace(/^./, (c) => c.toUpperCase());
export const bareSideIn = (battle: NamesSides, s: Side): string => sideIn(battle, s).they.replace(/^the /, '');

/** A side on a tab or a button that stands for it in every battle of the war. */
export const tabOf = (s: Side): string => SIDE[s].tab ?? SIDE[s].name;

/** One thing for each side, made by `of`. */
export const forBoth = <T>(of: (s: Side) => T): Record<Side, T> => ({ [FIRST]: of(FIRST), [SECOND]: of(SECOND) }) as Record<Side, T>;

/** A verb in the form that fits the side, which the war speaks of as one or as many: `oneOrMany(s, 'has', 'have')`. */
export const oneOrMany = (s: Side, one: string, many: string): string => (SIDE[s].many ? many : one);

/** The side as the one who acts, at the head of a sentence: `SIDE[s].they` with a capital. */
export const They = (s: Side): string => SIDE[s].they.replace(/^./, (c) => c.toUpperCase());

/** The same without "the". */
export const bareSide = (s: Side): string => SIDE[s].they.replace(/^the /, '');

/** Something of each side after its name, as in a table's footer: the first side's name and its figure, a comma, the second's. */
/** The same in a battle that names its own sides. */
export const sidesWithIn = (battle: NamesSides, of: (s: Side) => string | number, between = ', '): string => SIDES.map((s) => `${sideIn(battle, s).name} ${of(s)}`).join(between);
export const sidesWith = (of: (s: Side) => string | number, between = ', '): string => SIDES.map((s) => `${SIDE[s].name} ${of(s)}`).join(between);
