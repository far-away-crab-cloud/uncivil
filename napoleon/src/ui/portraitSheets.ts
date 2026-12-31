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
  {
    // the first is Napoleon as he looked in Italy and Egypt: `face` on his character
    key: 'napoleon-portraits-3',
    url: new URL('../assets/portraits/portraits-3.png', import.meta.url).href,
    who: [
      'bonaparte', 'joubert', 'massena', 'lasalle',
      'leclerc', 'desaix', 'kellermann', 'marmont',
      'alvinczi', 'lusignan', 'quosdanovich', 'vukassovich',
      'murad', 'ibrahim', 'ayyub', 'jabarti',
    ],
  },
  {
    key: 'napoleon-portraits-4',
    url: new URL('../assets/portraits/portraits-4.png', import.meta.url).href,
    who: [
      'victor', 'rey', 'reynier', 'bon',
      'dugua', 'rampon', 'ney', 'mortier',
      'melas', 'zach', 'ott', 'hadik',
      'kaim', 'liptay', 'koblos', 'ocskay',
    ],
  },
  {
    key: 'napoleon-portraits-5',
    url: new URL('../assets/portraits/portraits-5.png', import.meta.url).href,
    who: [
      'grouchy', 'eugene', 'poniatowski', 'caulaincourt',
      'erlon', 'reille', 'lobau', 'cambronne',
      'bennigsen', 'gorchakov', 'barclay', 'raevsky',
      'tuchkov', 'platov', 'kutaisov', 'yermolov',
    ],
  },
  {
    // the last row is nobody in particular
    key: 'napoleon-portraits-6',
    url: new URL('../assets/portraits/portraits-6.png', import.meta.url).href,
    who: [
      'wellington', 'uxbridge', 'picton', 'orange',
      'ponsonby', 'hill', 'macdonell', 'baring',
      'blucher', 'gneisenau', 'bulow', 'ziethen',
      'old-guard', 'piper', 'cantiniere', 'farmer',
    ],
  },
];
