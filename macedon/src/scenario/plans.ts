// The campaigns of this war (src/war/campaigns.ts has what is asked of them): one for each side, of the battles made so far.
import type { Side } from '@core/engine/types';
import { WAR, type Plan } from '@core/war/campaignShape';

/** The year its battles are placed in time from: 334 BC, when Alexander crossed into Asia. */
export const YEAR_ONE = -334;

const ENDING =
  'However your battle went, this is how the real one ended. The Great King fled the field, and his army broke up behind him. Babylon and Susa opened their gates to King Alexander within weeks, and Persepolis was burned in the spring. Darius was murdered by his own satrap Bessus the next summer. Alexander marched on as far as India, and died in Babylon eight years after Gaugamela, at thirty-two.';

export const PLANS: Plan[] = [
  {
    id: 'alexander',
    name: 'The Army of Macedon',
    army: 'The Army of Macedon',
    numeral: '',
    side: 'macedon',
    battles: ['granicus-334bc', 'issus-333bc', 'gaugamela-331bc', 'gates-330bc', 'hydaspes-326bc'],
    map: 'asia',
    about: 'From the Hellespont to India, 334 to 326 BC. Lead King Alexander across the Granicus against the satraps of the coast, twice against the Great King himself, through the mountains to his capital, and against the elephants of King Porus.',
    ending: ENDING,
  },
  {
    id: 'darius',
    name: "The Great King's Army",
    army: "The Great King's Army",
    numeral: '',
    side: 'persia',
    battles: ['granicus-334bc', 'issus-333bc', 'gaugamela-331bc', 'gates-330bc', 'hydaspes-326bc'],
    map: 'asia',
    about: 'From the Hellespont to India, 334 to 326 BC. Lead the satraps of the coast, then Darius, the Great King, twice, the Satrap of Persis at the gates of Persepolis, and King Porus of India, against a man who has not lost a battle yet.',
    ending: ENDING,
  },
  {
    id: WAR,
    name: 'The Whole War',
    army: 'The war for Asia',
    numeral: '',
    side: null,
    battles: null,
    map: 'war',
    about: 'Every battle of the war, from either side.',
    ending: ENDING,
  },
];

/** The order of the campaigns when the whole war is played. */
export const WAR_ORDER: Record<Side, string[]> = { macedon: ['alexander'], persia: ['darius'] };
