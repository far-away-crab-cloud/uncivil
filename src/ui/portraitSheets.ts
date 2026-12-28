// The sheets of pixel art portraits, and who is where in them. Kept apart from portraits.ts, which draws them, so that
// the pages of the site can cut the same portraits out (scripts/site.ts): nothing here needs the game to be running.

/** Size of one portrait in a sheet, and the part of it that fills a card at twice its size. */
export const CELL = 64;
export const CROP = { x: 9, y: 1, w: 49, h: 63 };

// Everyone's pixel art portraits, in the order of each sheet, four to a row. A commander who is new, or whose
// sheet does not load, is drawn from LOOKS (portraits.ts).
/** `cell`: the size of the cells in a sheet of larger portraits, each already cut to the shape of the card. */
export const SHEETS: { key: string; url: string; who: string[]; cell?: { w: number; h: number } }[] = [
  {
    key: 'portraits-1',
    url: new URL('../../uncivil/src/assets/portraits/portraits-1.png', import.meta.url).href,
    who: [
      'grant', 'sheridan', 'thomas', 'meade',
      'mcdowell', 'hooker', 'hancock', 'sherman',
      'relee', 'hood', 'bragg', 'longstreet',
      'cheatham', 'beauregard', 'jackson', 'hardee',
    ],
  },
  {
    key: 'portraits-2',
    url: new URL('../../uncivil/src/assets/portraits/portraits-2.png', import.meta.url).href,
    who: [
      'burnside', 'porter', 'rosecrans', 'anderson',
      'couch', 'mcclellan', 'pope', 'buell',
      'aphill', 'breckinridge', 'cleburne', 'gordon',
      'pickett', 'ewell', 'buckner', 'forrest',
    ],
  },
  {
    key: 'portraits-3',
    url: new URL('../../uncivil/src/assets/portraits/portraits-3.png', import.meta.url).href,
    who: [
      'howard', 'wright', 'warren', 'mcpherson',
      'logan', 'custer', 'mcclernand', 'garfield',
      'polk', 'early', 'pemberton', 'mcculloch',
      'johnston', 'pillow', 'price', 'stuart',
    ],
  },
  {
    key: 'portraits-4',
    url: new URL('../../uncivil/src/assets/portraits/portraits-4.png', import.meta.url).href,
    who: [
      'mccook', 'sickles', 'lewwallace', 'sigel',
      'lyon', 'sumner', 'meagher', 'chamberlain',
      'asjohnston', 'rhanderson', 'apstewart', 'fitzlee',
      'loring', 'sdlee', 'floyd', 'bowen',
    ],
  },
  {
    key: 'portraits-5',
    url: new URL('../../uncivil/src/assets/portraits/portraits-5.png', import.meta.url).href,
    who: [
      'buford', 'reynolds', 'sedgwick', 'kearny',
      'schofield', 'upton', 'heintzelman', 'doubleday',
      'dhhill', 'armistead', 'hampton', 'wheeler',
      'rodes', 'ramseur', 'alexander', 'evans',
    ],
  },
  {
    key: 'portraits-6',
    url: new URL('../../uncivil/src/assets/portraits/portraits-6.png', import.meta.url).href,
    who: [
      'ricketts', 'crittenden', 'birney', 'blair',
      'sykes', 'merritt', 'slocum', 'gilbert',
      'crook', 'barlow', 'torbert', 'willcox',
      'rousseau', 'richardson', 'reno', 'geary',
    ],
  },
  {
    key: 'portraits-7',
    url: new URL('../../uncivil/src/assets/portraits/portraits-7.png', import.meta.url).href,
    who: [
      'ayres', 'potter', 'berdan', 'vancleve',
      'mitchell', 'rotyler', 'tgstevenson', 'pleasonton',
      'kershaw', 'ejohnson', 'bjohnson', 'bate',
      'cwilcox', 'field', 'heth', 'whiting',
    ],
  },
  {
    key: 'portraits-8',
    url: new URL('../../uncivil/src/assets/portraits/portraits-8.png', import.meta.url).href,
    who: [
      'dmgregg', 'kilpatrick', 'duffie', 'ames',
      'banks', 'keyes', 'ord', 'farragut',
      'wejones', 'whflee', 'hbmcclellan', 'magruder',
      'vandorn', 'mahone', 'gardner', 'gwsmith',
    ],
  },
  // some are for battles that may come later: they wait on the People screen (WAITING in scenario/people.ts)
  {
    key: 'portraits-10',
    url: new URL('../../uncivil/src/assets/portraits/portraits-10.png', import.meta.url).href,
    who: [
      'vanbrunt', 'gumorris', 'jbsmith', 'worden',
      'sdgreene', 'cjones', 'jrtucker', 'foote',
      'ddporter', 'walke', 'ellet', 'weitzel',
      'csnavy', 'riverboat', 'jkduncan', 'ericsson',
    ],
  },
  {
    key: 'portraits-9',
    url: new URL('../../uncivil/src/assets/portraits/portraits-9.png', import.meta.url).href,
    who: [
      'myer', 'burrell', 'renshaw', 'wainwright',
      'edwardlea', 'craven', 'drayton', 'jouett',
      'alden', 'granger', 'collins', 'page',
      'leonsmith', 'albertlea', 'buchanan', 'jdjohnston',
    ],
  },
  {
    key: 'portraits-11',
    url: new URL('../../uncivil/src/assets/portraits/portraits-11.png', import.meta.url).href,
    who: [
      'griffin', 'getty', 'wilson', 'cfsmith',
      'gibbon', 'hayes', 'emory', 'schurz',
      'opdycke', 'steedman', 'franklin', 'hovey',
      'kirbysmith', 'bee', 'mclaws', 'toombs',
    ],
  },
  {
    key: 'portraits-12',
    url: new URL('../../uncivil/src/assets/portraits/portraits-12.png', import.meta.url).href,
    who: [
      'barry', 'sturgis', 'totten', 'butterfield',
      'cox', 'dodge', 'leggett', 'starkweather',
      'ajsmith', 'hazen', 'wfsmith', 'stanley',
      'hoke', 'stevenson', 'tilghman', 'gregg',
    ],
  },
  {
    key: 'portraits-13',
    url: new URL('../../uncivil/src/assets/portraits/portraits-13.png', import.meta.url).href,
    who: [
      'hunter', 'hurlbut', 'mansfield', 'mcarthur',
      'peabody', 'tyler', 'webster', 'whlwallace',
      'wilder', 'woodt', 'prentiss', 'wadsworth',
      'pearce', 'ruggles', 'weightman', 'pegram',
    ],
  },
  {
    key: 'portraits-14',
    url: new URL('../../uncivil/src/assets/portraits/portraits-14.png', import.meta.url).href,
    who: [
      'jcdavis', 'seymour',
    ],
  },
  {
    key: 'portraits-15',
    url: new URL('../../uncivil/src/assets/portraits/portraits-15.png', import.meta.url).href,
    cell: { w: 98, h: 126 },
    who: ['chdavis', 'awellet', 'jemontgomery', 'mjthompson'],
  },
  {
    key: 'portraits-16',
    url: new URL('../../uncivil/src/assets/portraits/portraits-16.png', import.meta.url).href,
    cell: { w: 62, h: 80 },
    who: [
      'pleasants', 'reese', 'ledlie', 'ferrero',
      'hgthomas', 'dorsey', 'selliott', 'weisiger',
    ],
  },
  {
    key: 'portraits-17',
    url: new URL('../../uncivil/src/assets/portraits/portraits-17.png', import.meta.url).href,
    who: [
      'tbailey', 'csboggs', 'hhbell', 'warley',
      'huger', 'kennon', 'dwight', 'cailloux',
      'grover', 'augur', 'twsherman', 'dow',
      'grierson', 'igwsteedman', 'beall', 'wrmiles',
    ],
  },
  // the last seven are for battles that may come later
  {
    key: 'portraits-18',
    url: new URL('../../uncivil/src/assets/portraits/portraits-18.png', import.meta.url).href,
    who: [
      'jwbissell', 'eapaine', 'schamilton', 'letterman',
      'mackall', 'hollins', 'lmwalker', 'gantt',
      'hmcguire', 'mccown', 'bhuger', 'dhmaury',
      'isstevens', 'casey', 'jmpalmer', 'oglesby',
    ],
  },
  // Corinth, with a real eagle
  {
    key: 'portraits-19',
    url: new URL('../../uncivil/src/assets/portraits/portraits-19.png', import.meta.url).href,
    who: [
      'oldabe', 'cshamilton', 'tadavies', 'mckean',
      'hackleman', 'jwfuller', 'mower', 'mmcrocker',
      'hebert', 'megreen', 'cabell', 'wprogers',
      'mlovell', 'villepigue', 'arust', 'nbbuford',
    ],
  },
  // Seven Pines and Pea Ridge
  {
    key: 'portraits-20',
    url: new URL('../../uncivil/src/assets/portraits/portraits-20.png', import.meta.url).href,
    who: [
      'lowe', 'naglee', 'curtis', 'osterhaus',
      'asboth', 'eacarr', 'vandever', 'pettigrew',
      'hatton', 'mjenkins', 'hlittle', 'mcintosh',
      'apike', 'watie', 'wyslack', 'greer',
    ],
  },
  // Iuka, Olustee and Chantilly
  {
    key: 'portraits-21',
    url: new URL('../../uncivil/src/assets/portraits/portraits-21.png', import.meta.url).href,
    who: [
      'sanborn', 'sears', 'jrhawley', 'fribley',
      'wbarton', 'jmontgomery', 'hallowell', 'swails',
      'hstevens', 'poe', 'whitfield', 'finegan',
      'colquitt', 'gpharrison', 'lawton', 'lobranch',
    ],
  },
  // Malvern Hill, Sailor's Creek and division commanders
  {
    key: 'portraits-22',
    url: new URL('../../uncivil/src/assets/portraits/portraits-22.png', import.meta.url).href,
    who: [
      'hunt', 'tomcuster', 'humphreys', 'keifer',
      'steinwehr', 'whfrench', 'rwjohnson', 'jcrobinson',
      'baird', 'swcrawford', 'devens', 'devin',
      'ehatch', 'chilton', 'trimble', 'custislee',
    ],
  },
  // more division commanders
  {
    key: 'portraits-23',
    url: new URL('../../uncivil/src/assets/portraits/portraits-23.png', import.meta.url).href,
    who: [
      'kimball', 'morell', 'negley', 'ruger',
      'mlsmith', 'wheaton', 'aswilliams', 'drjones',
      'pattonanderson', 'jcbrown', 'gist', 'johnpegram',
      'rosser', 'whtwalker', 'walthall', 'withers',
    ],
  },
  {
    key: 'portraits-24',
    url: new URL('../../uncivil/src/assets/portraits/portraits-24.png', import.meta.url).href,
    who: [
      'jgfoster', 'njhall', 'gvfox', 'carlin',
      'jdmorgan', 'rsripley', 'pryor', 'wigfall',
      'taliaferro', 'wdporter', 'slphelps', 'heiman',
    ],
  },
  {
    key: 'portraits-25',
    url: new URL('../../uncivil/src/assets/portraits/portraits-25.png', import.meta.url).href,
    who: [
      'stembel', 'kilty', 'steele', 'jegriffith',
      'jhforney', 'martinsmith', 'waul', 'harker',
      'danmccook', 'sgfrench', 'cockrell', 'maney',
      'whmartin', 'watkins', 'featherston', 'slough',
    ],
  },
  {
    key: 'portraits-26',
    url: new URL('../../uncivil/src/assets/portraits/portraits-26.png', import.meta.url).href,
    who: [
      'tappan', 'chivington', 'mchaves', 'scurry',
      'pyron', 'raguet', 'shropshire', 'valle',
      'gillmore', 'gcstrong', 'hsputnam', 'rgshaw',
      'whcarney', 'lhdouglass', 'gaillard', 'jhagood',
    ],
  },
  {
    key: 'portraits-27',
    url: new URL('../../uncivil/src/assets/portraits/portraits-27.png', import.meta.url).href,
    who: [
      'snbenjamin', 'fwjudge', 'bghumphreys', 'gbryan',
      'stahel', 'thoburn', 'hadupont', 'wharton',
      'gspatton', 'imboden', 'shipp', 'etyler',
      'sewardjr', 'gedavis', 'mccausland', 'clevans',
    ],
  },
  {
    key: 'portraits-28',
    url: new URL('../../uncivil/src/assets/portraits/portraits-28.png', import.meta.url).href,
    who: [
      'rtaylor', 'cswinder', 'crwheat', 'jwlatimer',
      'ghgordon', 'bgrimes', 'rmackenzie', 'eparker',
      'wmclean', 'dgovan', 'jhlewis', 'gpeste',
      'hinks', 'shelby', 'marmaduke', 'blunt',
    ],
  },
  {
    key: 'portraits-29',
    url: new URL('../../uncivil/src/assets/portraits/portraits-29.png', import.meta.url).href,
    who: [
      'hindman', 'herron', 'ahterry', 'wlamb',
      'nmcurtis', 'bharrison', 'darussell', 'jennison',
      'bierce', 'hawise', 'kautz', 'dearing',
      'averell', 'fagan', 'gpennypacker', 'jaharman',
    ],
  },
  {
    key: 'portraits-30',
    url: new URL('../../uncivil/src/assets/portraits/portraits-30.png', import.meta.url).href,
    who: [
      'jnewton', 'ahays', 'gsgreene', 'jccaldwell',
      'wdpender', 'emlaw', 'westarke', 'trobriand',
      'namiles', 'hgberry', 'gamccall', 'jlkemper',
      'ttmunford', 'bullnelson', 'bfbutler', 'thneill',
    ],
  },
  // these two are only on the People screen so far
  {
    key: 'portraits-politicians',
    url: new URL('../../uncivil/src/assets/portraits/portraits-politicians.png', import.meta.url).href,
    who: [
      'lincoln', 'seward', 'stanton', 'chase',
      'welles', 'ajohnson', 'stevens', 'douglass',
      'jeffdavis', 'stephens', 'benjamin', 'seddon',
      'mallory', 'memminger', 'reagan', 'vance',
    ],
  },
  {
    key: 'portraits-people',
    url: new URL('../../uncivil/src/assets/portraits/portraits-people.png', import.meta.url).href,
    who: [
      'u_private', 'u_sergeant', 'drummer', 'gunner',
      'c_private', 'veteran', 'boy', 'c_sergeant',
      'nurse', 'surgeon', 'chaplain', 'telegrapher',
      'reporter', 'farmer', 'freedwoman', 'freedman',
    ],
  },
  {
    // faces for the made-up people of random battles
    key: 'portraits-random',
    url: new URL('../../uncivil/src/assets/portraits/portraits-random.png', import.meta.url).href,
    who: [
      'rand_u1', 'rand_u2', 'rand_u3', 'rand_u4',
      'rand_c1', 'rand_c2', 'rand_c3', 'rand_c4',
      'rand_shopkeeper', 'rand_blacksmith', 'rand_oldfarmer', 'rand_freedman',
      'rand_mother', 'rand_widow', 'rand_young', 'rand_freedwoman',
    ],
  },
];

/** Where someone's portrait is: the sheet's file, and the part of it to cut out. Null for someone who is drawn in code. */
export function portraitOf(id: string): { url: string; x: number; y: number; w: number; h: number } | null {
  const sheet = SHEETS.find((s) => s.key !== 'portraits-random' && s.who.includes(id));
  if (!sheet) return null;
  const cell = sheet.cell ?? { w: CELL, h: CELL };
  const crop = sheet.cell ? { x: 0, y: 0, ...sheet.cell } : CROP;
  const i = sheet.who.indexOf(id);
  return { url: sheet.url, x: (i % 4) * cell.w + crop.x, y: Math.floor(i / 4) * cell.h + crop.y, w: crop.w, h: crop.h };
}
