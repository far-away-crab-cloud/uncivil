// The sheets of portraits, and who is where in them. Kept apart from what draws them (src/ui/portraits.ts), so that the pages of
// a site can cut the same portraits out: nothing here needs the game to be running.

/** Size of one portrait in a sheet, and the part of it that fills a card at twice its size. */
export const CELL = 64;
export const CROP = { x: 9, y: 1, w: 49, h: 63 };

/** Everyone's portrait, in the order of the sheet, four to a row. Nobody knows what most of them looked like: there are ancient portraits of Alexander, and heads that may be Scipio's and Hannibal's. */
export const SHEETS: { key: string; url: string; who: string[]; cell?: { w: number; h: number } }[] = [
  {
    key: 'portraits-1',
    url: new URL('../assets/portraits/portraits-1.png', import.meta.url).href,
    who: [
      'alexander', 'parmenion', 'philotas', 'cleitus',
      'nicanor', 'craterus', 'coenus', 'hephaestion',
      'darius', 'bessus', 'mazaeus', 'patron',
      'herald', 'persian-herald', 'menidas', 'aretes',
    ],
  },
  {
    // the people of the battles before and after Gaugamela. The third and fourth rows wait for theirs.
    key: 'portraits-2',
    url: new URL('../assets/portraits/portraits-2.png', import.meta.url).href,
    who: [
      'memnon', 'arsites', 'spithridates', 'mithridates',
      'arsames', 'rheomithres', 'omares', 'calas',
      'porus', 'philip', 'ariobarzanes', 'azemilcus',
      'amyntas', 'ptolemy', 'scythian-chief', 'demosthenes',
    ],
  },
  {
    // the people of Issus, and of the battles still to come: some still wait for theirs
    key: 'portraits-3',
    url: new URL('../assets/portraits/portraits-3.png', import.meta.url).href,
    who: [
      'nabarzanes', 'oxathres', 'thymondas', 'sisygambis',
      'perdiccas', 'meleager', 'sitalces', 'cretan',
      'seleucus', 'porus-son', 'taxiles', 'mahout',
      'theagenes', 'chares', 'shepherd', 'diades',
    ],
  },
  {
    // the people of the war with Hannibal. Some of the last row wait for their battles.
    key: 'portraits-4',
    url: new URL('../assets/portraits/portraits-4.png', import.meta.url).href,
    who: [
      'scipio', 'laelius', 'masinissa', 'centurion',
      'hannibal', 'carthage-horse', 'tychaeus', 'celtic-chief',
      'roman-herald', 'carthage-herald', 'elephant-driver', 'libyan-captain',
      'hasdrubal', 'mago', 'marcellus', 'archimedes',
    ],
  },
  {
    // the two historians who tell that war's battles, and more of its people. Most wait for their battles.
    key: 'portraits-5',
    url: new URL('../assets/portraits/portraits-5.png', import.meta.url).href,
    who: [
      'polybius', 'livy', 'hasdrubal-gesco', 'spanish-chief',
      'marcius', 'silanus', 'paullus', 'varro',
      'servilius', 'maharbal', 'sempronius', 'publius-scipio',
      'flaminius', 'nero', 'livius', 'epicydes',
    ],
  },
  {
    // Caesar's war in Gaul, and the two who tell of it. Some wait for their battles. There are old portraits of Caesar and Cicero, and none of anybody else here that is sure.
    key: 'portraits-6',
    url: new URL('../assets/portraits/portraits-6.png', import.meta.url).href,
    who: [
      'caesar', 'labienus', 'pollio', 'cicero',
      'publius-crassus', 'baculus', 'antony', 'muleteer',
      'divico', 'vercingetorix', 'boduognatus', 'commius',
      'ariovistus', 'diviciacus', 'boii-chief', 'horn-blower',
    ],
  },
  {
    // people at the Sabis whom Caesar mentions without a name, and a merchant whom he doesn't
    key: 'portraits-7',
    url: new URL('../assets/portraits/portraits-7.png', import.meta.url).href,
    who: ['treveri-rider', 'hedge-layer', 'wine-merchant', 'camp-servant'],
  },
  {
    // people at Gergovia. Caesar names the first three; the women on the wall have no names
    key: 'portraits-8',
    url: new URL('../assets/portraits/portraits-8.png', import.meta.url).href,
    who: ['teutomatus', 'lucius-fabius', 'petronius', 'gergovia-woman'],
  },
  {
    // people at Alesia. There is no old portrait of either
    key: 'portraits-9',
    url: new URL('../assets/portraits/portraits-9.png', import.meta.url).href,
    who: ['decimus-brutus', 'vercassivellaunus'],
  },
  {
    // people at Cicero's winter camp. The faces are made up
    key: 'portraits-10',
    url: new URL('../assets/portraits/portraits-10.png', import.meta.url).href,
    who: ['quintus-cicero', 'pullo', 'vorenus', 'ambiorix'],
  },
  {
    // The envoy in chains, a soldier who made a joke that Caesar wrote down, a woman of the Suebi, and Pompey, who waits for his war: that one is after the old portraits of him, which all show the hair
    key: 'portraits-11',
    url: new URL('../assets/portraits/portraits-11.png', import.meta.url).href,
    who: ['procillus', 'tenth-soldier', 'lot-caster', 'pompey'],
  },
  {
    // Caesar against Pompey: the centurion, and three who wait for Africa, one of whom was at Pharsalus first
    key: 'portraits-12',
    url: new URL('../assets/portraits/portraits-12.png', import.meta.url).href,
    who: ['crastinus', 'metellus-scipio', 'cato', 'juba'],
  },
  {
    // Africa and Spain
    key: 'portraits-13',
    url: new URL('../assets/portraits/portraits-13.png', import.meta.url).href,
    who: ['gnaeus-pompey', 'bogud', 'afranius', 'fifth-soldier'],
  },
];

/** Where someone's portrait is: the sheet's file, and the part of it to cut out. Null for someone who is drawn in code. */
export function portraitOf(id: string): { url: string; x: number; y: number; w: number; h: number } | null {
  const sheet = SHEETS.find((s) => s.who.includes(id));
  if (!sheet) return null;
  const i = sheet.who.indexOf(id);
  return { url: sheet.url, x: (i % 4) * CELL + CROP.x, y: Math.floor(i / 4) * CELL + CROP.y, w: CROP.w, h: CROP.h };
}
