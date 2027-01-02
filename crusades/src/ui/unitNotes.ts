// What the Unit types screen says about each kind of unit, beyond the numbers it works out from the rules. Keep the tips to what the rules really do.
import { ON_TARGET } from '@core/engine/rules';
import { BATTER } from '@core/engine/works';
import type { UnitType } from '../units';

/** The headings in the list, in order. */
export const UNIT_GROUPS = ['Foot of the Crusades', 'Horse of the Crusades', 'Banners of the Crusades', 'Sieges of the Crusades'] as const;

export interface UnitNotes {
  group: (typeof UNIT_GROUPS)[number];
  tips: string[];
  also?: string;
  arms: { melee?: string; ranged?: string; armor: string };
  card?: string;
  small?: string;
  seen?: string;
}

const [FOOT, HORSE, BANNERS, SIEGES] = UNIT_GROUPS;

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
      'It can take an objective, and shoot at whoever comes to take it back.',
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
      'Knights and mamluks can get down to hold a place, or to take an objective, and mount again later. Either one ends their turn.',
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
      'They can get down and fight on foot, and take an objective then.',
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
  wallguard: {
    group: SIEGES,
    also: 'In Jerusalem they were bakers, tailors and boys. In Acre they were soldiers, and held out for two years.',
    arms: { melee: 'A spear, an ax, or a kitchen knife', ranged: 'Stones, a few crossbows, boiling water', armor: 'An iron hat, and the wall (2)' },
    card: 'Only they stand on a city wall',
    tips: [
      'On the wall it has 3 stars of cover, and it reaches 2 tiles. Foot bowmen reach 3.',
      'Throw things at the miners first. They are what brings a wall down.',
      'When the wall under it falls it stands in the breach, with 1 star. That is where the enemy will come in.',
    ],
  },
  miner: {
    group: SIEGES,
    arms: { melee: 'A pick', armor: 'A roof of planks and hides, carried over their heads (3)' },
    card: `Digs down a wall next to it: up to -${BATTER} strength a turn`,
    tips: [
      `Next to a city wall it takes up to ${BATTER} off its strength each turn, less when it is hurt, and hurts whoever stands on that part of it.`,
      'It can move and dig in the same turn.',
      'It is no good in a fight, and cannot take an objective. Keep bowmen behind it, to shoot at the men on the wall.',
    ],
  },
  mangonel: {
    group: SIEGES,
    arms: { ranged: 'Stones as heavy as a man', armor: 'None: it is made of heavy beams (3)' },
    card: `Batters a wall: up to -${BATTER} strength a turn. Stuns`,
    tips: [
      'It throws stones 2 to 5 tiles, over a wall too, and cannot move and throw in the same turn. It moves 1 tile.',
      `A stone thrown at a unit that is not on a wall does huge damage, but only ${ON_TARGET * 100}% come down on it. The rest land on a tile around it, and hit whoever is there, your own men too.`,
      `A stone thrown at a city wall never misses: up to ${BATTER} off the wall's strength, and huge damage to whoever stands on that part of it.`,
      'It cannot fight hand to hand. Keep men on foot beside it.',
    ],
  },
};
