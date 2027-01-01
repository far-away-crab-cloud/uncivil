// Battles of peoples who are not the war's own two. A battle says in `sides` what they are called and whose soldiers they are
// (`people`); this gives its units their looks, and finds the pictures that go with them.

import { pairOf, SIDE, sideIn, SIDES, type NamesSides } from '../engine/sides';
import type { Scenario, Side, UnitSpec, UnitType } from '../engine/types';

/** The battle with every unit drawn as its side's people. A unit that says whose soldiers it is keeps to that. */
export function dressed(battle: Scenario): Scenario {
  const dress = (u: UnitSpec): UnitSpec => {
    const people = u.people ?? sideIn(battle, u.side).people;
    return people ? { ...u, people } : u;
  };
  return { ...battle, units: battle.units.map(dress), reinforcements: battle.reinforcements.map((r) => ({ ...r, units: r.units.map(dress) })) };
}

/** Whose flag and victory picture a side has in a battle or a campaign. */
export const peopleOf = (names: NamesSides, side: Side): string => sideIn(names, side).people ?? side;

/** What the sides were called that somebody fought for, in the order of the battles: more than one for who changed sides, or for a side with several names. */
export const foughtFor = (battles: Scenario[], character: string): string[] => [
  ...new Set(battles.flatMap((b) => b.characters.flatMap((c) => (c.id === character && c.side !== 'neutral' ? [sideIn(b, c.side).name] : [])))),
];

export interface Wearer {
  side: Side;
  people?: string;
  name: string;
}

/**
 * Who a kind of unit is shown as where no battle is at hand (the Units screen, the site): both sides' own, and for a kind that only
 * other peoples have, or a side only where a battle gives it another name, those of the battles that have it.
 */
export function wearersOf(battles: Scenario[], type: UnitType): Wearer[] {
  // of the war that has the kind, which is not always the one being played
  const at = battles.find((b) => [...b.units, ...b.reinforcements.flatMap((r) => r.units)].some((u) => u.type === type));
  const both = at ? pairOf(at.firstSide) : SIDES;
  const seen = battles.flatMap((b) => [...b.units, ...b.reinforcements.flatMap((r) => r.units)].filter((u) => u.type === type).map((u): Wearer => ({ side: u.side, people: u.people, name: sideIn(b, u.side).name })));
  if (!seen.length || seen.some((w) => !w.people && w.name === SIDE[w.side].name)) return both.map((side) => ({ side, name: SIDE[side].name }));
  return both.flatMap((side) => seen.find((w) => w.side === side) ?? []);
}
