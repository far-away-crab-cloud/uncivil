// The words and numbers that come up over units in a battle ("Charge!", "-19%"): how long each stays, and what becomes of two in one place.

/** How long one takes to fade once its time is up, in thousandths of a second. */
export const FADE_MS = 400;
/** One older than this is old news: another in its place takes that place, instead of going above it. */
export const OLD_MS = 1500;

/** How much of it is left to see after `age` thousandths, of `stay`: 1 until its time is up, 0 when it is gone. */
export const shownAt = (age: number, stay: number): number => Math.max(0, Math.min(1, 1 - (age - stay) / FADE_MS));

export interface Spot {
  x: number;
  y: number;
  width: number;
  height: number;
}
/** What is up already: `round` counts the orders carried out, so that what one of them says can be told from the next. */
export interface Shown extends Spot {
  age: number;
  round: number;
}

const covers = (a: Spot, b: Spot): boolean => Math.abs(a.x - b.x) * 2 < a.width + b.width && Math.abs(a.y - b.y) * 2 < a.height + b.height;

/**
 * Where a new one goes, and which of those that are up it takes the place of. What belongs to the same order is moved out of the way of:
 * above it, or below where there is no room above `top`. `x` and `y` are the middle of each.
 */
export function placeText<T extends Shown>(spot: Spot, round: number, up: readonly T[], top: number, down = false): { y: number; gone: T[] } {
  const gone = up.filter((o) => covers(spot, o) && (o.round !== round || o.age > OLD_MS));
  const rest = up.filter((o) => !gone.includes(o));
  const go = (dir: 1 | -1): number => {
    let y = spot.y;
    // each step clears one of them for good
    for (let i = 0; i <= rest.length; i++) {
      const inWay = rest.find((o) => covers({ ...spot, y }, o));
      if (!inWay) break;
      y = inWay.y + (dir * (inWay.height + spot.height)) / 2;
    }
    return y;
  };
  const above = down ? NaN : go(-1);
  return { y: above - spot.height / 2 >= top || above === spot.y ? above : go(1), gone };
}
