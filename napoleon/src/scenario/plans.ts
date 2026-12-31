// The campaigns (src/war/campaigns.ts has what is asked of them): one for each side, of the same seven battles.
import type { Plan } from '@core/war/campaignShape';

/** The year its battles are placed in time from: 1796, when he was given his first army. */
export const YEAR_ONE = 1796;

const ENDING =
  'However your battles went, this is how it really ended. Four days after Waterloo the Emperor Napoleon gave up the throne, and three weeks later he went aboard an English ship. They took him to Saint Helena, a rock in the South Atlantic, where he complained about the damp, quarreled with the governor about dinner, and dictated how he had won everything. He died there in 1821. His version sold very well. The great powers did not fight each other in Europe again for almost forty years.';

const BATTLES = ['rivoli-1797', 'pyramids-1798', 'marengo-1800', 'austerlitz-1805', 'friedland-1807', 'borodino-1812', 'waterloo-1815'];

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
    about: 'Follow Napoleon from the first big battle to the last: a general of twenty-seven at Rivoli in 1797, then the Pyramids and Marengo, an emperor at Austerlitz and Friedland, a long way from home at Borodino in 1812, and back for a hundred days at Waterloo in 1815.',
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
    about: 'Lead everybody who stood against Napoleon: the Austrians at Rivoli and Marengo, the Mamluks at the Pyramids, two emperors at Austerlitz, the Russians at Friedland and Borodino, and the Duke of Wellington and Marshal Blücher at Waterloo.',
    ending: ENDING,
  },
];

/** The order of the campaigns when the whole war is played. */
export const WAR_ORDER: Record<string, string[]> = { france: ['napoleon'], allies: ['coalition'] };
