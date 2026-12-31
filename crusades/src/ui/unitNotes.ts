// What the Unit types screen says about each kind of unit, beyond the numbers it works out from the rules. Keep the tips to what the rules really do.
import type { UnitType } from '../units';

/** The headings in the list, in order. */
export const UNIT_GROUPS = ['Foot of the Crusades', 'Horse of the Crusades', 'Banners of the Crusades'] as const;

export interface UnitNotes {
  group: (typeof UNIT_GROUPS)[number];
  tips: string[];
  also?: string;
  arms: { melee?: string; ranged?: string; armor: string };
  card?: string;
  small?: string;
  seen?: string;
}

const [FOOT, HORSE, BANNERS] = UNIT_GROUPS;

export const UNIT_NOTES: Record<UnitType, UnitNotes> = {
  spearman: {
    group: FOOT,
    arms: { melee: 'A spear longer than a man', armor: 'Felt or padded linen, a mail shirt if he can pay for it, a shield (2)' },
    tips: [
      'It does 25% more to anybody on a horse.',
      'Put a line of them between the enemy and your knights or your bowmen.',
      'It takes objectives. No unit on a horse can.',
      'It cannot reach whoever stands 2 tiles away and shoots. Keep crossbowmen beside it.',
    ],
  },
  crossbow: {
    group: FOOT,
    arms: { melee: 'A short sword', ranged: 'A crossbow, spanned with both hands and a foot', armor: 'Felt, and an iron hat (2)' },
    tips: [
      'It reaches 2 tiles, and does more there than hand to hand.',
      'It answers mounted bowmen when they shoot from 2 tiles away. Few others can.',
      'It cannot take an objective.',
    ],
  },
  bowman: {
    group: FOOT,
    also: "In Saladin's army they are Nubians from the upper Nile, and Bedouin on foot.",
    arms: { melee: 'A knife', ranged: 'A bow', armor: 'None: a shirt' },
    tips: [
      'It shoots 3 tiles, over the heads of others.',
      'It cannot move and shoot in one turn.',
      'Never leave it where a horse can get at it.',
    ],
  },
  footknight: {
    group: FOOT,
    arms: { melee: 'A long sword, or an ax', armor: 'Mail from head to foot, a great helmet and a shield (4)' },
    tips: [
      'Knights can get down to hold a place, or to take an objective, and mount again later. Either one ends their turn.',
      'Nobody on foot is harder to hurt. Few are slower.',
    ],
  },
  knight: {
    group: HORSE,
    arms: { melee: 'A lance under the arm, then a sword', armor: 'Mail from head to foot, and a great helmet (4)' },
    tips: [
      'Start 2 tiles away or more, in the open: the charge does 35% more.',
      'Mounted bowmen ride off after they shoot. Charge what stands behind them.',
      'Keep them behind the spearmen until you mean it. Arrows are hard on horses.',
      'They can get down and fight on foot, and take an objective then.',
    ],
  },
  brother: {
    group: HORSE,
    also: 'The Templars wear white with a red cross, the Hospitallers black with a white one.',
    arms: { melee: 'A lance under the arm, then a sword', armor: 'Mail from head to foot, and a great helmet (4)' },
    tips: [
      'They charge like other knights, for 35% more.',
      'With 9 Nerve they stay where others run. Put them where it will be worst.',
      'They do not get down from their horses, so they cannot take an objective.',
    ],
  },
  mountedbow: {
    group: HORSE,
    also: 'Those on the Crusader side are called turcopoles: men of the country, hired to fight as the Turks do.',
    arms: { melee: 'A light saber', ranged: 'A short bow of horn and sinew, shot at a gallop', armor: 'None' },
    tips: [
      'Ride up to 3 tiles, shoot from 2 tiles away, and it goes back to where it started by itself.',
      'If it rides farther than half its move, or attacks the next tile, it stays where it is.',
      'Send it at spearmen and knights, who cannot answer from 2 tiles away. Crossbowmen can.',
      'A few arrows do little. Shoot at one unit with all of them.',
    ],
  },
  mamluk: {
    group: HORSE,
    also: 'The horsemen of the emirs fight the same way, and are shown as mamluks here.',
    arms: { melee: 'A lance, a sword and a mace', ranged: 'A short bow', armor: 'Mail or small plates, and a helmet (3)' },
    tips: [
      'It can shoot from 2 tiles away, or go in. In the open its charge does 20% more.',
      'It does not ride back after it shoots. That is what mounted bowmen are for.',
      'Do not wait in front of knights who have room to charge. Shoot first, or strike from the side.',
    ],
  },
  raider: {
    group: HORSE,
    also: 'Kurds from the mountains north of Mosul, and Bedouin from the desert.',
    arms: { melee: 'A light lance and a saber', armor: 'None' },
    tips: [
      'With 8 tiles a turn it can get around almost anybody.',
      'It does 25% less to men on foot. Bowmen, and units with little health left, are what it is for.',
    ],
  },
  standard: {
    group: BANNERS,
    also: "Richard's was as tall as a ship's mast, on a wagon plated with iron. Beside Saladin's, the drums never stopped.",
    arms: { melee: 'The swords and spears of those who guard it', armor: 'Mail and shields, and a wagon in the way (3)' },
    tips: [
      'A unit beside it is far less likely to run.',
      'It is hard to hurt, but slow, and does not take objectives. Do not leave it alone.',
      'It is where an army that has been scattered comes together again.',
    ],
  },
};
