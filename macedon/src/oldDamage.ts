// What each kind of unit did to every other before each had a damage, an armor and a toughness of its own (HITS in units.ts), up to 1.18.
// Only a replay from before then still uses it.

import type { UnitType } from './units';

/**
 * What every number in the table below is multiplied by. Men with shields, fighting hand to hand, wear each other down more slowly
 * than the table's first numbers had it: with those, half of both armies was gone in four turns. With half of them a battle lasts the day.
 */
export const HAND_TO_HAND = 0.5;

/** A hero is as well mounted as heavy cavalry, and has his guard to take the blows: he takes this much of what it would. */
const HERO_HARDY = 0.75;

const row = (pike: number, guard: number, hoplite: number, levy: number, lancer: number, lighthorse: number, horsearcher: number, javelin: number, archer: number, chariot: number, elephant: number, ship = 0, garrison = javelin, engine = archer, hero = lancer * HERO_HARDY, legion = guard, triarii = hoplite, warband = (hoplite + levy) / 2, slinger = archer): Record<UnitType, number> => {
  // a ship is hit the same whatever she carries, unless a row of its own says otherwise below
  const all = { pike, guard, hoplite, levy, lancer, lighthorse, horsearcher, javelin, archer, chariot, bowchariot: chariot, elephant, galley: ship, ramship: ship, transport: ship, garrison, engine, hero, legion, cohort: legion, triarii, warband, slinger, trooper: guard };
  for (const k of Object.keys(all) as UnitType[]) all[k] = Math.round(all[k] * HAND_TO_HAND);
  return all;
};

/**
 * Base damage (% of a full-strength defender) a full-strength attacker deals on open ground, before what each kind can do
 * is counted. Rows are attackers, columns are defenders, in the order of UnitType, as far as the elephants:
 * after them come what a ship takes, what the men on a wall take, and what siege engines take. Men on a wall are hit like javelineers and engines like
 * archers where a row does not say, and a hero takes three quarters of what heavy cavalry does. Legionaries are hurt as guards are, behind the
 * same kind of shield, triarii as hoplites, warriors halfway between hoplites and levies, and slingers as archers. Horses, chariots and elephants do nothing to a ship.
 */
export const BASE_DAMAGE: Record<UnitType, Record<UnitType, number>> = {
  pike: row(40, 40, 42, 55, 40, 40, 30, 40, 50, 45, 25, 10),
  guard: row(38, 40, 42, 55, 38, 42, 32, 45, 52, 45, 25, 10),
  hoplite: row(34, 36, 40, 52, 34, 38, 28, 42, 50, 40, 22, 10),
  levy: row(18, 18, 22, 35, 18, 22, 15, 28, 35, 25, 10, 6),
  // a charge of lances breaks light troops, and does little to a hedge of pikes
  lancer: row(25, 35, 36, 60, 40, 50, 50, 60, 65, 50, 15),
  // Alexander at the Granicus: whatever he rides at, he rides through, the hedge of pikes excepted
  hero: row(32, 46, 48, 70, 48, 58, 58, 68, 72, 55, 24),
  lighthorse: row(15, 20, 22, 40, 28, 38, 42, 50, 55, 45, 10),
  horsearcher: row(15, 15, 18, 28, 20, 25, 25, 25, 28, 30, 25),
  // javelins bring down the drivers of chariots and elephants
  javelin: row(18, 18, 20, 30, 22, 26, 22, 28, 30, 50, 40, 20),
  archer: row(18, 18, 20, 32, 22, 26, 24, 28, 30, 45, 35, 22),
  // no replay has these: they were scythed chariots then
  bowchariot: row(30, 35, 40, 60, 25, 25, 20, 20, 30, 30, 10),
  chariot: row(30, 35, 40, 60, 25, 25, 20, 20, 30, 30, 10),
  elephant: row(35, 35, 40, 55, 50, 50, 30, 25, 30, 40, 35),
  // two javelins, and then the sword: as good as anybody face to face, and better than most against elephants, whom it opens its ranks for
  legion: row(36, 40, 42, 55, 36, 40, 30, 45, 52, 45, 32, 10),
  // no replay has these
  cohort: row(36, 40, 42, 55, 36, 40, 30, 45, 52, 45, 32, 10),
  triarii: row(36, 38, 42, 54, 44, 48, 34, 42, 50, 45, 30, 10),
  warband: row(28, 32, 36, 48, 28, 34, 26, 44, 50, 36, 18, 8),
  // no replay has these
  trooper: row(34, 36, 40, 52, 34, 38, 28, 42, 50, 40, 22, 10),
  // a lead bullet goes through nobody's shield: men in armor are bruised, and everybody else is hurt
  slinger: row(14, 14, 16, 28, 18, 24, 22, 26, 28, 34, 24, 14),
  // the ram at the bow for other ships, and the archers on deck for everybody else
  galley: { ...row(14, 14, 14, 20, 14, 16, 14, 18, 20, 16, 10, 40, 16, 16), ramship: 25, transport: 28 },
  // it does nothing to men on land but shoot at them, and a great deal to those on the wall that it rams from under them
  ramship: { ...row(6, 6, 6, 10, 6, 6, 6, 8, 10, 8, 4, 10, 8, 8), garrison: 120 },
  transport: row(8, 8, 8, 12, 8, 8, 8, 10, 12, 10, 5, 10, 10, 10),
  // arrows, stones and hot sand from the wall: worst for the ships that must lie under it, and least for armored men who have got up to them
  garrison: { ...row(14, 14, 16, 26, 24, 28, 24, 28, 30, 40, 25, 22, 30, 34), ramship: 15, transport: 15 },
  // a stone of half a hundredweight: whoever it comes down on is as good as gone, but it seldom comes down where it was aimed
  // (halved like the rest of the table, though this is no fighting hand to hand: about two thirds of a whole unit in the open)
  engine: row(220, 220, 220, 230, 220, 230, 220, 230, 230, 220, 200, 210, 230, 220),
};
