// What the real battles cost: each army's strength and its losses, by battle (src/engine/casualties.ts sets them beside the game's).
import type { RealBattle } from '@core/engine/casualties';

export const REAL: Record<string, RealBattle> = {
  'okehazama-1560': {
    strength: {
      unifier: { text: '2,000 to 3,000', men: 2500 },
      warlord: { text: '5,000 to 6,000 with Yoshimoto, of an army of about 25,000', men: 5500 },
    },
    losses: {
      unifier: { total: 'not known; one later list has 990' },
      warlord: { total: '2,500 to 3,000 killed' },
    },
    note: 'Nobunaga had the heads counted and looked at on the next day, and a mound made for the dead. The Shincho-ko ki says that there were more than 3,000.',
  },
  'mikatagahara-1573': {
    strength: {
      unifier: { text: 'about 11,000, 3,000 of them from Nobunaga; some accounts have up to 28,000', men: 11000 },
      warlord: { text: '27,000 to 43,000', men: 27000 },
    },
    losses: {
      unifier: { total: '1,000 to 2,000 killed; other lists have 500, or thousands' },
      warlord: { total: '200 to 500 killed' },
    },
    note: 'Every account counts differently. The Mikawa Monogatari, which the brother of one of the generals wrote, says that Ieyasu came home with five men, and that the others found their way back in the night.',
  },
  'nagashino-1575': {
    strength: {
      unifier: { text: 'about 38,000, 8,000 of them Tokugawa; some lists have 72,000', men: 38000 },
      warlord: { text: '15,000, of whom 12,000 fought at the fence', men: 15000 },
    },
    losses: {
      unifier: { total: 'not known' },
      warlord: { total: 'up to 10,000 killed' },
    },
    note: 'The figure for the Takeda is that of the Shincho-ko ki, and most historians think it is too high. What nobody doubts is the list of the generals: Yamagata, Baba, Naito, Hara, Tsuchiya, Saegusa and two of the Sanada, all on one day.',
  },
  'yamazaki-1582': {
    strength: {
      unifier: { text: '20,000 to 40,000', men: 36500 },
      warlord: { text: '10,000 to 16,000', men: 16000 },
    },
    losses: {
      unifier: { total: 'about 3,300 killed' },
      warlord: { total: 'about 3,000 killed' },
    },
    note: 'Both figures are what is said, and nobody says who counted. In the night after it Mitsuhide\'s army went home by itself: some 700 were left in Shoryuji Castle.',
  },
  'nagakute-1584': {
    strength: {
      unifier: { text: 'about 14,000', men: 14000 },
      warlord: { text: '20,000', men: 20000 },
    },
    losses: {
      unifier: { total: 'about 590 killed' },
      warlord: { total: 'about 2,500 killed' },
    },
    note: 'One account has 10,000 dead for the column, which would be half of it. The 240 men of Iwasaki Castle, who were nearly all killed, are probably not in the 590.',
  },
  'sekigahara-1600': {
    strength: {
      unifier: { text: '75,000 to 104,000', men: 75000 },
      warlord: { text: 'about 80,000', men: 81900 },
    },
    losses: {
      unifier: { total: '4,000 to 10,000 killed' },
      warlord: { total: '8,000 to 32,000 killed' },
    },
    note: 'Nobody counted, and the estimates are far apart. Of the 80,000 men of the West more than half never fought for it: they stood on Mount Nangu, or changed sides.',
  },
};
export const PAGES: Record<string, Record<string, string>> = {};
