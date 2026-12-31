// What the real battles cost: each army's strength and its losses, by battle (src/engine/casualties.ts sets them beside the game's).
import type { RealBattle } from '@core/engine/casualties';

export const REAL: Record<string, RealBattle> = {
  'montgisard-1177': {
    strength: {
      crusader: { text: '375 knights, and perhaps 2,500 to 4,000 others, whom nobody counted', men: 3500 },
      ayyubid: { text: '26,000 by William of Tyre; fewer by most modern estimates', men: 18000 },
    },
    losses: {
      crusader: { total: '1,100 killed and 750 wounded, by a letter from the Hospital in Jerusalem' },
      ayyubid: { total: 'most of the army, in the battle, the chase and the desert' },
    },
    note: 'William of Tyre says that only four or five knights fell in the first charge, and that nobody knew how many of the men on foot. That Saladin came home with a tenth of his army is what his enemies heard.',
  },
  'hattin-1187': {
    strength: {
      crusader: { text: '16,000 to 20,000 by modern estimates, about 1,200 of them knights', men: 18000 },
      ayyubid: { text: '20,000 to 40,000 by modern estimates, some 12,000 of them regular horsemen', men: 30000 },
    },
    losses: {
      crusader: { total: 'nearly all of them killed or taken; a few thousand got away at most' },
      ayyubid: { total: 'not known' },
    },
    note: 'A visitor saw the bones on the field a year later. Baha ad-Din was told by somebody he trusted of a man who led thirty prisoners along by himself, tied to one tent rope.',
  },
  'jerusalem-1187': {
    strength: {
      crusader: { text: 'a few thousand townsmen and refugees, and at first fewer than 14 knights', men: 6000 },
      ayyubid: { text: 'about 20,000', men: 20000 },
    },
    losses: {
      crusader: { total: 'not known; some 15,000 people who could not pay were sold as slaves' },
      ayyubid: { total: 'not known' },
    },
    note: 'Baha ad-Din was told that there were 60,000 people in the city, and that 3,000 Muslim prisoners were let out of it. The ransoms came to 220,000 dinars. Saladin gave them all away.',
  },
  'arsuf-1191': {
    strength: {
      crusader: { text: '11,000 to 25,000 by modern estimates, about 1,200 of them knights', men: 20000 },
      ayyubid: { text: '25,000 to 35,000 by modern estimates, most of them on horses', men: 28000 },
    },
    losses: {
      crusader: { total: 'about 700 killed, by modern estimates' },
      ayyubid: { total: 'several thousand killed; the Itinerary says 32 emirs and 7,000 others' },
    },
    note: 'The chronicles have 100,000 Crusaders and 300,000 of the enemy. Whoever counted them was busy. Saladin\'s own historian gives no figure for his losses, and says that there were a great many.',
  },
};
export const PAGES: Record<string, Record<string, string>> = {};
