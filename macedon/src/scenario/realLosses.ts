// What the real battles cost: each army's strength and its losses, by battle (src/engine/casualties.ts sets them beside the game's).
import type { RealBattle } from '@core/engine/casualties';

export const REAL: Record<string, RealBattle> = {
  'chaeronea-338bc': {
    strength: {
      macedon: { text: 'more than 30,000 foot and 2,000 horse (Diodorus)', men: 32000 },
      persia: { text: 'about 35,000 by modern estimates; no ancient writer counts them', men: 35000 },
    },
    losses: {
      macedon: { total: 'not recorded' },
      persia: { total: 'more than 1,000 Athenians killed and 2,000 taken, and many Boeotians (Diodorus); 254 of the 300 of the Sacred Band, by the skeletons found under the lion' },
    },
    note: 'Philip sent the Athenian prisoners home without ransom and the ashes of their dead with an escort led by his son. The Thebans had to buy back theirs, and were given a Macedonian garrison.',
  },
  'granicus-334bc': {
    strength: {
      macedon: { text: 'about 18,000 on the field: 13,000 foot and 5,000 horse', men: 18000 },
      persia: { text: '15,000 to 40,000 by modern estimates (Arrian: 20,000 horse and nearly 20,000 hired Greeks; Diodorus: 10,000 horse and 100,000 foot)', men: 25000 },
    },
    losses: {
      macedon: { total: '115 (Arrian: 25 Companions, 60 other horsemen and 30 foot)' },
      persia: { total: '1,000 horsemen and most of the hired Greeks, of whom 2,000 were taken alive (Arrian); 12,000 dead and 20,000 taken (Diodorus)' },
    },
    note: 'Arrian\'s Macedonian figure is believed to be low. Eight Persian commanders were killed, among them Spithridates, Mithridates and Niphates.',
  },
  'issus-333bc': {
    strength: {
      macedon: { text: '30,000 to 40,000 by modern estimates: no ancient writer counts it on the day', men: 35000 },
      persia: { text: '50,000 to 100,000 by modern estimates (Arrian and Plutarch: 600,000; Diodorus and Justin: 500,000; Curtius: 312,000)', men: 75000 },
    },
    losses: {
      macedon: { total: '450 (Diodorus: 300 foot and 150 horse) or 182 (Curtius), with 504 wounded' },
      persia: { total: 'about 100,000, of them 10,000 horsemen, in every ancient account: more than may have been on the field' },
    },
    note: 'Arrian says that 120 Macedonians of note fell in the gap in the phalanx alone, among them Ptolemy, son of Seleucus. The Persian dead included Arsames, Rheomithres and Atizyes, who had got away from the Granicus, and Sabaces, Satrap of Egypt.',
  },
  'tyre-332bc': {
    strength: {
      macedon: { text: 'the army of about 30,000, and some 200 ships from Phoenicia and Cyprus (Arrian); two ships of picked men made the assault', men: 30000 },
      persia: { text: 'not counted; 8,000 were killed and about 30,000 sold, by Arrian, so some 40,000 people were in the city', men: 40000 },
    },
    losses: {
      macedon: { total: '20 Hypaspists in the assault and about 400 in the whole siege (Arrian), which nobody believes' },
      persia: { total: '8,000 killed and about 30,000 sold (Arrian); more than 7,000 killed and 2,000 crucified (Diodorus); 6,000 killed and 2,000 crucified, with 15,000 smuggled out by the Sidonians (Curtius)' },
    },
    note: 'Admetus, who led the Hypaspists over the gangway, was killed on the wall. King Azemilcus, the chief men of the city and the envoys from Carthage were found in the temple of Melqart and spared.',
  },
  'gates-330bc': {
    strength: {
      macedon: { text: 'not counted by any ancient writer: about 13,000 by the units Arrian names', men: 13000 },
      persia: { text: '40,000 foot and 700 horse (Arrian); 25,000 foot (Curtius, Diodorus); far fewer by modern estimates', men: 12000 },
    },
    losses: {
      macedon: { total: 'not recorded for this day; the first attack on the wall, some days before, was costly' },
      persia: { total: 'nearly all, between the two attacks or over the cliffs as they ran (Arrian)' },
    },
    note: 'Arrian says that Ariobarzanes got away into the mountains with a few horsemen. Curtius has him reach Persepolis with 40 horsemen and 5,000 foot, find the gates shut, and die fighting.',
  },
  'hydaspes-326bc': {
    strength: {
      macedon: { text: '5,000 horse and 6,000 foot crossed in the night (Arrian); Craterus followed with the rest', men: 20000 },
      persia: { text: '4,000 horse, 300 chariots, 200 elephants and 30,000 foot (Arrian); 50,000 foot and 130 elephants (Diodorus); 20,000 foot and 2,000 horse (Plutarch)', men: 34000 },
    },
    losses: {
      macedon: { total: '310 (Arrian: 80 foot and 230 horse) or nearly 1,000 (Diodorus: 280 horse and more than 700 foot)' },
      persia: { total: 'nearly 23,000, with all the chariots (Arrian); 12,000 dead and 9,000 taken, with 80 elephants (Diodorus)' },
    },
    note: 'The Indian dead included two sons of Porus and nearly all his commanders. Porus was wounded and taken, and was given his kingdom back. Bucephalus, the horse King Alexander had ridden since he was a boy, died after the battle.',
  },
  'trebia-218bc': {
    strength: {
      macedon: { text: '16,000 Romans, 20,000 allies and 4,000 horse (Polybius)', men: 40000 },
      persia: { text: '28,000 foot, more than 10,000 horse, and 2,000 in ambush (Polybius)', men: 40000 },
    },
    losses: {
      macedon: { total: 'not counted; 10,000 foot and most of the horse reached Placentia (Polybius)' },
      persia: { total: 'few in the battle, most of them Celts (Polybius)' },
    },
    note: 'Consul Sempronius wrote to Rome that there had been a battle, and that the weather had prevented a victory. The truth came after the letter.',
  },
  'trasimene-217bc': {
    strength: {
      macedon: { text: 'not counted; two legions with their allies, about 25,000', men: 25000 },
      persia: { text: 'not counted; perhaps 50,000', men: 50000 },
    },
    losses: {
      macedon: { total: '15,000 killed, and more than 15,000 taken (Polybius)' },
      persia: { total: '1,500 (Polybius) or 2,500 (Livy)' },
    },
    note: 'Hannibal had the body of Consul Flaminius looked for, to bury it, and it was not found. The numbers of the Romans do not add up: together the killed and the taken are more than two legions.',
  },
  'cannae-216bc': {
    strength: {
      macedon: { text: '80,000 foot and more than 6,000 horse (Polybius)', men: 86000 },
      persia: { text: '40,000 foot and 10,000 horse (Polybius and Livy)', men: 50000 },
    },
    losses: {
      macedon: { total: 'about 70,000 killed and 10,000 taken (Polybius); 48,200 killed (Livy)' },
      persia: { total: 'about 5,700 (Polybius); about 8,000 (Livy)' },
    },
    note: 'Consul Paullus, Servilius and eighty men of the Senate were among the dead. The two writers do not agree, and nobody has been able to make the numbers of either add up.',
  },
  'syracuse-213bc': {
    strength: {
      macedon: { text: 'sixty quinqueremes, and an army that nobody counts; about 30,000 with the oarsmen', men: 30000 },
      persia: { text: 'not counted; perhaps 13,000 under arms', men: 13000 },
    },
    losses: {
      macedon: { total: 'not counted; a number of ships' },
      persia: { total: 'not counted; few' },
    },
    note: 'Marcellus took one thing from Syracuse for himself: a globe that Archimedes had made, which showed how the sun, the moon and the planets move. It was still in the family when Cicero saw it.',
  },
  'metaurus-207bc': {
    strength: {
      macedon: { text: "not counted, but for Nero's 7,000; about 37,000", men: 37000 },
      persia: { text: 'not counted; about 30,000', men: 30000 },
    },
    losses: {
      macedon: { total: '2,000 killed (Polybius) or 8,000 (Livy)' },
      persia: { total: '10,000 killed (Polybius) or 56,000 (Livy)' },
    },
    note: 'Somebody told Consul Livius that the Gauls who had got away could be caught by one squadron of horse. He said: let a few live, to tell of it.',
  },
  'ilipa-206bc': {
    strength: {
      macedon: { text: '45,000 foot and 3,000 horse (Polybius); 55,000 in all (Livy)', men: 48000 },
      persia: { text: '70,000 foot, 4,000 horse and 32 elephants (Polybius); 50,000 foot and 4,500 horse (Livy)', men: 74000 },
    },
    losses: {
      macedon: { total: 'not told by any ancient writer' },
      persia: { total: 'not told by any ancient writer' },
    },
    note: 'A storm kept the Romans out of the camp. Livy says that most of Hasdrubal\'s army was killed or taken on its way to the sea in the days after, and that he left the last 6,000 on a hill and sailed.',
  },
  'zama-202bc': {
    strength: {
      macedon: { text: '29,000 to 35,000 by modern estimates, with 6,000 foot and 4,000 horse of King Masinissa (Polybius)', men: 32000 },
      persia: { text: '40,000 to 50,000 by modern estimates, with 12,000 hired men and more than 80 elephants (Polybius)', men: 45000 },
    },
    losses: {
      macedon: { total: 'more than 1,500 (Polybius)' },
      persia: { total: 'more than 20,000 killed and nearly as many taken (Polybius)' },
    },
    note: 'Polybius says that Hannibal had done everything that a good general of long experience could do. He rode away with a few horsemen to Hadrumetum, on the coast.',
  },
  'gaugamela-331bc': {
    strength: {
      macedon: { text: 'about 47,000 (Arrian: 7,000 horse and 40,000 foot)', men: 47000 },
      persia: { text: '50,000 to 120,000 by modern estimates (Arrian: 40,000 horse and 1,000,000 foot)', men: 90000 },
    },
    losses: {
      macedon: { total: '100 (Arrian), 300 (Curtius) or 500 (Diodorus)' },
      persia: { total: '40,000 (Curtius), 90,000 (Diodorus) or 300,000 (Arrian)' },
    },
    note: 'No two ancient writers agree, and none of them was there. The Macedonian figures are believed to be low and the Persian ones far too high.',
  },
  'dyrrhachium-48bc': {
    strength: {
      macedon: { text: 'not counted; the Ninth, Antony with 12 cohorts and Caesar with 33 (Caesar)', men: 18000 },
      persia: { text: 'not counted; 60 cohorts, the Fifth and one legion in the old camp (Caesar)', men: 30000 },
    },
    losses: {
      macedon: { total: '960 soldiers and 32 tribunes and centurions (Caesar); some writers have more' },
      persia: { total: 'not told' },
    },
    note: 'Caesar lost 32 standards as well. Most of his dead were trampled in the ditches. The prisoners were killed after the battle.',
  },
  'pharsalus-48bc': {
    strength: {
      macedon: { text: '22,000 on foot and 1,000 horse (Caesar)', men: 23000 },
      persia: { text: '45,000 on foot and 7,000 horse (Caesar); modern guesses are often lower', men: 50000 },
    },
    losses: {
      macedon: { total: '200 soldiers and about 30 centurions (Caesar), or 1,200 (Appian)' },
      persia: { total: '15,000 killed and more than 24,000 taken (Caesar); 6,000 soldiers killed (Asinius Pollio, who was there)' },
    },
    note: 'Pollio says that most of the others who died were servants, killed in the camp.',
  },
  'thapsus-46bc': {
    strength: {
      macedon: { text: 'not counted; eight legions in the line, and two at the siege (African War)', men: 38000 },
      persia: { text: 'not counted; ten legions of Scipio and four of Juba at the start of the war (African War)', men: 55000 },
    },
    losses: {
      macedon: { total: '50 missing and a few wounded (African War)' },
      persia: { total: '10,000 killed (African War), or 50,000 (Plutarch); 64 elephants taken' },
    },
    note: 'Many of the dead had already given up.',
  },
  'munda-45bc': {
    strength: {
      macedon: { text: '80 cohorts and 8,000 horse (Spanish War)', men: 36000 },
      persia: { text: '13 legions, 6,000 light troops and about as many others (Spanish War)', men: 58000 },
    },
    losses: {
      macedon: { total: '1,000 killed and 500 wounded (Spanish War)' },
      persia: { total: 'about 30,000 killed, with Labienus and Attius Varus (Spanish War)' },
    },
    note: 'Thirteen eagles were taken. Those who got into the town held out for some time.',
  },
  'vosges-58bc': {
    strength: {
      macedon: { text: 'six legions and their allies, not counted; perhaps 30,000', men: 32000 },
      persia: { text: 'not counted; 120,000 Germans had come over the Rhine, with their families, and 24,000 more had just arrived (Caesar)', men: 55000 },
    },
    losses: {
      macedon: { total: 'not told' },
      persia: { total: '80,000 (Plutarch), which is too many; nearly all who ran for the Rhine (Caesar)' },
    },
    note: 'It was fifty miles to the river, and the Roman horse rode all the way. Women and children were among the dead.',
  },
  'sabis-57bc': {
    strength: {
      macedon: { text: 'not counted; eight legions, some 30,000 to 45,000 with the horse and the light troops', men: 40000 },
      persia: { text: 'up to 75,000, as the Remi had told Caesar; probably fewer', men: 60000 },
    },
    losses: {
      macedon: { total: 'not told' },
      persia: { total: 'the greater part of the Nervii: of 60,000 not quite 500 could still carry weapons, as their old men told Caesar' },
    },
    note: 'All the numbers are from Caesar. The Nervii had enough men three years later to besiege a Roman camp, so the last one cannot be right.',
  },
  'wintercamp-54bc': {
    strength: {
      macedon: { text: 'one legion in the camp, not counted, perhaps 5,000; fewer than 7,000 with Caesar (Caesar)', men: 12000 },
      persia: { text: '60,000 (Caesar); thought to be too many', men: 45000 },
    },
    losses: {
      macedon: { total: 'not told; not one man in ten of the legion in the camp was without a wound (Caesar)' },
      persia: { total: 'not told; a great many, and all of them lost their weapons (Caesar)' },
    },
    note: 'The fifteen cohorts of Sabinus and Cotta, whom Ambiorix had destroyed shortly before, are not in this. Almost nobody of them got away.',
  },
  'gergovia-52bc': {
    strength: {
      macedon: { text: 'not counted; six legions, perhaps 25,000 to 30,000, and the Aedui, up to 10,000', men: 32000 },
      persia: { text: 'not counted; often given as 30,000, which is a guess, and perhaps many more', men: 40000 },
    },
    losses: {
      macedon: { total: 'nearly 700 soldiers and 46 centurions (Caesar)' },
      persia: { total: 'not told' },
    },
    note: 'Both of the Roman numbers are from Caesar, who does not say how many of the Aedui were killed. A legion had sixty centurions, and they went first.',
  },
  'alesia-52bc': {
    strength: {
      macedon: { text: 'not counted; ten or eleven legions and their allies, perhaps 40,000 to 60,000', men: 50000 },
      persia: { text: '80,000 in the town and 258,000 outside (Caesar); modern guesses for the relief army are 50,000 to 100,000', men: 150000 },
    },
    losses: {
      macedon: { total: 'not told' },
      persia: { total: 'not told; 74 standards were taken, and most of those who had come over the hill did not get back (Caesar)' },
    },
    note: 'Caesar gave every soldier one prisoner, and sent about 20,000 Aedui and Arverni home, whom he wanted as friends again.',
  },
  'bibracte-58bc': {
    strength: {
      macedon: { text: 'not counted; six legions, perhaps 25,000 to 30,000, and 4,000 horse (Caesar)', men: 30000 },
      persia: { text: '92,000 with weapons (Caesar); 12,000 to 50,000 by modern estimates', men: 50000 },
    },
    losses: {
      macedon: { total: 'not told; Caesar stayed three days for the wounded and the dead' },
      persia: { total: 'not told; about 130,000 people were left that evening, and 110,000 went home, of 368,000 who had set out (Caesar)' },
    },
    note: 'Most of the 368,000 were women, children and old people. Caesar has the numbers from lists in Greek letters that he found in the camp, he says. Many historians think that they are far too high.',
  },
};

/** Pages other than Wikipedia that a note names as its source, by battle. */
export const PAGES: Record<string, Record<string, string>> = {};
