// What the Unit types screen says about each kind of unit, beyond the numbers it works out from the rules.
//
// Every kind of unit belongs here. The table is keyed by UnitType, so the build fails until a new kind has its notes, and with them
// its place in the list. Keep the tips to what the rules really do (src/engine/facing.ts, rules.ts, morale.ts).

import { FRONT_CUT } from '@core/engine/facing';
import { HORSES_FEAR, STAMPEDE } from '@core/engine/morale';
import { CHARGE_SPENT } from '@core/engine/rules';
import type { UnitType } from '@core/engine/types';

const pct = (n: number) => `${Math.round(n * 100)}%`;

/** The headings in the list, in order. */
export const UNIT_GROUPS = ['Foot', 'Horse', 'Missiles', 'Terrors'] as const;

export interface UnitNotes {
  group: (typeof UNIT_GROUPS)[number];
  /** How to use it, or how to keep it alive: two to four short lines. */
  tips: string[];
  /** A sentence more for its description, on the Unit types screen only. The two together have room for three lines. */
  also?: string;
  /** The one thing to know about it that the columns of a unit's card do not say. */
  card?: string;
  /** Why a unit of this kind, small or weak by nature, starts below full strength when it has no reason of its own. */
  small?: string;
  /** Where it is seen, for a kind that is in no battle's list of units. */
  seen?: string;
}

export const UNIT_NOTES: Record<UnitType, UnitNotes> = {
  pike: {
    group: 'Foot',
    card: `-${pct(FRONT_CUT)} damage from its front`,
    tips: [
      `Point it at the enemy and keep it pointed: an attack from its front does ${pct(FRONT_CUT)} less damage.`,
      'From the side or from behind it is hurt more than any other kind. Keep a unit on each end of the line.',
      'It moves 3 tiles a turn. Do not send it after horsemen.',
    ],
  },
  guard: {
    group: 'Foot',
    tips: [
      'The steadiest unit of either army: put it where the line must not break.',
      'It can take an objective, and hold the gap between the phalanx and the cavalry.',
    ],
  },
  hoplite: {
    group: 'Foot',
    tips: [
      'A solid line of spears, with none of the phalanx\'s trouble at its sides.',
      'Alexander kept his in a second line, facing about when the Persians came round behind. It can take an objective.',
    ],
  },
  levy: {
    group: 'Foot',
    tips: [
      'It will not win a fight with anything in armor. It will make that fight take longer.',
      'Keep it shoulder to shoulder: with an enemy at its side it runs early.',
      'It can take an objective, if somebody else has cleared it.',
    ],
  },
  lancer: {
    group: 'Horse',
    tips: [
      'Ride at a side or a back: horsemen do twice as much more there as men on foot do.',
      'Do not charge a phalanx from the front, or anything standing in woods.',
      `Keep away from the enemy's elephants: next to one its Nerve is ${HORSES_FEAR} lower.`,
    ],
  },
  lighthorse: {
    group: 'Horse',
    tips: [
      'The fastest unit there is. Use it to get behind the line, and to finish what is already running.',
      'It loses to heavy cavalry face to face. Draw them off, and let somebody else charge.',
    ],
  },
  horsearcher: {
    group: 'Horse',
    tips: [
      'Shoot from 2 tiles away: only a unit that shoots as far can answer.',
      'Stay out of reach of lancers. It has no armor, and its Nerve is low.',
    ],
  },
  javelin: {
    group: 'Missiles',
    card: 'Throws 2 tiles',
    tips: [
      'Throw at chariots and elephants before they arrive. That is what Alexander\'s did.',
      'Stand it in front of the line until the enemy is close, then behind it.',
    ],
  },
  archer: {
    group: 'Missiles',
    card: 'Shoots 2 tiles, over its own men',
    tips: [
      'It shoots over the units in front of it. Keep it in the second rank.',
      'It does little to men behind big shields, more to levies, and most to chariots and elephants.',
    ],
  },
  chariot: {
    group: 'Terrors',
    card: `One charge, then ${pct(CHARGE_SPENT)} of its damage`,
    tips: [
      `It has one charge. After it, and whenever it is attacked first, it does ${pct(CHARGE_SPENT)} of its damage.`,
      'Send it at men on foot in the open, on level ground. It has no Nerve to lose: it never runs, it only ends.',
      'Against it: hit it first, with anything.',
    ],
  },
  elephant: {
    group: 'Terrors',
    card: `Enemy horses beside it: -${HORSES_FEAR} Nerve`,
    small: 'Fifteen elephants, by Arrian\'s count.',
    tips: [
      `Every enemy mounted unit next to it has ${HORSES_FEAR} less Nerve. Its own side's horses know it.`,
      `If it routs it runs through its own side: each unit beside it loses up to ${STAMPEDE}.`,
      'So keep it from being hit hard, and do not stand your best units beside it.',
    ],
  },
};
