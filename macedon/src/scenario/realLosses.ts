// What the real battles cost: each army's strength and its losses, by battle (src/engine/casualties.ts sets them beside the game's).
import type { RealBattle } from '@core/engine/casualties';

export const REAL: Record<string, RealBattle> = {
  'granicus-334bc': {
    strength: {
      macedon: { text: 'about 18,000 on the field: 13,000 foot and 5,000 horse', men: 18000 },
      persia: { text: '15,000 to 40,000 by modern estimates (Arrian: 20,000 horse and nearly 20,000 hired Greeks; Diodorus: 10,000 horse and 100,000 foot)', men: 25000 },
    },
    losses: {
      macedon: { total: '115 (Arrian: 25 Companions, 60 other horsemen and 30 foot)' },
      persia: { total: '1,000 horsemen and most of the hired Greeks, of whom 2,000 were taken alive (Arrian); 12,000 dead and 20,000 taken (Diodorus)' },
    },
    note: 'Arrian\'s Macedonian figure is believed to be low. Eight Persian commanders were killed, among them Spithridates, Mithridates and Niphates.',
  },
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
