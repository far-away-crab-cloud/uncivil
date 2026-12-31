// The campaigns (src/war/campaigns.ts has what is asked of them): one for each side, of the battles made so far. The battles still
// to come are in TODO.md.
import type { Plan } from '@core/war/campaignShape';

/** The year its battles are placed in time from: 1796, when he was given his first army. */
export const YEAR_ONE = 1796;

const ENDING =
  'However your battle went, this is how the real war of 1807 ended. Eleven days after Friedland the Emperor Napoleon and Tsar Alexander met on a raft on the Niemen, and signed a peace at Tilsit. Prussia lost half of its land. Russia promised not to trade with England any more. The two emperors liked each other very much, and wrote each other long letters. It lasted five years.';

const BATTLES = ['rivoli-1797', 'pyramids-1798', 'marengo-1800', 'austerlitz-1805', 'friedland-1807'];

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
    about: 'Follow Napoleon from the start: a general of twenty-seven at Rivoli in 1797, in a woolen coat in Egypt in 1798, a First Consul nearly out of work at Marengo in 1800, and an emperor at Austerlitz in 1805 and at Friedland in 1807. More battles are on their way.',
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
    about: 'Lead the armies that stood against Napoleon: the Austrians at Rivoli in 1797 and at Marengo in 1800, the Mamluks at the Pyramids in 1798, two emperors at Austerlitz in 1805, and the Russians at Friedland in 1807. More battles are on their way.',
    ending: ENDING,
  },
];

/** The order of the campaigns when the whole war is played. */
export const WAR_ORDER: Record<string, string[]> = { france: ['napoleon'], allies: ['coalition'] };
