// The sheets of portraits, and who is where in them, four to a row. Nobody painted any of these people while they lived: the portraits are
// made up, after what the chronicles say of them in a few words (crusades/src/assets/CREDITS.md).
export const SHEETS: { key: string; url: string; who: string[] }[] = [
  {
    key: 'crusades-portraits-1',
    url: new URL('../assets/portraits/portraits-1.png', import.meta.url).href,
    who: [
      'richard', 'burgundy', 'guy', 'garnier',
      'sable', 'champagne', 'avesnes', 'des-barres',
      'saladin', 'al-adil', 'taqi-al-din', 'al-afdal',
      'baha-al-din', 'ala-al-din', 'musek', 'qaimaz',
    ],
  },
  {
    // the sergeant, the crossbowman and the washerwoman, and the last row, are nobody in particular. Queen Joan and Conrad wait for their battles
    key: 'crusades-portraits-2',
    url: new URL('../assets/portraits/portraits-2.png', import.meta.url).href,
    who: [
      'leicester', 'dreux', 'beauvais', 'carew',
      'humphrey', 'ambroise', 'old-sergeant', 'arbalester',
      'washerwoman', 'balian', 'queen-joan', 'conrad',
      'drummer-on-camel', 'turkoman-chief', 'bedouin-scout', 'archer-captain',
    ],
  },
  {
    // those of Jerusalem wait for their battle
    key: 'crusades-portraits-3',
    url: new URL('../assets/portraits/portraits-3.png', import.meta.url).href,
    who: [
      'baldwin', 'raynald', 'odo', 'baldwin-ramla',
      'reginald', 'joscelin', 'albert', 'raymond',
      'gerard', 'aimery', 'heraclius', 'maria-comnena',
      'isa', 'ahmad', 'ivelin', 'gokbori',
    ],
  },
  {
    // those of Acre and Jaffa wait for their battles. The Genoese, the priest, the baker, the miner and the water carrier are nobody in particular
    key: 'crusades-portraits-4',
    url: new URL('../assets/portraits/portraits-4.png', import.meta.url).href,
    who: [
      'geoffrey', 'louis', 'andrew', 'henry-tyois',
      'mauleon', 'genoese', 'wet-priest', 'baker',
      'mashtub', 'qaraqush', 'abu-al-haija', 'al-zahir',
      'al-janah', 'imad', 'miner', 'water-carrier',
    ],
  },
];
