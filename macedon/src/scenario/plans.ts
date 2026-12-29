// The campaigns (src/war/campaigns.ts has what is asked of them): one for each side of each war, of the battles made so far.
import type { Side } from '@core/engine/types';
import { WAR, type Plan } from '@core/war/campaignShape';
import { ZAMA } from './zama';

/** The year its battles are placed in time from: 338 BC, the year of Chaeronea. */
export const YEAR_ONE = -338;

const ENDING =
  'However your battle went, this is how the real one ended. King Porus was beaten, and kept his kingdom. Two months later, on the river Hyphasis, the army refused to go any further east, and King Alexander turned back. He died in Babylon three years after the Hydaspes, at thirty-two, and his generals divided what he had taken.';

/** What the two sides are called in the war with Hannibal: as its battles have it. */
const HANNIBAL_SIDES = ZAMA.sides;

const HANNIBAL_ENDING =
  'However your battle went, this is how the real war ended. Hannibal lost at Zama, and told Carthage to accept what was offered. It gave up its elephants, all but ten of its warships and everything outside Africa, and paid Rome for fifty years. Hannibal was driven out of Carthage seven years later and died in exile, by his own hand. Scipio died at about the same time, in a village, having quarrelled with Rome as well.';

export const PLANS: Plan[] = [
  {
    id: 'alexander',
    name: 'The Army of Macedon',
    army: 'The Army of Macedon',
    of: 'asia',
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
    of: 'asia',
    numeral: '',
    side: 'persia',
    battles: ['chaeronea-338bc', 'granicus-334bc', 'issus-333bc', 'tyre-332bc', 'gaugamela-331bc', 'gates-330bc', 'hydaspes-326bc'],
    map: 'asia',
    about: 'From Greece to India, 338 to 326 BC. Lead Athens and Thebes, the satraps of the coast, the Great King and King Porus of India against the kings of Macedon, father and son.',
    ending: ENDING,
  },
  {
    id: 'rome',
    name: 'The Legions of Rome',
    army: 'The Legions of Rome',
    of: 'hannibal',
    numeral: '',
    side: 'macedon',
    sides: HANNIBAL_SIDES,
    battles: ['trebia-218bc', 'trasimene-217bc', 'cannae-216bc', 'syracuse-213bc', 'metaurus-207bc', 'ilipa-206bc', 'zama-202bc'],
    map: 'west',
    about: 'The war with Hannibal, 218 to 202 BC. Get the legions of Consul Sempronius away from Hannibal at the Trebia, hold the shore of Lake Trasimene with Consul Flaminius, lead Consul Varro against him at Cannae, storm the walls of Syracuse with Marcellus, march with Consul Nero to the Metaurus, then lead General Scipio against the last army of Carthage in Spain, at Ilipa, and against Hannibal at Zama.',
    ending: HANNIBAL_ENDING,
  },
  {
    id: 'carthage',
    name: "Hannibal's Army",
    army: "Hannibal's Army",
    of: 'hannibal',
    numeral: '',
    side: 'persia',
    sides: HANNIBAL_SIDES,
    battles: ['trebia-218bc', 'trasimene-217bc', 'cannae-216bc', 'syracuse-213bc', 'metaurus-207bc', 'ilipa-206bc', 'zama-202bc'],
    map: 'west',
    about: 'The war with Rome, 218 to 202 BC. Lead Hannibal in the snow at the Trebia, in the mist at Lake Trasimene and against eight legions at Cannae, hold Syracuse with the engines of Archimedes, lead his brother Hasdrubal against two consuls at the Metaurus, then Hasdrubal son of Gesco against General Scipio at Ilipa, in Spain, and Hannibal against him at Zama.',
    ending: HANNIBAL_ENDING,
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
export const WAR_ORDER: Record<Side, string[]> = { macedon: ['alexander', 'rome'], persia: ['darius', 'carthage'] };
