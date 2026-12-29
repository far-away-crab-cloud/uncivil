// What the Unit types screen says about each kind of unit, beyond the numbers it works out from the rules.
//
// Every kind of unit belongs here. The table is keyed by UnitType, so the build fails until a new kind has its notes, and with them
// its place in the list. Keep the tips to what the rules really do (src/engine/facing.ts, rules.ts, morale.ts).

import { FRONT_CUT } from '@core/engine/facing';
import { GIVE_CUT, HERO_STEADIES, HORSES_FEAR, STAMPEDE } from '@core/engine/morale';
import { CHARGE_SPENT } from '@core/engine/rules';
import type { UnitType } from '@core/engine/types';
import { ON_TARGET } from '@core/engine/rules';
import { BATTER } from '@core/engine/works';
import { HITS } from '../units';

const pct = (n: number) => `${Math.round(n * 100)}%`;

/** The headings in the list, in order. */
export const UNIT_GROUPS = ['Heroes', 'Foot', 'Horse', 'Missiles', 'Terrors', 'Sieges'] as const;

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
  hero: {
    group: 'Heroes',
    card: `Friends beside him: +${HERO_STEADIES} Nerve`,
    tips: [
      `Every friendly unit next to him has ${HERO_STEADIES} more Nerve, where any other friend gives 1. Ride him to where the line is giving way.`,
      'He rides down a side or a back as cavalry does, and is hurt less than cavalry is. A phalanx from the front still stops him.',
      'He commands the army while he is on the field. If he falls, his units lose what he gave their Nerve.',
      `Horses are horses: next to an enemy elephant he has ${HORSES_FEAR} less Nerve.`,
    ],
  },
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
  legion: {
    group: 'Foot',
    card: 'Changes places with a worn unit',
    tips: [
      `Throw its javelins from 2 tiles away, ${HITS.legion.far!.throws} times in a battle: most units cannot answer. Its card counts them under the javelins.`,
      'Keep a second line behind the first. When a unit in front is worn, attack with it, then choose Relieve with a fresher one next to it: the two change places, and the fresh one is done for the turn.',
      'It hurts elephants more than other heavy infantry does. It can take an objective.',
    ],
  },
  triarii: {
    group: 'Foot',
    card: 'Changes places with a worn unit',
    tips: [
      'The last line. Keep it back until the others are worn, and then relieve them with it.',
      'Its spears hurt cavalry more than any other men on foot do.',
      'As steady as the Guards. It can take an objective.',
    ],
  },
  warband: {
    group: 'Foot',
    card: 'Can give ground',
    tips: [
      'It moves 4 tiles, where other heavy infantry moves 3, and it wins against levies and light troops.',
      `Give ground: an attack on its front does ${Math.round(GIVE_CUT * 100)}% less, it steps back, and the attacker has to follow. Put it between two steadier units, and he follows it in between them.`,
      'Its Nerve is low. Put somebody steadier behind it.',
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
      'Shoot from 2 tiles away: only javelineers, elephants, wall guards and other horse archers can answer.',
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
    card: 'Shoots 3 tiles, over its own men',
    tips: [
      'It reaches 3 tiles, one more than javelineers, and shoots over the units in front of it. Keep it in the second rank: hand to hand it does little.',
      'It does little to men behind big shields, and most to chariots. Elephants are as easy to hurt as light troops are.',
    ],
  },
  slinger: {
    group: 'Missiles',
    card: 'Slings 3 tiles, over its own men',
    tips: [
      'It reaches 3 tiles, one more than javelineers. Of all men on foot only wall guards can answer from there.',
      'It does little to men behind big shields. Aim at light troops and horsemen.',
      'Keep it behind the line: hand to hand it does little. Like the archers, it cannot move and throw in the same turn.',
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
      `If it routs it runs through its own side: each unit beside it loses ${STAMPEDE} of its 100 health, though that never destroys one.`,
      'Its riders shoot 2 tiles, though not hard. It can move and shoot in the same turn.',
      'Keep it from being hit hard, and do not stand your best units beside it.',
    ],
  },
  galley: {
    group: 'Sieges',
    card: 'Sinks other ships',
    tips: [
      'It does more to another ship than anything else does. Sink the siege ships and the troop ships first: they cannot hit back.',
      'In a siege, keep yours between the enemy\'s galleys and the ships that carry your rams and your troops.',
      'Its archers do a little to men on a wall or on the shore. It does not count toward the strength of an army.',
    ],
  },
  ramship: {
    group: 'Sieges',
    card: `Batters a wall: up to -${BATTER} strength a turn`,
    tips: [
      `Click a city wall it can reach to attack it, diagonally too: up to ${BATTER} off the wall's strength each turn, less when the ship is hurt. Whoever stands on that part of the wall is badly hurt by the same attack.`,
      'Two on the same tile of wall bring it down in half the time. A weak stretch of wall is worth the longer way round.',
      'The men on the wall hit it every turn it lies there, and a galley sinks it. Guard it.',
    ],
  },
  transport: {
    group: 'Sieges',
    card: 'Puts its troops ashore',
    tips: [
      'It carries the troops its card names. Next to a breach, a quay or a beach it lands them on a free tile, and from then on the unit is those troops.',
      'It can move and land in the same turn. The troops fight from the next.',
      'If it is sunk, the troops are lost with it. Keep it back until the wall is down.',
    ],
  },
  garrison: {
    group: 'Sieges',
    card: 'Only they stand on a city wall',
    tips: [
      'On the wall it has 3 stars of cover, and it reaches 3 tiles: it can hit a ship on its way to the wall.',
      'It hits siege ships and troop ships hardest. Go where the rams are.',
      'When the wall under it is battered down it stands in the breach, with 1 star. That is where the enemy will land.',
    ],
  },
  engine: {
    group: 'Sieges',
    card: `Batters a wall: up to -${BATTER} strength a turn`,
    tips: [
      'It throws stones 2 to 6 tiles, over a wall too, and cannot move and throw in the same turn. Keep it back: the men on a wall reach 3.',
      `A stone thrown at a unit that is not on a wall does huge damage, but only ${ON_TARGET * 100}% come down on it. The rest land on a tile around it, and hit whoever is there, your own men too.`,
      `A stone thrown at a city wall never misses: up to ${BATTER} off the wall's strength, and huge damage to whoever stands on that part of it. It moves 1 tile a turn, so it needs a road or a mole laid for it.`,
      'It cannot fight hand to hand. Keep men on foot beside it.',
    ],
  },
};
