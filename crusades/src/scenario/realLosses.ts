// What the real battles cost: each army's strength and its losses, by battle (src/engine/casualties.ts sets them beside the game's).
import type { RealBattle } from '@core/engine/casualties';

export const REAL: Record<string, RealBattle> = {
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
