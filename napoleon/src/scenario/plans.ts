// The campaigns (src/war/campaigns.ts has what is asked of them): one for each side, of the battles made so far. The battles still
// to come are in TODO.md.
import type { Plan } from '@core/war/campaignShape';

/** The year its battles are placed in time from: 1796, when he was given his first army. */
export const YEAR_ONE = 1796;

const ENDING =
  'However your battle went, this is how the real war of 1812 went on. The French sat in a burned Moscow for five weeks and waited for the Tsar to write. He did not write. They left in October, too late, by the road that they had come by. Of some half a million men who had gone into Russia, fewer than a hundred thousand came out. Then everybody else in Europe remembered what they had against the Emperor Napoleon.';

const BATTLES = ['rivoli-1797', 'pyramids-1798', 'marengo-1800', 'austerlitz-1805', 'friedland-1807', 'borodino-1812'];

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
    about: 'Follow Napoleon from the start: a general of twenty-seven at Rivoli in 1797, in a woolen coat in Egypt, nearly out of work at Marengo in 1800, an emperor at Austerlitz in 1805 and at Friedland in 1807, and a long way from home at Borodino in 1812. One more battle is on its way.',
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
    about: 'Lead the armies that stood against Napoleon: the Austrians at Rivoli and Marengo, the Mamluks at the Pyramids, two emperors at Austerlitz, and the Russians at Friedland and at Borodino. One more battle is on its way.',
    ending: ENDING,
  },
];

/** The order of the campaigns when the whole war is played. */
export const WAR_ORDER: Record<string, string[]> = { france: ['napoleon'], allies: ['coalition'] };
