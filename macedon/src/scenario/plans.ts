// The campaigns (src/war/campaigns.ts has what is asked of them): one for each side of each war, of the battles made so far.
import type { Side } from '@core/engine/types';
import { WAR, type Plan } from '@core/war/campaignShape';
import { BIBRACTE } from './bibracte';
import { ZAMA } from './zama';
import { ROMAN_SIDES } from './dyrrhachium';

/** The year its battles are placed in time from: 338 BC, the year of Chaeronea. */
export const YEAR_ONE = -338;

const ENDING =
  'However your battle went, this is how the real one ended. King Porus was beaten, and kept his kingdom. Two months later, on the river Hyphasis, the army refused to go any further east, and King Alexander turned back. He died in Babylon three years after the Hydaspes, at thirty-two, and his generals divided what he had taken.';

/** What the two sides are called in the war with Hannibal: as its battles have it. */
const HANNIBAL_SIDES = ZAMA.sides;

const HANNIBAL_ENDING =
  'However your battle went, this is how the real war ended. Hannibal lost at Zama, and told Carthage to accept what was offered. It gave up its elephants, all but ten of its warships and everything outside Africa, and paid Rome for fifty years. Hannibal was driven out of Carthage seven years later and died in exile, by his own hand. Scipio died at about the same time, in a village, having quarreled with Rome as well.';

/** What the two sides are called over the whole war in Gaul: it was not only the Helvetii. */
const GALLIC_SIDES = { macedon: BIBRACTE.sides!.macedon!, persia: { ...BIBRACTE.sides!.persia!, name: 'Gallic', they: 'the Gauls', theirs: "the Gauls'", heads: 'Gauls', cause: 'Gallic army', brief: 'Gaul', letter: 'G', home: 'In Gaul' } };

const GALLIC_ENDING =
  'However your battle went, this is how the real war went on. The Helvetii were sent home, and the Nervii were nearly wiped out. Caesar stayed in Gaul for eight years, and conquered all of it. Plutarch says that a million people were killed and a million more were made slaves. Nobody could count them, but it was a great many. Then the Senate told him to give up his army, and he brought it to Rome instead.';

const ROMAN_ENDING =
  'However your battle went, this is how the real war went on. Pompey was killed on a beach in Egypt by people who hoped to please Caesar. His friends and his sons fought on, in Africa and then in Spain. Caesar beat them all and pardoned most of them. He was made dictator for life, which turned out to be five weeks. Some of those whom he had pardoned stabbed him in the Senate on March 15, 44 BC. He fell at the feet of a statue of Pompey.';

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
    about: 'The war with Hannibal, 218 to 202 BC. Lead the consuls who met him at the Trebia, Lake Trasimene and Cannae, Marcellus against the walls of Syracuse, Consul Nero on his march to the Metaurus, and General Scipio in Spain and at Zama.',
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
    about: 'The war with Rome, 218 to 202 BC. Lead Hannibal at the Trebia, Lake Trasimene and Cannae, hold Syracuse with the engines of Archimedes, and bring Hasdrubal over the Alps to the Metaurus. Then fight General Scipio, in Spain and at Zama.',
    ending: HANNIBAL_ENDING,
  },
  {
    id: 'caesar',
    name: 'Purely Defensive',
    army: "Caesar's Legions",
    of: 'gaul',
    numeral: '',
    side: 'macedon',
    sides: GALLIC_SIDES,
    battles: ['bibracte-58bc', 'vosges-58bc', 'sabis-57bc', 'wintercamp-54bc', 'gergovia-52bc', 'alesia-52bc'],
    map: 'gaul',
    about: 'Caesar in Gaul, from 58 BC. Lead his legions against the Helvetii, who were leaving, the Germans, who were not, and the Nervii, who live there. Hold a winter camp with straw roofs. Then follow Vercingetorix up a mountain, and to Alesia.',
    ending: GALLIC_ENDING,
  },
  {
    id: 'gaul',
    name: 'In Three Parts',
    army: 'The Gauls',
    of: 'gaul',
    numeral: '',
    side: 'persia',
    sides: GALLIC_SIDES,
    battles: ['bibracte-58bc', 'vosges-58bc', 'sabis-57bc', 'wintercamp-54bc', 'gergovia-52bc', 'alesia-52bc'],
    map: 'gaul',
    about: 'Caesar in Gaul, from 58 BC. Lead the peoples whom he came to protect: the Helvetii with their wagons, a German king with a certificate, the Nervii in their woods, Ambiorix with his good advice, and all of Gaul behind Vercingetorix, from Gergovia to Alesia.',
    ending: GALLIC_ENDING,
  },
  {
    id: 'die',
    name: 'The Die Is Cast',
    army: "Caesar's Veterans",
    of: 'gaul',
    numeral: '',
    side: 'macedon',
    sides: ROMAN_SIDES,
    battles: ['dyrrhachium-48bc', 'pharsalus-48bc', 'thapsus-46bc', 'munda-45bc'],
    map: 'innersea',
    about: 'Caesar against Pompey and the Senate, 48 to 45 BC. Caesar has brought his army home, which was not allowed. Lead it against other Romans: at Dyrrhachium and Pharsalus in Greece, at Thapsus in Africa, and up the hill at Munda in Spain.',
    ending: ROMAN_ENDING,
  },
  {
    id: 'best-men',
    name: 'The Best Men',
    army: "Pompey's Army",
    of: 'gaul',
    numeral: '',
    side: 'persia',
    sides: ROMAN_SIDES,
    battles: ['dyrrhachium-48bc', 'pharsalus-48bc', 'thapsus-46bc', 'munda-45bc'],
    map: 'innersea',
    about: 'Pompey and the Senate against Caesar, 48 to 45 BC. The name is their own. Lead Pompey the Great, who would rather wait, then a Scipio with elephants and a king who minds his clothes, and at last the sons of Pompey, who are angry.',
    ending: ROMAN_ENDING,
  },
  {
    id: WAR,
    name: 'The Whole War',
    army: 'The war for Asia',
    numeral: '',
    side: null,
    battles: null,
    map: 'asia',
    about: 'Every battle of the war, from either side.',
    ending: ENDING,
  },
];

/** The order of the campaigns when the whole war is played. */
export const WAR_ORDER: Record<Side, string[]> = { macedon: ['alexander', 'rome', 'caesar', 'die'], persia: ['darius', 'carthage', 'gaul', 'best-men'] };
