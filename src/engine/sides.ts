// The two sides of a battle. Which two they are, what they are called and how they are drawn belongs to the war that is
// played (@setting/sides): the rules and the screens ask here, and spell no side out themselves.

import { PAIRS, SIDE, type Side } from '@setting/sides';
import type { SideFacts } from './sideFacts';

export { SIDE };
export type { Side };

/**
 * The two sides of the era that is being played, and the first and the second of them: see SIDES in the war's own file for what
 * the first is used for. A game with more eras than one changes all three when a battle of another begins (`enterEra`). So a table
 * that is made once, when the game loads, is made with `forEvery`, and a list of the two is not kept.
 */
export let SIDES: readonly [Side, Side] = PAIRS[0];
export let FIRST: Side = SIDES[0];
export let SECOND: Side = SIDES[1];

const heard: (() => void)[] = [];
/** `then` is called whenever the era changes, for what else goes with it (the ground, the words of the rain). */
export const onEra = (then: () => void): void => void heard.push(then);

/** The era of this side is played from now on: its two sides, its ground and its rules. */
export function enterEra(of: Side): void {
  if (of === FIRST || of === SECOND) return;
  const pair = PAIRS.find((p) => p.includes(of));
  if (!pair) return;
  SIDES = pair;
  [FIRST, SECOND] = pair;
  for (const then of heard) then();
}

/** Every side of every era. */
export const ALL_SIDES: readonly Side[] = PAIRS.flat();

const OTHER = new Map(PAIRS.flatMap(([a, b]): [Side, Side][] => [[a, b], [b, a]]));
export const otherSide = (s: Side): Side => OTHER.get(s) ?? FIRST;

export const isSide = (v: unknown): v is Side => OTHER.has(v as Side);

/** Both sides of the war that a side is in, whichever era is being played. */
export const pairOf = (s: Side): readonly [Side, Side] => PAIRS.find((p) => p.includes(s)) ?? SIDES;

/** Which of its two a side is: 0 for the first, 1 for the second. */
export const placeOf = (s: Side): number => (PAIRS.some((p) => p[1] === s) ? 1 : 0);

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

/** The same for the two sides of a battle, which may be of another era than the one being played. */
export const forSidesOf = <T>(battle: { firstSide: Side }, of: (s: Side) => T): Record<Side, T> =>
  Object.fromEntries([battle.firstSide, otherSide(battle.firstSide)].map((s) => [s, of(s)])) as Record<Side, T>;

/** The same for every side of every era: for a table that is made once and asked in any of them. */
export const forEvery = <T>(of: (s: Side) => T): Record<Side, T> => Object.fromEntries(ALL_SIDES.map((s) => [s, of(s)])) as Record<Side, T>;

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
