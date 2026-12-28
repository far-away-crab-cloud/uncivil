// The two sides of a battle. Which two they are, what they are called and how they are drawn belongs to the war that is
// played (@setting/sides): the rules and the screens ask here, and spell no side out themselves.

import { SIDE, SIDES, type Side } from '@setting/sides';

export { SIDE, SIDES };
export type { Side };

/** The first side of the two, and the second: see SIDES in the war's own file for what the first is used for. */
export const [FIRST, SECOND] = SIDES;

export const otherSide = (s: Side): Side => (s === FIRST ? SECOND : FIRST);

export const isSide = (v: unknown): v is Side => v === FIRST || v === SECOND;

/** One thing for each side, made by `of`. */
export const forBoth = <T>(of: (s: Side) => T): Record<Side, T> => ({ [FIRST]: of(FIRST), [SECOND]: of(SECOND) }) as Record<Side, T>;

/** A verb in the form that fits the side, which the war speaks of as one or as many: `oneOrMany(s, 'has', 'have')`. */
export const oneOrMany = (s: Side, one: string, many: string): string => (SIDE[s].many ? many : one);

/** The side as the one who acts, at the head of a sentence: `SIDE[s].they` with a capital. */
export const They = (s: Side): string => SIDE[s].they.replace(/^./, (c) => c.toUpperCase());

/** The same without "the". */
export const bareSide = (s: Side): string => SIDE[s].they.replace(/^the /, '');

/** Something of each side after its name, as in a table's footer: the first side's name and its figure, a comma, the second's. */
export const sidesWith = (of: (s: Side) => string | number, between = ', '): string => SIDES.map((s) => `${SIDE[s].name} ${of(s)}`).join(between);
