// The campaigns (src/war/campaigns.ts has what is asked of them): one for each side, of the battles made so far. The battles still
// to come are in TODO.md.
import type { Plan } from '@core/war/campaignShape';

/** The year its battles are placed in time from: 1796, when he was given his first army. */
export const YEAR_ONE = 1796;

const ENDING =
  'However your battle went, this is how the real war of 1805 ended. Austria asked for a truce two days after Austerlitz and signed a peace three weeks later that cost it Venice and the Tyrol. The Russians went home. The Holy Roman Empire, which was a thousand years old, was closed down the next summer. Prussia, which had been about to join the Allies, sent its congratulations to the winner instead, and went to war with him alone a year later.';

const BATTLES = ['rivoli-1797', 'pyramids-1798', 'austerlitz-1805'];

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
    about: 'Follow Napoleon from the beginning: a general of twenty-seven with six Austrian columns around him at Rivoli in 1797, a conqueror in a woolen coat in Egypt in 1798, and an emperor at Austerlitz in 1805. More battles are on their way.',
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
    about: 'Lead the armies that stood against Napoleon. General Alvinczi has him surrounded at Rivoli in 1797, Murad Bey has the best horsemen in the world in 1798, and General Kutuzov has two emperors to help him at Austerlitz in 1805. More battles are on their way.',
    ending: ENDING,
  },
];

/** The order of the campaigns when the whole war is played. */
export const WAR_ORDER: Record<string, string[]> = { france: ['napoleon'], allies: ['coalition'] };
