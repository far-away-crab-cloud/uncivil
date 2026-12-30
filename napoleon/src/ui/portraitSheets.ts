// The sheets of portraits, and who is where in them, four to a row. All of these people were painted in their lifetime, and the
// portraits follow what the paintings show in a few words: napoleon/art/pixellab/raw.
export const SHEETS: { key: string; url: string; who: string[] }[] = [
  {
    key: 'napoleon-portraits-1',
    url: new URL('../assets/portraits/portraits-1.png', import.meta.url).href,
    who: [
      'napoleon', 'soult', 'davout', 'lannes',
      'murat', 'bernadotte', 'friant', 'rapp',
      'tsar', 'kutuzov', 'bagration', 'buxhowden',
      'francis', 'weyrother', 'liechtenstein', 'constantine',
    ],
  },
  {
    // the last three of the second row and the two at the end are nobody in particular
    key: 'napoleon-portraits-2',
    url: new URL('../assets/portraits/portraits-2.png', import.meta.url).href,
    who: [
      'saint-hilaire', 'vandamme', 'legrand', 'bessieres',
      'berthier', 'oudinot', 'grenadier', 'drummer-boy',
      'dokhturov', 'langeron', 'miloradovich', 'przhebishevsky',
      'kienmayer', 'kollowrat', 'miller', 'cossack-ataman',
    ],
  },
];
