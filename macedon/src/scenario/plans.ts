// The campaigns of this war (src/war/campaigns.ts has what is asked of them): one for each side, of the battles made so far.
import type { Side } from '@core/engine/types';
import { WAR, type Plan } from '@core/war/campaignShape';

/** The year its battles are placed in time from: 338 BC, the year of Chaeronea. */
export const YEAR_ONE = -338;

const ENDING =
  'However your battle went, this is how the real one ended. King Porus was beaten, and kept his kingdom. Two months later, on the river Hyphasis, the army refused to go any further east, and King Alexander turned back. He died in Babylon three years after the Hydaspes, at thirty-two, and his generals divided what he had taken.';

export const PLANS: Plan[] = [
  {
    id: 'alexander',
    name: 'The Army of Macedon',
    army: 'The Army of Macedon',
    numeral: '',
    side: 'macedon',
    battles: ['chaeronea-338bc', 'granicus-334bc', 'issus-333bc', 'tyre-332bc', 'gaugamela-331bc', 'gates-330bc', 'hydaspes-326bc'],
    map: 'asia',
    about: 'From Greece to India, 338 to 326 BC. Lead King Philip against Athens and Thebes, and then his son Alexander against the satraps, the Great King and the elephants of King Porus.',
    ending: ENDING,
  },
  {
    id: 'darius',
    name: "The Great King's Army",
    army: "The Great King's Army",
    numeral: '',
    side: 'persia',
    battles: ['chaeronea-338bc', 'granicus-334bc', 'issus-333bc', 'tyre-332bc', 'gaugamela-331bc', 'gates-330bc', 'hydaspes-326bc'],
    map: 'asia',
    about: 'From Greece to India, 338 to 326 BC. Lead Athens and Thebes, the satraps of the coast, the Great King and King Porus of India against the kings of Macedon, father and son.',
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
