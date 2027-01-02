// What the Unit types screen says about each kind of unit, beyond the numbers it works out from the rules. Keep the tips to what the rules really do.
import type { UnitType } from '../units';

/** The headings in the list, in order. */
export const UNIT_GROUPS = ['Foot of the Empire wars', 'Horse of the Empire wars', 'Guns of the Empire wars'] as const;

export interface UnitNotes {
  group: (typeof UNIT_GROUPS)[number];
  tips: string[];
  also?: string;
  arms: { melee?: string; ranged?: string; armor: string };
  card?: string;
  small?: string;
  seen?: string;
}

const [FOOT, HORSE, GUNS] = UNIT_GROUPS;

export const UNIT_NOTES: Record<UnitType, UnitNotes> = {
  fusilier: {
    group: FOOT,
    arms: { melee: 'The bayonet, and the musket as a club', ranged: 'A smoothbore musket, two or three shots a minute', armor: 'None: a wool coat' },
    tips: [
      'Bring it to the objective: it and the other men on foot are who can take one.',
      'Muskets reach 2 tiles. The bayonet does more, to an enemy beside it, and its men answer in kind.',
      'Soften the enemy with guns first, then go in from two sides.',
      'Keep its sides covered. Cavalry does twice the extra damage there.',
    ],
  },
  voltigeur: {
    group: FOOT,
    also: 'French light infantry, Russian and Austrian jaegers, and the border soldiers of Hungary.',
    arms: { melee: 'The bayonet, or a short sword', ranged: 'A light musket, and a few rifles among the Allies', armor: 'None: a wool coat' },
    tips: [
      'Put it in a village, a farm or woods, where it has 1 star of cover more than the line.',
      'It hits harder than the line from 2 tiles away, and guns most of all.',
      'With 5 tiles a turn, it is at the bridge first.',
    ],
  },
  guardsman: {
    group: FOOT,
    also: 'Of the French Guard, no man had served less than ten years.',
    arms: { melee: 'The bayonet, and a short saber', ranged: 'A smoothbore musket of the best make', armor: 'None: a wool coat, and a bearskin' },
    tips: [
      'Keep it back until you know where the day will be decided. Then send it there.',
      'It takes and holds an objective better than anybody else.',
      'It is worth more to the enemy too. Do not leave it out in front of guns.',
    ],
  },
  cuirassier: {
    group: HORSE,
    arms: { melee: 'A long straight sword, for thrusting', armor: 'A steel breastplate and helmet (4)' },
    tips: [
      'Start 2 tiles away or more, in the open: the charge does 35% more.',
      'It beats other cavalry, and rides down guns.',
      'Its armor turns musket balls and sabers, and helps little against cannon.',
      'It cannot take an objective from the saddle. Dismount it there first.',
    ],
  },
  dragoon: {
    group: HORSE,
    also: 'The Russian heavy cavalry fights as dragoons: it had given up its armor in 1801.',
    arms: { melee: 'A long sword', ranged: 'On foot, a dragoon musket', armor: 'A brass helmet' },
    tips: [
      'Ride to an objective ahead of the infantry and get down there. On the next turn it can start taking it.',
      'From 2 tiles away or more it charges, for 25% more in the open.',
      'Strike at the side of a unit or from behind.',
    ],
  },
  footdragoon: {
    group: HORSE,
    arms: { melee: 'The bayonet', ranged: 'A dragoon musket', armor: 'A brass helmet' },
    seen: 'Wherever there is cavalry',
    tips: [
      'It can take an objective, and hold a village until the infantry comes.',
      'It hits less hard than the line. Mount again when the infantry is there.',
    ],
  },
  hussar: {
    group: HORSE,
    also: 'Hussars, chasseurs, and the lancers whom the Allies call uhlans.',
    arms: { melee: 'A curved saber, or a lance', armor: 'None: a short jacket, and a second one over the shoulder' },
    tips: [
      'With 8 tiles a turn it can be behind the enemy before he has turned round. That is where it does the most.',
      'Send it at guns that nobody is watching.',
      'Do not ride at the front of a line that is fresh.',
    ],
  },
  cossack: {
    group: HORSE,
    arms: { melee: 'A lance of ten feet, and a saber', armor: 'None' },
    tips: [
      'Go around. Guns, and units with little health left, are what it is for.',
      'It does the least damage of any cavalry, and loses heart soonest.',
    ],
  },
  fieldgun: {
    group: GUNS,
    arms: { ranged: 'Cannon that throw balls of 6 to 12 pounds, and howitzers', armor: 'None' },
    tips: [
      'Get it onto a hill early: from there it reaches 4 tiles.',
      'It fires from where it stands, or moves. Not both in a turn.',
      'Two or three batteries at one unit open a hole that the infantry can go through.',
      'Keep somebody in front of it. It has no answer to an enemy beside it.',
    ],
  },
  horsegun: {
    group: GUNS,
    arms: { ranged: 'Light cannon, with every gunner on a horse', armor: 'None' },
    tips: [
      'It can move and fire in one turn: bring it up behind an attack.',
      'It reaches 2 tiles, which is as far as muskets do. Fire, and let somebody else stand in front.',
    ],
  },
};
