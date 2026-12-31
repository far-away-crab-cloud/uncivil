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
};
export const PAGES: Record<string, Record<string, string>> = {};
