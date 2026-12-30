// The campaigns (src/war/campaigns.ts has what is asked of them): one for each side, of the battles made so far. The battles still
// to come are in TODO.md.
import type { Plan } from '@core/war/campaignShape';

/** The year its battles are placed in time from: 1796, when he was given his first army. */
export const YEAR_ONE = 1796;

const ENDING =
  'However your battle went, this is how the real war of 1805 ended. Austria asked for a truce two days after Austerlitz and signed a peace three weeks later that cost it Venice and the Tyrol. The Russians went home. The Holy Roman Empire, which was a thousand years old, was closed down the next summer. Prussia, which had been about to join the Allies, sent its congratulations to the winner instead, and went to war with him alone a year later.';

const BATTLES = ['austerlitz-1805'];

export const PLANS: Plan[] = [
  {
    id: 'napoleon',
    name: 'The Grande Armée',
    army: 'The Grande Armée',
    of: 'napoleon',
    numeral: '',
    side: 'france',
    battles: BATTLES,
    map: 'empire',
    about: 'Lead the Emperor Napoleon\'s army. It begins with the battle he was proudest of: Austerlitz, December 1805, where he gave the Allies the high ground so that they would come down from it. More battles are on their way.',
    ending: ENDING,
  },
  {
    id: 'coalition',
    name: 'The Allies',
    army: 'The Allies',
    of: 'napoleon',
    numeral: '',
    side: 'allies',
    battles: BATTLES,
    map: 'empire',
    about: 'Lead the armies that stood against the Emperor Napoleon. It begins with the Russians and Austrians of General Kutuzov at Austerlitz, December 1805, who had the high ground, the numbers and two emperors. More battles are on their way.',
    ending: ENDING,
  },
];

/** The order of the campaigns when the whole war is played. */
export const WAR_ORDER: Record<string, string[]> = { france: ['napoleon'], allies: ['coalition'] };
