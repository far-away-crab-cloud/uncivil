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
};
export const PAGES: Record<string, Record<string, string>> = {};
