// What the generals of this war are like, for the computer that plays them and for their pages on the People screen: every trait from 1 to 5
// (src/engine/manner.ts says what each level does). A battle names the general of each side in `chief`. They are judged by the battles they are in
// here, and what each is judged by stands above him, with what was read for it: mostly articles of the English Wikipedia. A trait it says nothing
// about has its middle level, 3, or 1 for reserve and confidence. Of whom nothing is told that shows how he led, nobody has been rated.

import type { Levels } from '@core/engine/manner';

export const MANNERS: Record<string, Levels> = {
  // On the battlefield, not off it. At Gaugamela he turned down an attack by night, soundly as Arrian judges it (3.10), rode in at once when a gap
  // opened (3.14), and gave up the chase of Darius to go back and help Parmenion (3.15). He was not beyond being caught: at the Persian Gates he
  // led the army up to the wall under the stones, went back to his camp, and then found the path around (3.18).
  alexander: { sees: 4, timing: 5, courage: 5, tenacity: 5, odds: 2, patience: 2, losses: 2, reserve: 1, confidence: 1 },
  // At Issus he left the wide plain at Sochi, against the advice of Amyntas (Arrian 2.6), sure that Alexander would not dare to come. At Gaugamela
  // his left wing rode out after Alexander's horsemen and left the gap through which he was beaten (Arrian 3.14).
  darius: { sees: 1, timing: 1, courage: 2, tenacity: 2, odds: 3, patience: 3, losses: 5, reserve: 1, confidence: 5 },
  // Slipped into Boeotia by a road nobody guarded, and attacked an army as large as his own on ground of its choosing (Battle of Chaeronea; how he fought is thinly told).
  philip: { sees: 4, timing: 4, courage: 3, tenacity: 3, odds: 2, patience: 3, losses: 3, reserve: 1, confidence: 1 },
  // Fell with the Sacred Band, which stood where it was to the last man (Theagenes of Thebes).
  theagenes: { sees: 3, timing: 3, courage: 5, tenacity: 5, odds: 3, patience: 3, losses: 4, reserve: 1, confidence: 1 },
  // Would not have a single house burned, against Memnon's advice to starve Alexander out, and fled when the line broke (Arrian 1.12, 1.16).
  arsites: { sees: 2, timing: 3, courage: 2, tenacity: 2, odds: 2, patience: 3, losses: 4, reserve: 1, confidence: 4 },
  // Built a wall across the pass and held it, but not the path around it, and got away with a few horsemen (Arrian 3.18).
  ariobarzanes: { sees: 2, timing: 3, courage: 2, tenacity: 3, odds: 3, patience: 3, losses: 3, reserve: 1, confidence: 1 },
  // Was deceived about the crossing, and then fought from his elephant until he could no more (Battle of the Hydaspes).
  porus: { sees: 2, timing: 3, courage: 4, tenacity: 5, odds: 3, patience: 3, losses: 4, reserve: 1, confidence: 1 },
  // Ran after the Numidians through an icy river before his men had eaten (Battle of the Trebia).
  sempronius: { sees: 2, timing: 1, courage: 4, tenacity: 4, odds: 1, patience: 1, losses: 3, reserve: 1, confidence: 4 },
  // Hurried after Hannibal along the lake without scouts (Battle of Lake Trasimene; Livy and Polybius don't agree on how he bore himself).
  flaminius: { sees: 2, timing: 1, courage: 3, tenacity: 3, odds: 1, patience: 2, losses: 3, reserve: 1, confidence: 3 },
  // Struck from ambush at the right hour, let his middle give ground, and kept his veterans for last at Zama (Trebia, Lake Trasimene, Cannae, Zama).
  hannibal: { sees: 4, timing: 5, courage: 4, tenacity: 5, odds: 3, patience: 4, losses: 2, reserve: 3, confidence: 1 },
  // Gave battle on the open plain against his colleague's advice, and packed his middle (Battle of Cannae; Livy and Polybius both blame him).
  varro: { sees: 2, timing: 2, courage: 3, tenacity: 3, odds: 1, patience: 2, losses: 4, reserve: 1, confidence: 4 },
  // Sat before Syracuse for months, and climbed in on the night of a feast (Siege of Syracuse).
  marcellus: { sees: 3, timing: 4, courage: 3, tenacity: 4, odds: 3, patience: 5, losses: 4, reserve: 1, confidence: 1 },
  // Left Hannibal without his noticing, marched to the Metaurus, and took his men from a wing where they could do nothing to one where they won it (Battle of the Metaurus).
  nero: { sees: 4, timing: 5, courage: 4, tenacity: 4, odds: 3, patience: 2, losses: 2, reserve: 1, confidence: 1 },
  // Didn't see in time that there were two consuls before him, lost his way at night, and rode into the Romans when all was lost (Battle of the Metaurus).
  hasdrubal: { sees: 2, timing: 2, courage: 4, tenacity: 4, odds: 4, patience: 3, losses: 2, reserve: 1, confidence: 1 },
  // Lined up for days at Ilipa before he struck at dawn, and called his men back in time at Zama. He had brought his wounded father out of a cavalry fight (Ilipa, Zama; Livy 21.46).
  scipio: { sees: 4, timing: 5, courage: 4, tenacity: 4, odds: 3, patience: 5, losses: 3, reserve: 2, confidence: 1 },
  // Lined up the same way day after day until he was caught without breakfast, and got away himself (Battle of Ilipa).
  'hasdrubal-gesco': { sees: 2, timing: 2, courage: 2, tenacity: 2, odds: 3, patience: 3, losses: 4, reserve: 1, confidence: 3 },
  // Caesar at Bibracte: turned his third line about in the middle of the battle to meet a second enemy, and sent away the horses. Fast everywhere, often with too few
  // men and too little grain, and at Gergovia once too often (Gallic War 1.24 to 1.26, 7.44 to 7.51; Suetonius, Caesar 57 to 60, who says that he
  // fought without choosing his moment as readily as by plan, and could put a broken line back in order alone).
  caesar: { sees: 4, timing: 5, courage: 5, tenacity: 5, odds: 2, patience: 2, losses: 3, reserve: 3, confidence: 3 },
  // Divico at Bibracte, if he led there: the Helvetii took Caesar's turning aside for fear, and went up a hill at four legions; they fell back to their own in
  // good order, and fought at the wagons into the night (Gallic War 1.23 to 1.26). In the embassy he is all pride (1.13 to 1.14).
  divico: { sees: 2, timing: 3, courage: 4, tenacity: 5, odds: 2, patience: 3, losses: 4, reserve: 2, confidence: 4 },
  // Ariovistus: sat in his camp and in the marshes for months until the Gauls lost patience, and then fell on them; marched round Caesar and cut off his grain, and kept in his camp for five days while he fretted in
  // front of it. He struck at the small camp when the Romans were going home for the day. In talk he was all pride. When it was lost he went (Gallic War 1.40, 1.44, 1.48 to 1.53).
  ariovistus: { sees: 4, timing: 4, courage: 4, tenacity: 3, odds: 4, patience: 5, losses: 3, reserve: 1, confidence: 4 },
  // Pompey against Caesar: sat behind his ditches and let hunger work, found the weak place at Dyrrhachium and broke it at dawn with everything at once, and then did not follow, for fear of a trap. At Pharsalus he let his
  // friends talk him into it, told his line to stand still, put everything on his horse, and rode away to his tent when it was beaten (Civil War 3.62 to 3.70, 3.86, 3.92 to 3.94; Plutarch, Caesar 45).
  pompey: { sees: 4, timing: 2, courage: 3, tenacity: 2, odds: 5, patience: 4, losses: 2, reserve: 2, confidence: 3 },
  // Metellus Scipio in Africa: kept to his hills all winter and let himself be taunted, then walked around a lagoon by night to shut Caesar in, and was caught with his camp half built (Afr. 30 to 35, 79 to 83). His name
  // was thought to be enough.
  'metellus-scipio': { sees: 2, timing: 2, courage: 3, tenacity: 2, odds: 4, patience: 4, losses: 3, reserve: 2, confidence: 4 },
  // Gnaeus Pompey in Spain: would not come down from his hill, held it well nearly all day, and had nothing to fall back on (Sp. 28 to 32). Dio has him get off his horse and fight in the line (43.37).
  'gnaeus-pompey': { sees: 2, timing: 3, courage: 4, tenacity: 4, odds: 3, patience: 3, losses: 4, reserve: 1, confidence: 3 },
  // Boduognatus at the Sabis: kept a whole army still in the woods until the first carts were seen, let it go at one moment, and brought the Nervii in close order to the one place that
  // was open. They held no one back, and did not give up (Gallic War 2.17 to 2.27).
  boduognatus: { sees: 3, timing: 4, courage: 5, tenacity: 5, odds: 2, patience: 4, losses: 5, reserve: 1, confidence: 3 },
  // Quintus Cicero: refused the offer that had killed Sabinus, built by night and held by day though he was ill, and stayed behind his wall when the camp burned. He asked for help every day. A year later he kept his men in camp
  // for days as he had been told, and then lost patience and let some out to look for grain on the one day when Germans came (Gallic War 5.40 to 5.49, 6.36 to 6.42).
  'quintus-cicero': { sees: 3, timing: 3, courage: 4, tenacity: 5, odds: 4, patience: 3, losses: 3, reserve: 3, confidence: 1 },
  // Ambiorix: talked a Roman camp out of its walls and destroyed it in a valley, and rode on the same day to begin the next siege. Then he took Caesar's small camp and show of fear for the truth, and went up to it over a stream.
  // He told his men to throw from a distance and to give way when the Romans ran out at them, and was never caught (Gallic War 5.26 to 5.38, 5.49 to 5.51, 6.43).
  ambiorix: { sees: 3, timing: 4, courage: 4, tenacity: 3, odds: 3, patience: 3, losses: 3, reserve: 2, confidence: 4 },
  // Vercingetorix: burned his own country rather than fight in the open, and kept twenty tribes to it. Went up to his army every dawn and tried it out in small fights. Was fooled by the mule drivers, was back in
  // time, and did not follow the Romans down to the plain. Later he let himself be shut in at Alesia, came out each time that help did, and turned from the strong
  // works to the weak ones (Gallic War 7.4, 7.14 to 7.21, 7.36, 7.44 to 7.53, 7.68, 7.82, 7.84 to 7.86).
  vercingetorix: { sees: 3, timing: 4, courage: 4, tenacity: 4, odds: 4, patience: 5, losses: 3, reserve: 2, confidence: 2 },
};
