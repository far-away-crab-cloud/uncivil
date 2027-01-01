// How many men each unit really had, about (src/war/men.ts says how they are told). Arrian gives the Macedonian army as about
// 7,000 horse and 40,000 foot (3.12.5) and counts no unit of it at Gaugamela. The figures here are the usual modern estimates of
// each unit's establishment, and every one is marked as an estimate. For the Persians nothing better than a guess is to be had:
// the ancient totals (Arrian: a million foot) are impossible, and modern ones run from 50,000 to 120,000.
import type { Side } from '@core/engine/types';
import type { Men } from '@core/war/men';

const rough = (men: number): Men => ({ men, least: men, most: men, rough: true });

// At Alesia Caesar counts 80,000 in the town (7.71) and 250,000 on foot and 8,000 on horseback outside (7.76), of whom 60,000 came over the hill (7.83). He doesn't count his own. The game has
// some 40,000 Romans, 50,000 in the town and 90,000 outside: the relief army is about a third of what he says.
const ALESIA: Record<string, number> = {
  ...Object.fromEntries(['reginus', 'rebilus', 'tenth', 'antony', 'treb', 'fort'].flatMap((l) => [1, 2].map((n) => [`m_${l}${n}`, 2200]))),
  m_labienus: 2700, m_forty: 2700, m_brutus: 2700, m_fabius: 3000, m_caesar: 600, m_archers: 900, m_slingers: 900, m_germans1: 1000, m_germans2: 1000, m_horse: 1200,
  ...Object.fromEntries([1, 2, 3, 4].map((n) => [`g_arverni${n}`, 6000])), g_cadurci: 6000, g_parisii: 5500, g_senones: 6000, g_aulerci: 5500, g_vercingetorix: 300, g_archers: 1200, g_javelins: 2000,
  p_commius: 400, p_atrebates: 5000, p_aedui1: 7000, p_aedui2: 7000, p_sequani: 6000, p_santones: 6000, p_bituriges: 6000, p_armorica: 7000, p_horse1: 3000, p_horse2: 3000, p_archers: 2500,
  p_cousin: 400, p_pick1: 6500, p_pick2: 6500, p_lemovices: 6000, p_ruteni: 6000, p_pictones: 6000, p_carnutes: 6000, p_slingers: 1500,
};
// At Gergovia Caesar counts neither side. He had six legions, and had asked the Aedui for 10,000 men on foot (7.34). The game has about 28,000 Romans, 6,000 Aedui and 40,000 Gauls, who would have twice as many at Alesia (7.71).
const GERGOVIA: Record<string, number> = {
  ...Object.fromEntries(['fifth', 'sixth', 'eighth', 'tenth', 'eleventh', 'thirteenth'].flatMap((l) => [1, 2].map((n) => [`m_${l}${n}`, 2100]))),
  m_caesar: 500, m_archers: 800, m_mules1: 1000, m_mules2: 1000, m_horse: 800, m_aedui1: 2000, m_aedui2: 2000, m_aedui3: 2000,
  ...Object.fromEntries([1, 2, 3, 4, 5].map((n) => [`g_arverni${n}`, 2500])), g_cadurci1: 2200, g_cadurci2: 2200, g_lemovices1: 2200, g_lemovices2: 2200, g_pictones: 2200, g_turones: 2200, g_andi: 2200, g_aulerci: 2200, g_carnutes: 2200,
  g_vercingetorix: 400, g_horse1: 1200, g_horse2: 1000, g_javelins: 1200, g_nitiobriges: 2000, g_archers: 800, g_town1: 1500, g_town2: 1500,
};

const MACEDON: Record<string, number> = {
  m_royal: 300, m_companions: 1500, m_hypaspists: 3000, m_coenus: 1500, m_perdiccas: 1500, m_meleager: 1500, m_polyperchon: 1500, m_simmias: 1500, m_craterus: 1500,
  m_thessalians: 1800, m_allied: 600, m_agrianians: 1000, m_archers: 500, m_prodromoi: 600, m_paeonians: 200, m_menidas: 400, m_thracians: 1000, m_balacrus: 1000,
};
// At the Granicus the same establishments, three years younger. Arrian gives the satraps 20,000 horse and nearly 20,000 hired Greeks (1.14.4),
// Diodorus 10,000 horse and 100,000 foot (17.19.5); modern estimates of the Greeks run from 4,000 to 6,000.
const GRANICUS: Record<string, number> = {
  m_royal: 300, m_companions: 1500, m_socrates: 200, m_prodromoi: 900, m_hypaspists: 3000, m_perdiccas: 1500, m_coenus: 1500, m_amyntas: 1500, m_philip: 1500, m_meleager: 1500, m_craterus: 1500,
  m_thessalians: 1800, m_allied: 600, m_thracians: 900, m_agrianians: 500, m_archers: 500,
};
// At Issus nobody counts the Macedonians on the day: the same establishments, and the mercenaries as a guess.
const ISSUS: Record<string, number> = {
  m_royal: 300, m_companions: 1500, m_hypaspists: 3000, m_craterus: 1500, m_meleager: 1500, m_ptolemy: 1500, m_amyntas: 1500, m_perdiccas: 1500, m_coenus: 1500,
  m_thessalians: 900, m_pharsalus: 900, m_allied: 600, m_cretans: 500, m_thracians: 1000, m_agrianians: 500, m_archers: 500, m_prodromoi: 900, m_mercs: 5000,
};
// At the Persian Gates nobody counts anybody: the same establishments, and Ptolemy's 3,000 as Arrian gives them (3.18.9).
const GATES: Record<string, number> = {
  m_royal: 300, m_troop: 200, m_hypaspists: 3000, m_perdiccas: 1500, m_agrianians: 1000, m_archers: 500, m_ptolemy: 3000, m_craterus: 1500, m_meleager: 1500, m_campArchers: 300, m_campHorse: 500,
};
// At the Hydaspes Arrian gives 5,000 horse and 6,000 foot for those who crossed (5.14.1), and 5,000 Indians with Craterus (5.11.3).
const HYDASPES: Record<string, number> = {
  m_royal: 300, m_coenus: 900, m_demetrius: 900, m_perdiccas: 900, m_hephaestion: 900, m_bactrians: 1000, m_dahae: 1000, m_hypaspists: 3000, m_cleitus: 1500, m_antigenes: 1500,
  m_archers: 500, m_agrianians: 1000, m_craterus: 900, m_alcetas: 1500, m_polyperchon: 1500, m_taxila: 5000,
};
// At Chaeronea Diodorus gives more than 30,000 foot and 2,000 horse (16.85.5), and nothing of how they were divided.
const CHAERONEA: Record<string, number> = {
  m_companions: 1000, m_companions2: 1000, m_elimiotis: 4000, m_orestis: 4000, m_lyncestis: 4000, m_tymphaea: 4000, m_lower: 4000, m_guards: 3000, m_guards2: 3000, m_javelins: 2000, m_archers: 2000,
};
// At Tyre nobody counts the assault: two ships of picked men, the fleets as Arrian gives them (2.20.1 to 2.20.3), and the rest as a guess.
const TYRE: Record<string, number> = {
  m_royal: 500, m_admetus: 1000, m_coenus: 1500, m_craterus: 1500, m_archers: 500, m_engines: 300, m_rams1: 600, m_rams2: 600, m_sidon: 8000, m_aradus: 8000, m_cyprus1: 12000, m_cyprus2: 12000, m_marines_s: 1500, m_marines_n: 1500,
};
// At Zama Polybius counts Masinissa's men (15.5.12) and about 12,000 hired men with Hannibal (15.11.1), and nobody else. A legion of his day
// had 1,200 light troops, 1,200 hastati, 1,200 principes and 600 triarii (6.21), and more when it was brought up to strength, as these had been. The rest is a guess.
const ZAMA: Record<string, number> = {
  m_hastati1: 1500, m_hastati2: 1500, m_hastati3: 1500, m_hastati4: 1500, m_principes1: 1500, m_principes2: 1500, m_principes3: 1500, m_principes4: 1500, m_triarii1: 1200, m_triarii2: 1200,
  m_velites1: 1600, m_velites2: 1600, m_velites3: 1600, m_numidianFoot: 6000, m_italians: 200, m_numidians: 400, m_laelius: 900, m_allies: 900, m_masinissa: 1800, m_numidians2: 1800, m_scipio: 100,
  p_ligurians: 2500, p_celts1: 2500, p_celts2: 2500, p_moors: 2500, p_slingers1: 1000, p_slingers2: 1000, p_libyans1: 4000, p_libyans2: 4000, p_citizens1: 4000, p_citizens2: 4000,
  p_veterans1: 4000, p_veterans2: 4000, p_veterans3: 4000, p_bruttians: 3000, p_horse: 300, p_numidians: 300, p_hannibal: 100,
};
// At Ilipa Polybius counts each army whole (11.20.2 and 11.20.8), and the Spaniards are most of Hasdrubal's. How it is shared out is a guess.
const ILIPA: Record<string, number> = {
  m_hastati1: 3500, m_hastati2: 3500, m_principes1: 3500, m_principes2: 3500, m_allies1: 4000, m_allies2: 4000, m_triarii1: 1200, m_triarii2: 1200, m_velites1: 1500, m_velites2: 1500,
  m_spaniards1: 6000, m_spaniards2: 6000, m_spaniards3: 6000, m_horse1: 1450, m_horse2: 1450, m_scipio: 100,
  p_libyans1: 5000, p_libyans2: 5000, p_libyans3: 5000, p_libyans4: 5000, p_spanish1: 8000, p_spanish2: 8000, p_spanish3: 8000, p_spanish4: 8000, p_levy1: 7000, p_levy2: 7000,
  p_slingers1: 2000, p_slingers2: 2000, p_mago: 1900, p_masinissa: 1000, p_numidians: 1000, p_hasdrubal: 100,
};
// At Cannae Polybius counts 80,000 Roman and allied foot, some left in the camps, and 6,000 horse; Hannibal's 40,000 and 10,000 (3.113.5 and 3.114.5).
const CANNAE: Record<string, number> = {
  m_velites1: 7000, m_velites2: 7000, m_hastati1: 6000, m_hastati2: 6000, m_hastati3: 6000, m_principes1: 6000, m_principes2: 6000, m_principes3: 6000, m_allies1: 8000, m_allies2: 8000,
  m_triarii1: 2000, m_triarii2: 2000, m_allied1: 2000, m_allied2: 2000, m_horse: 1900, m_paullus: 100,
  p_celts1: 5000, p_celts2: 5000, p_celts3: 5000, p_spaniards1: 3500, p_spaniards2: 3500, p_libyans1: 2500, p_libyans2: 2500, p_libyans3: 2500, p_libyans4: 2500, p_slingers1: 4000, p_slingers2: 4000,
  p_horse1: 1575, p_horse2: 1575, p_horse3: 1575, p_horse4: 1575, p_numidians1: 1800, p_numidians2: 1800, p_hannibal: 100,
};
// At the Trebia Polybius counts 16,000 Romans, 20,000 allies and 4,000 horse (3.72.11); and with Hannibal 20,000 in the line, 8,000 light foot, more than
// 10,000 horse, and Mago's thousand and thousand (3.71.9 and 3.72.7). The Cenomani are Livy's, and nobody counts them.
const TREBIA: Record<string, number> = {
  m_hastati1: 1600, m_hastati2: 1600, m_hastati3: 1600, m_principes1: 2400, m_principes2: 2400, m_triarii: 2400, m_velites1: 3000, m_velites2: 3000, m_allies1: 4500, m_allies2: 4500, m_allies3: 4500, m_allies4: 4500,
  m_cenomani: 2000, m_horse1: 1000, m_horse2: 2900, m_sempronius: 100,
  p_celts1: 2700, p_celts2: 2700, p_celts3: 2700, p_spaniards1: 4000, p_libyans1: 4000, p_libyans2: 4000, p_slingers1: 8000, p_horse1: 2500, p_horse2: 2500, p_numidians1: 2500, p_numidians2: 2400, p_mago: 1000, p_magofoot: 1000, p_hannibal: 100,
};
// At Lake Trasimene nobody counts the armies. Two legions with their allies are some 25,000 men; Hannibal has what came off the Trebia, with new Gauls. The shares are this game's.
const TRASIMENE: Record<string, number> = {
  m_flaminius: 100, m_velites: 2400, m_horse: 1500, m_van1: 3000, m_van2: 3000, m_hastati1: 1200, m_hastati2: 1200, m_principes1: 1200, m_principes2: 1200, m_triarii: 1200, m_allies1: 3000, m_allies2: 3000, m_allies3: 3000,
  p_hannibal: 100, p_libyans1: 4000, p_libyans2: 4000, p_spaniards1: 3500, p_spaniards2: 3500, p_slingers1: 4000, p_javelins: 4000, p_celts1: 5000, p_celts2: 5000, p_celts3: 5000, p_insubres: 3000, p_maharbal: 4000, p_numidians: 4000,
};
// At the Metaurus only Nero's 6,000 foot and 1,000 horse are counted (Livy 27.43). The others are guesses: about 37,000 Romans in all, and 30,000 with Hasdrubal.
const METAURUS: Record<string, number> = {
  m_nero: 100, m_nero1: 3000, m_nero2: 2900, m_nerohorse: 1000, m_horse: 2000, m_livius1: 4000, m_livius2: 4000, m_livius3: 4000, m_livius4: 2000, m_velites: 4000, m_porcius1: 5000, m_porcius2: 5000,
  p_hasdrubal: 100, p_horse: 2000, p_spaniards1: 3000, p_spaniards2: 3000, p_spaniards3: 3000, p_libyans: 2900, p_ligurians1: 2000, p_ligurians2: 2000, p_ligurians3: 2000, p_slingers: 2000, p_gauls1: 3000, p_gauls2: 3000, p_sleepers: 2000,
};
// At Syracuse only the sixty quinqueremes are counted (Polybius 8.4), of about 300 oarsmen and 40 to 120 soldiers each. The soldiers and the men in the city are guesses.
const SYRACUSE: Record<string, number> = {
  m_engines: 400, m_velites: 2400, m_appius1: 3000, m_appius2: 3000, m_appius3: 3000, m_landing1: 1500, m_landing2: 1500, m_landing3: 1200, m_harps1: 1200, m_harps2: 1200, m_fleet1: 6000, m_fleet2: 6000,
  p_engines1: 400, p_engines2: 400, p_gate1: 800, p_gate2: 800, p_sea1: 800, p_sea2: 800, p_epicydes: 1000, p_hired: 2000, p_citizens1: 3000, p_citizens2: 3000,
};
// At Bibracte Caesar counts his legions and his horse, 4,000 (1.15), and not his men: a legion of his is put at about 4,000. He counts 15,000 Boii and
// Tulingi (1.25), and 92,000 with weapons from a list (1.29), which is hardly believed. The game has about 50,000, Gilliver's most.
const BIBRACTE: Record<string, number> = {
  ...Object.fromEntries(['seventh', 'eighth', 'ninth', 'tenth'].flatMap((l) => [1, 2, 3].map((n) => [`m_${l}${n}`, 1300]))),
  m_eleventh1: 2000, m_eleventh2: 2000, m_twelfth1: 2000, m_twelfth2: 2000, m_caesar: 500, m_cretans: 800, m_slingers: 800, m_aedui: 2000, m_gauls: 2000,
  ...Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8].map((n) => [`p_helvetii${n}`, 3000])),
  p_nobles: 1500, p_divico: 300, p_horse1: 1000, p_horse2: 1000, p_javelins: 1500, p_wagons1: 2000, p_wagons2: 2000, p_wagons3: 1000, p_boii1: 4000, p_boii2: 4000, p_tulingi: 5000, p_boiilight: 2000,
};
// Against Ariovistus Caesar had six legions (1.49), and doesn't count them. Of the Germans he counts 6,000 horsemen with a runner each (1.48) and 16,000 light troops (1.49); all who had come over the Rhine
// were 120,000 with their families (1.31). The game has about 32,000 Romans and 55,000 Germans.
const VOSGES: Record<string, number> = {
  ...Object.fromEntries(['seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth'].flatMap((l) => [1, 2].map((n) => [`m_${l}${n}`, 1500]))), ...Object.fromEntries([1, 2, 3, 4].map((n) => [`m_third${n}`, 1700])),
  m_caesar: 500, m_crassus: 1500, m_horse: 1500, m_allies1: 1000, m_allies2: 800, m_allies3: 800, m_guard: 1500,
  ...Object.fromEntries(['suebi1', 'suebi2', 'suebi3', 'suebi4', 'suebi5', 'sedusii', 'nemetes', 'vangiones1', 'vangiones2', 'triboci', 'marcomanni1', 'marcomanni2', 'harudes1', 'harudes2'].map((l) => [`p_${l}`, 2900])),
  p_ariovistus: 400, p_riders1: 3000, p_riders2: 3000, p_runners1: 3000, p_runners2: 3000, p_wagons: 2000,
};
// At the Sabis Caesar counts neither side on the day. The numbers that the Belgae had promised are the Remi's, and he passes them on (2.4). The game has about
// 42,000 Romans and 60,000 Belgae.
const SABIS: Record<string, number> = {
  ...Object.fromEntries(['seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth', 'thirteenth', 'fourteenth'].flatMap((l) => [1, 2].map((n) => [`m_${l}${n}`, 2200]))),
  m_caesar: 500, m_servants: 2000, m_horse1: 1500, m_horse2: 1500, m_slingers: 800, m_numidians: 800,
  p_atrebates1: 4000, p_atrebates2: 4000, p_atrebates3: 4000, p_viromandui1: 4500, p_viromandui2: 4500,
  ...Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => [`p_nervii${n}`, 3700])), p_boduognatus: 1500, p_young: 2000, p_young2: 1500, p_horse: 500,
};
// The 60,000 are Caesar's (5.49), and so are the fewer than 7,000 whom he brought. He doesn't count the legion in the camp: some 5,000, as legions were then. The game has about 45,000 Gauls.
const WINTER_CAMP: Record<string, number> = {
  m_pullo: 240, m_vorenus: 240, ...Object.fromEntries(['second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth'].map((c) => [`m_${c}`, 480])), m_quintus: 300,
  ...Object.fromEntries([1, 2, 3].flatMap((n) => [[`m_relief${n}`, 1050], [`m_fabius${n}`, 1050]])), m_caesar: 200, m_horse: 400,
  ...Object.fromEntries([1, 2, 3, 4, 5, 6].map((n) => [`p_nervii${n}`, 3100])), ...Object.fromEntries([1, 2].map((n) => [`p_eburones${n}`, 3100])), p_aduatuci1: 3100, p_aduatuci2: 3100,
  p_centrones: 2800, p_levaci: 2800, p_geidumni: 2800, p_sling1: 900, p_sling2: 900, p_young: 1200, p_horse: 1000, p_ambiorix: 200,
};
// At Dyrrhachium sixty cohorts attacked (3.62), and Caesar came with thirty-three (3.67) and Antony with twelve (3.65). He doesn't say how full they were; at Pharsalus his had some 275 men each, and Pompey's some 400.
// The game has about 18,000 of Caesar's men and 30,000 of Pompey's.
const DYRRHACHIUM: Record<string, number> = {
  m_ninth1: 900, m_ninth2: 900, m_ninth3: 900, m_ninth4: 900, m_outer: 900, m_slingers: 400, m_antony1: 1300, m_antony2: 1300, m_antony3: 1300, m_caesar: 400, m_relief1: 1500, m_relief2: 1500, m_relief3: 1500, m_relief4: 1500, m_relief5: 1400, m_relief6: 1400, m_horse: 800,
  ...Object.fromEntries(['first1', 'first2', 'third1', 'third2', 'lentulus1', 'lentulus2', 'cilicia1', 'cilicia2'].map((l) => [`p_${l}`, 2400])),
  p_archers1: 800, p_archers2: 800, p_boats1: 700, p_boats2: 600, p_pompey: 300, p_labienus: 800, p_horse: 800, p_pullo: 1500, p_camp: 1500, p_fifth1: 1700, p_fifth2: 1700,
};
// At Pharsalus the numbers are Caesar's (3.88, 3.89, 3.84): 22,000 and 1,000 horse against 45,000 and 7,000. Most historians take his own for right and some of Pompey's for too many.
const PHARSALUS: Record<string, number> = {
  m_ninth: 1300, m_eighth: 1500, m_seventh: 1700, m_eleventh: 1700, m_twelfth: 1700, m_thirteenth: 1700, m_tenth1: 1400, m_tenth2: 1400,
  m_third1: 1500, m_third2: 1500, m_third3: 1500, m_third4: 1500, m_third5: 1500, m_fourth1: 850, m_fourth2: 850, m_caesar: 400, m_horse: 1000, m_runners: 500, m_camp: 550,
  ...Object.fromEntries(['cilicia1', 'spain1', 'lentulus1', 'syria1', 'syria2', 'recruits1', 'third1', 'first1', 'spain2', 'lentulus2', 'crete', 'recruits2', 'recruits3', 'first2'].map((l) => [`p_${l}`, 3000])),
  p_pompey: 300, ...Object.fromEntries([1, 2, 3, 4, 5].map((n) => [`p_horse${n}`, 1350])), p_archers: 2500, p_slingers: 1000, p_camp: 2000, p_thracians: 1000,
};
// At Thapsus nobody counts. Scipio had had ten legions and Juba four, and 120 elephants, of which 64 were taken (Afr. 1, 86). Caesar had ten legions or so by then, and left two at the siege (80).
const THAPSUS: Record<string, number> = {
  ...Object.fromEntries(['tenth', 'seventh', 'eighth', 'ninth', 'new1', 'new2', 'new3', 'new4'].map((l) => [`m_${l}`, 3000])), m_fifth1: 1500, m_fifth2: 1500, m_slingers1: 700, m_slingers2: 700, m_archers: 800, m_horse1: 1400, m_horse2: 1400, m_caesar: 300, m_siege: 2500, m_camp: 2500,
  ...Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8].map((n) => [`p_legion${n}`, 3500])), ...Object.fromEntries([1, 2, 3, 4].map((n) => [`p_elephants${n}`, 250])),
  p_vergilius1: 1500, p_vergilius2: 1500, p_moors1: 1500, p_moors2: 1500, p_javelins: 2000, p_scipio: 300, p_spades1: 2500, p_spades2: 2500, p_juba: 800, p_jubas_horse: 2000, p_jubas_foot: 2500, p_afranius: 3000,
};
// At Munda: eighty cohorts and 8,000 horse against thirteen legions, 6,000 light troops and about as many others (Sp. 30). How full the legions were is a guess.
const MUNDA: Record<string, number> = {
  ...Object.fromEntries(['third', 'fifth', 'sixth', 'seventh', 'twentyfirst', 'thirtieth'].map((l) => [`m_${l}`, 3000])), m_second1: 1600, m_second2: 1600, m_second3: 1600, m_tenth1: 1000, m_tenth2: 1000, m_caesar: 400, m_horse1: 2200, m_horse2: 2200, m_horse3: 2200, m_archers: 1200, m_camp: 1500, m_bogud: 500, m_moors1: 900, m_moors2: 900,
  ...Object.fromEntries(['second', 'native', 'facitas', 'afranius', ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `new${n}`)].map((l) => [`p_${l}`, 3500])),
  p_gnaeus: 300, p_labienus: 1200, p_horse: 1200, p_javelins1: 4000, p_javelins2: 4000, p_slingers: 2500, p_camp: 1500, p_camp2: 1500,
};
const roughly = (all: Record<string, number>) => new Map(Object.entries(all).map(([id, n]) => [id, rough(n)]));
export const MEN_IN: Record<string, Map<string, Men>> = { 'granicus-334bc': roughly(GRANICUS), 'issus-333bc': roughly(ISSUS), 'gaugamela-331bc': roughly(MACEDON), 'gates-330bc': roughly(GATES), 'hydaspes-326bc': roughly(HYDASPES), 'trebia-218bc': roughly(TREBIA), 'trasimene-217bc': roughly(TRASIMENE), 'cannae-216bc': roughly(CANNAE), 'syracuse-213bc': roughly(SYRACUSE), 'metaurus-207bc': roughly(METAURUS), 'ilipa-206bc': roughly(ILIPA), 'zama-202bc': roughly(ZAMA), 'chaeronea-338bc': roughly(CHAERONEA), 'tyre-332bc': roughly(TYRE), 'bibracte-58bc': roughly(BIBRACTE), 'dyrrhachium-48bc': roughly(DYRRHACHIUM), 'pharsalus-48bc': roughly(PHARSALUS), 'thapsus-46bc': roughly(THAPSUS), 'munda-45bc': roughly(MUNDA), 'vosges-58bc': roughly(VOSGES), 'sabis-57bc': roughly(SABIS), 'wintercamp-54bc': roughly(WINTER_CAMP), 'gergovia-52bc': roughly(GERGOVIA), 'alesia-52bc': roughly(ALESIA) };

const TOTALS: Record<string, Record<Side, [number, number]>> = { 'granicus-334bc': { macedon: [18000, 18000], persia: [15000, 40000] }, 'issus-333bc': { macedon: [30000, 40000], persia: [50000, 100000] }, 'gates-330bc': { macedon: [13000, 13000], persia: [5000, 40000] }, 'trebia-218bc': { macedon: [40000, 42000], persia: [38000, 40500] }, 'trasimene-217bc': { macedon: [24000, 26000], persia: [48000, 50000] }, 'syracuse-213bc': { macedon: [30000, 32000], persia: [12500, 13500] }, 'metaurus-207bc': { macedon: [36000, 38000], persia: [29000, 31000] }, 'cannae-216bc': { macedon: [76000, 86000], persia: [50000, 50000] }, 'ilipa-206bc': { macedon: [48000, 55000], persia: [54500, 74000] }, 'zama-202bc': { macedon: [29000, 35000], persia: [40000, 50000] }, 'hydaspes-326bc': { macedon: [11000, 20000], persia: [22000, 54000] }, 'chaeronea-338bc': { macedon: [32000, 32000], persia: [30000, 35000] }, 'tyre-332bc': { macedon: [30000, 47000], persia: [30000, 40000] }, 'gaugamela-331bc': { macedon: [47000, 47000], persia: [50000, 120000] }, 'bibracte-58bc': { macedon: [25000, 35000], persia: [12000, 92000] }, 'dyrrhachium-48bc': { macedon: [15000, 20000], persia: [26000, 34000] }, 'thapsus-46bc': { macedon: [30000, 42000], persia: [45000, 60000] }, 'munda-45bc': { macedon: [30000, 42000], persia: [50000, 70000] }, 'pharsalus-48bc': { macedon: [22000, 26000], persia: [38000, 56000] }, 'vosges-58bc': { macedon: [25000, 36000], persia: [40000, 120000] }, 'sabis-57bc': { macedon: [30000, 45000], persia: [50000, 75000] }, 'wintercamp-54bc': { macedon: [11000, 12500], persia: [40000, 60000] }, 'gergovia-52bc': { macedon: [25000, 40000], persia: [30000, 50000] }, 'alesia-52bc': { macedon: [40000, 60000], persia: [130000, 330000] } };
export const TOTAL_IN = Object.keys(TOTALS);
export const totalOf = (battle: string, side: Side): [number, number] | undefined => TOTALS[battle]?.[side];
