// The campaigns (src/war/campaigns.ts has what is asked of them): one for each side, of the battles made so far. The battles still
// to come are in TODO.md.
import type { Plan } from '@core/war/campaignShape';

/** The year its battles are placed in time from: 1560, when Nobunaga went up the hill. */
export const YEAR_ONE = 1560;

const ENDING =
  'However your battle went, this is how the real wars ended. Nobunaga marched to Kyoto in 1568 with a shogun in his baggage, and five years later sent him home: there was no shogun for thirty years. He had a third of Japan when one of his own generals killed him in 1582. Hideyoshi, who had begun as his sandal bearer, caught that general within two weeks, and had all of Japan by 1590. He died and left a boy of five. In 1600 the lords met at Sekigahara to settle who would look after the boy, and Tokugawa Ieyasu won. Three years later he was shogun. He had waited since Okehazama.';

const BATTLES = ['okehazama-1560', 'mikatagahara-1573', 'nagashino-1575', 'yamazaki-1582'];

export const PLANS: Plan[] = [
  {
    id: 'cuckoo',
    name: 'If the Cuckoo Does Not Sing',
    army: 'The Three Unifiers',
    of: 'sengoku',
    numeral: '',
    side: 'unifier',
    battles: BATTLES,
    map: 'tokai',
    about: 'Put Japan together again, with the three men who did it: Oda Nobunaga, Toyotomi Hideyoshi and Tokugawa Ieyasu. It begins at Okehazama, 1560, with 2,000 men, a hill, and a cloudburst. More battles follow, as far as Sekigahara, 1600.',
    ending: ENDING,
  },
  {
    id: 'in-the-way',
    name: 'In the Way',
    army: 'The other lords',
    of: 'sengoku',
    numeral: '',
    side: 'warlord',
    battles: BATTLES,
    map: 'tokai',
    about: 'Lead the great lords who stood in the way of the three unifiers. The first is Imagawa Yoshimoto at Okehazama, 1560. He has 25,000 men, three provinces and a good lunch, and only has to keep his head. More battles follow, as far as Sekigahara, 1600.',
    ending: ENDING,
  },
];

/** The order of the campaigns when the whole war is played. */
export const WAR_ORDER: Record<string, string[]> = { unifier: ['cuckoo'], warlord: ['in-the-way'] };
