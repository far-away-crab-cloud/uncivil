// What the real battles cost: each army's strength and its losses, by battle (src/engine/casualties.ts sets them beside the game's).
import type { RealBattle } from '@core/engine/casualties';

export const REAL: Record<string, RealBattle> = {
  'gaugamela-331bc': {
    strength: {
      macedon: { text: 'about 47,000 (Arrian: 7,000 horse and 40,000 foot)', men: 47000 },
      persia: { text: '50,000 to 120,000 by modern estimates (Arrian: 40,000 horse and 1,000,000 foot)', men: 90000 },
    },
    losses: {
      macedon: { total: '100 (Arrian), 300 (Curtius) or 500 (Diodorus)' },
      persia: { total: '40,000 (Curtius), 90,000 (Diodorus) or 300,000 (Arrian)' },
    },
    note: 'No two ancient writers agree, and none of them was there. The Macedonian figures are believed to be low and the Persian ones far too high.',
  },
};

/** Pages other than Wikipedia that a note names as its source, by battle. */
export const PAGES: Record<string, Record<string, string>> = {};
