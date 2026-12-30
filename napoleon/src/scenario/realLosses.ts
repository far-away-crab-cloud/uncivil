// What the real battles cost: each army's strength and its losses, by battle (src/engine/casualties.ts sets them beside the game's).
import type { RealBattle } from '@core/engine/casualties';

export const REAL: Record<string, RealBattle> = {
  'austerlitz-1805': {
    strength: {
      france: { text: '65,000 to 75,000, of whom perhaps 45,000 really fought (Thiers)', men: 73000 },
      allies: { text: '73,000 to 95,000, about a fifth of them Austrians', men: 85000 },
    },
    losses: {
      france: { total: '8,000 to 9,000 killed, wounded and missing (the bulletin: 2,400)' },
      allies: { total: '27,000 to 36,000, of them 12,000 to 20,000 prisoners, and some 180 guns' },
    },
    note: 'Napoleon\'s bulletin says that 20,000 Russians drowned in the ponds. When these were drained a few days later, some 30 guns, 150 horses and two or three men were found.',
  },
};
export const PAGES: Record<string, Record<string, string>> = {};
