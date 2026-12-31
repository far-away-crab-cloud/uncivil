// What the Unit types screen says about each kind of unit, beyond the numbers it works out from the rules. Keep the tips to what the rules really do.
import type { UnitType } from '../units';

/** The headings in the list, in order. */
export const UNIT_GROUPS = ['Ashigaru of Japan', 'Samurai of Japan', 'Standards of Japan'] as const;

export interface UnitNotes {
  group: (typeof UNIT_GROUPS)[number];
  tips: string[];
  also?: string;
  arms: { melee?: string; ranged?: string; armor: string };
  card?: string;
  small?: string;
  seen?: string;
}

const [ASHIGARU, SAMURAI, STANDARDS] = UNIT_GROUPS;

export const UNIT_NOTES: Record<UnitType, UnitNotes> = {
  yari: {
    group: ASHIGARU,
    also: "Nobunaga had his men's spears made longer than anybody else's: 18 feet and more.",
    arms: { melee: 'A spear of 15 feet or longer, brought down like a stick as often as it is thrust', armor: 'A lacquered breastplate, and an iron hat to boil the rice in (2)' },
    tips: [
      'It does 30% more to anybody on a horse.',
      'It takes objectives. Archers, gunners and riders cannot.',
      'There are always more of them. Put them in front, and the samurai where it matters.',
    ],
  },
  yumi: {
    group: ASHIGARU,
    arms: { melee: 'A short sword', ranged: 'A bow of bamboo and wood, seven feet tall', armor: 'A light breastplate and a hat (1)' },
    tips: [
      'It shoots 3 tiles, over the heads of others.',
      'It cannot move and shoot in one turn, and cannot take an objective.',
      'A wet bowstring is a poor thing. In the rain it does less damage.',
    ],
  },
  teppo: {
    group: ASHIGARU,
    also: 'Japan had more of these guns than any country in Europe within thirty years of seeing the first.',
    arms: { melee: 'The other end of the gun, and a short sword', ranged: 'A matchlock: a slow-burning cord sets off the powder', armor: 'A light breastplate and a hat (1)' },
    tips: [
      'It shoots 2 tiles, and nothing here hits harder from there.',
      'It can move and shoot in one turn, but cannot take an objective.',
      'Keep somebody with a spear in front of it. Hand to hand it does less than half as much.',
      'Look at the sky first. In the rain it does less damage.',
    ],
  },
  samurai: {
    group: SAMURAI,
    arms: { melee: 'A spear, then a long sword', armor: 'Small lacquered plates laced with silk, a helmet, and often a mask (3)' },
    tips: [
      'It hits harder than ashigaru, stands longer, and takes objectives.',
      'It can get on its horses, and down again. Either one ends its turn.',
      'Go around the paddies if there is a road. Everybody wades.',
    ],
  },
  kiba: {
    group: SAMURAI,
    also: 'Samurai often rode to a fight and got down for it. How much of it was done on horseback is still argued about.',
    arms: { melee: 'A spear, held in one hand or two', armor: 'The same as on foot, and nothing for the horse (3)' },
    tips: [
      'Start 2 tiles away or more, in the open: the charge does 25% more.',
      'With 6 tiles a turn it gets around a line. A unit hit at its side or from behind loses far more to it.',
      'Keep it off long spears, and out of rice paddies, which cost a horse 3 tiles of its move.',
      'It can get down and fight on foot, and take an objective then.',
    ],
  },
  hatamoto: {
    group: SAMURAI,
    also: 'The word means "at the foot of the flag."',
    arms: { melee: 'A spear or a long-handled blade, and two swords', armor: 'The best there is, and a silk cloak on a frame that catches arrows (4)' },
    tips: [
      'With 9 Nerve it stays where others run.',
      'It does not get on horses. Nobody on foot hits harder.',
      'When a lord is with it and it is destroyed, the lord is dead. Think before you send it anywhere.',
    ],
  },
  umajirushi: {
    group: STANDARDS,
    also: "Nobunaga's was a golden umbrella. Hideyoshi's would be a golden gourd, and Ieyasu's a golden fan.",
    arms: { melee: 'The spears of those around it', armor: 'Good armor, and both hands full (3)' },
    tips: [
      'A unit beside it is far less likely to run.',
      'Keep it right behind the men who go in first.',
      'It is not much in a fight, and does not take objectives.',
    ],
  },
};
