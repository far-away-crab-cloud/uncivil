// What a side must keep of its army for the silver and the gold medal of a battle, in percent of what it began with.
// Alexander lost a few hundred of 47,000 (Arrian says 100, Curtius 300, Diodorus 500), so his goals are high. A Persian
// victory at any cost would have been wonder enough: theirs are low.
import type { Side } from '@core/engine/types';

export const GOALS: Record<string, Record<Side, [number, number]>> = {
  // Arrian counts 115 Macedonian dead at the Granicus (1.16.4); the satraps lost their army
  // nobody counts the Macedonian dead of Chaeronea
  'chaeronea-338bc': { macedon: [60, 80], persia: [45, 60] },
  'granicus-334bc': { macedon: [70, 85], persia: [45, 60] },
  // Diodorus counts 450 Macedonian dead at Issus (17.36.6), Curtius 182 (3.11.27)
  'issus-333bc': { macedon: [70, 85], persia: [45, 60] },
  // Arrian counts 20 Hypaspists dead in the assault on Tyre (2.24.4), which nobody believes
  'tyre-332bc': { macedon: [50, 70], persia: [45, 60] },
  // nobody counts the dead of the second battle at the Gates
  'gates-330bc': { macedon: [60, 80], persia: [45, 60] },
  'gaugamela-331bc': { macedon: [70, 85], persia: [45, 60] },
  // Arrian counts 310 Macedonian dead at the Hydaspes (5.18.3), Diodorus nearly 1,000 (17.89.3)
  // Hannibal lost few men at the Trebia, says Polybius, and most of them Celts (3.74.10). Ten thousand Romans got away
  'trebia-218bc': { macedon: [40, 55], persia: [55, 70] },
  // At Lake Trasimene Hannibal lost 1,500 men, says Polybius (3.85.5), or 2,500, says Livy (22.7). Six thousand Romans broke through
  'trasimene-217bc': { macedon: [35, 45], persia: [50, 65] },
  // Nobody counts who was lost in the assault on Syracuse. The Romans lost ships, and their nerve
  'syracuse-213bc': { macedon: [45, 60], persia: [40, 55] },
  // At the Metaurus Polybius has 2,000 Romans killed and 10,000 with Hasdrubal (11.3)
  'metaurus-207bc': { macedon: [50, 65], persia: [35, 45] },
  // Polybius counts about 5,700 of Hannibal's dead at Cannae (3.117.6), and of the Romans nearly everybody
  'cannae-216bc': { macedon: [45, 60], persia: [55, 70] },
  // nobody counts the dead of Ilipa
  'ilipa-206bc': { macedon: [60, 78], persia: [45, 60] },
  // Polybius counts more than 1,500 Roman dead at Zama (15.14.9)
  'zama-202bc': { macedon: [55, 75], persia: [45, 60] },
  'hydaspes-326bc': { macedon: [65, 80], persia: [45, 60] },
  // Caesar doesn't say what he lost at Bibracte, only that he stayed three days for the wounded and the dead (1.26). It was long and hard, he says
  // nor against Ariovistus, only that his left was in trouble (1.52)
  'vosges-58bc': { macedon: [50, 66], persia: [45, 60] },
  // nor at the Sabis, but in one legion hardly a centurion was unhurt (2.25)
  'sabis-57bc': { macedon: [45, 62], persia: [40, 55] },
  // at Gergovia the two that he does give are for the Romans, who lost
  'wintercamp-54bc': { macedon: [35, 50], persia: [45, 62] },
  'gergovia-52bc': { macedon: [45, 62], persia: [45, 62] },
  'alesia-52bc': { macedon: [45, 62], persia: [45, 62] },
  // Caesar lost 960 at Dyrrhachium (3.71), and 200 soldiers and some 30 centurions at Pharsalus (3.99), or 1,200 (Appian 2.82)
  'dyrrhachium-48bc': { macedon: [45, 62], persia: [50, 66] },
  // fifty men at Thapsus, if the book is to be believed (Afr. 86), and a thousand at Munda, more than ever before (Sp. 31)
  'thapsus-46bc': { macedon: [50, 66], persia: [45, 62] },
  'munda-45bc': { macedon: [50, 66], persia: [45, 62] },
  'pharsalus-48bc': { macedon: [50, 66], persia: [45, 62] },
  'bibracte-58bc': { macedon: [50, 68], persia: [40, 55] },
};
