// The small pictures the narrator speaks through: notices on papyrus, in the order of NOTICES in macedon/art/build_art.py.

export const PAPER = {
  herald: 0, tent: 1, standard: 2, king: 3, pike: 4, lancer: 5, javelin: 6, rest: 7,
  persianHerald: 8, persianTent: 9, persianStandard: 10, greatKing: 11, chariot: 12, elephant: 13, persianLancer: 14, camel: 15,
  romanHerald: 16, scipio: 17, legion: 18, eagle: 19, numidian: 20, wounded: 21, punicHerald: 22, hannibal: 23, celt: 24, warElephant: 25, veteran: 26, tanit: 27,
  caesarsHorn: 28, caesar: 29, caesarsLegion: 30, caesarsEagle: 31, mule: 32, caesarsWounded: 33, carnyx: 34, divico: 35, gaul: 36, boar: 37, wagon: 38, gaulsHorse: 39,
};

/** The pictures of each battle, one a turn, round and round. */
export const FRONT_PAGES: Record<string, (keyof typeof PAPER)[]> = {
  'scouts-331bc': ['herald', 'lancer', 'tent'],
  'chaeronea-338bc': ['herald', 'pike', 'lancer', 'javelin', 'standard', 'rest'],
  'granicus-334bc': ['herald', 'king', 'lancer', 'pike', 'persianLancer', 'javelin', 'persianStandard', 'standard', 'persianHerald', 'rest'],
  'issus-333bc': ['herald', 'greatKing', 'king', 'lancer', 'pike', 'persianLancer', 'javelin', 'persianStandard', 'standard', 'persianHerald', 'rest'],
  'tyre-332bc': ['herald', 'king', 'pike', 'tent', 'javelin', 'standard', 'persianStandard', 'persianHerald', 'rest'],
  'gates-330bc': ['herald', 'king', 'pike', 'lancer', 'javelin', 'persianLancer', 'persianStandard', 'standard', 'persianHerald', 'rest'],
  'hydaspes-326bc': ['herald', 'king', 'elephant', 'pike', 'lancer', 'chariot', 'javelin', 'standard', 'rest'],
  'trebia-218bc': ['romanHerald', 'hannibal', 'warElephant', 'numidian', 'legion', 'eagle', 'tanit', 'punicHerald', 'wounded'],
  'trasimene-217bc': ['romanHerald', 'hannibal', 'numidian', 'legion', 'eagle', 'tanit', 'punicHerald', 'wounded'],
  'syracuse-213bc': ['romanHerald', 'legion', 'eagle', 'herald', 'tent', 'wounded'],
  'metaurus-207bc': ['romanHerald', 'hannibal', 'warElephant', 'legion', 'eagle', 'tanit', 'punicHerald', 'wounded'],
  'cannae-216bc': ['romanHerald', 'hannibal', 'legion', 'numidian', 'veteran', 'eagle', 'tanit', 'punicHerald', 'wounded'],
  'ilipa-206bc': ['romanHerald', 'scipio', 'warElephant', 'legion', 'veteran', 'numidian', 'eagle', 'tanit', 'punicHerald', 'wounded'],
  'zama-202bc': ['romanHerald', 'warElephant', 'hannibal', 'legion', 'celt', 'scipio', 'numidian', 'veteran', 'eagle', 'tanit', 'punicHerald', 'wounded'],
  'bibracte-58bc': ['caesarsHorn', 'gaul', 'caesar', 'wagon', 'divico', 'caesarsLegion', 'carnyx', 'mule', 'boar', 'gaulsHorse', 'caesarsEagle', 'caesarsWounded'],
  'dyrrhachium-48bc': ['caesarsLegion', 'caesarsWounded', 'caesar', 'mule', 'caesarsHorn', 'caesarsEagle'],
  'pharsalus-48bc': ['caesarsHorn', 'caesar', 'caesarsEagle', 'caesarsLegion', 'mule', 'caesarsWounded'],
  'thapsus-46bc': ['caesarsLegion', 'caesar', 'caesarsEagle', 'caesarsWounded', 'mule', 'caesarsHorn'],
  'munda-45bc': ['caesarsEagle', 'caesarsLegion', 'caesarsHorn', 'caesar', 'caesarsWounded', 'mule'],
  'vosges-58bc': ['caesar', 'wagon', 'caesarsLegion', 'mule', 'gaulsHorse', 'caesarsHorn', 'caesarsEagle', 'caesarsWounded'],
  'sabis-57bc': ['caesarsHorn', 'gaul', 'caesar', 'caesarsLegion', 'carnyx', 'mule', 'boar', 'gaulsHorse', 'caesarsEagle', 'caesarsWounded'],
  'wintercamp-54bc': ['caesarsLegion', 'gaul', 'caesarsWounded', 'carnyx', 'caesar', 'gaulsHorse', 'boar', 'mule', 'caesarsEagle', 'caesarsHorn'],
  'gergovia-52bc': ['mule', 'gaul', 'caesar', 'caesarsLegion', 'carnyx', 'gaulsHorse', 'caesarsHorn', 'boar', 'caesarsEagle', 'caesarsWounded'],
  'alesia-52bc': ['caesar', 'gaul', 'caesarsLegion', 'carnyx', 'gaulsHorse', 'caesarsHorn', 'boar', 'caesarsEagle', 'caesarsWounded'],
  'gaugamela-331bc': ['herald', 'greatKing', 'pike', 'chariot', 'king', 'elephant', 'lancer', 'persianLancer', 'javelin', 'persianStandard', 'standard', 'camel', 'persianHerald', 'rest'],
};
export const FRONT_ANY: (keyof typeof PAPER)[] = ['herald'];
