// The music of Japan's Warring States. What was sung then is known from the words, and hardly from the notes. So everything here was written for this game,
// in two of the scales that Japanese songs are in: the one of the koto and the shamisen, with its two half steps (D E♭ G A B♭), which is mostly younger than
// these wars, and the older one of the work songs and the dances in the fields (D F G A C), which has none.

import type { TuneDef } from '@core/audio/tune';

export const SUNG: TuneDef[] = [];

export const TITLE_TUNE: TuneDef = {
  id: 'fifty-years',
  title: 'Fifty Years',
  note: 'Written for this game, in the scale of the koto. Before Okehazama Nobunaga sang that a man has fifty years, and that they are gone like a dream. He got to forty-nine.',
  bpm: 80,
  style: 'parlor',
  where: 'menus',
  abc: `M:4/4
L:1/8
K:C
|:D4 _E2D2|G4 A4|_B2A2 G2_E2|D8|A4 _B2A2|d4 _B2A2|G2A2 G2_E2|D8:|
|:d4 _e2d2|_B4 A4|_B2A2 G2A2|G8|A4 G2_E2|G4 _E2D2|_E2G2 A2_E2|D8:|`,
};

/** The menus open with the title tune, and these follow it. */
export const MENU_TUNES: TuneDef[] = [
  {
    id: 'rice-planting',
    title: 'Everybody Wades',
    note: 'Written for this game, in the scale of the songs that were sung for planting rice, all in a row and up to the knees.',
    bpm: 104,
    style: 'parlor',
    where: 'menus',
    abc: `M:2/4
L:1/8
K:C
|:D2F2|G2A2|c2AG|A4|c2AG|F2G2|AGFD|D4:|
|:A2c2|d2c2|dcAG|A4|c2AG|F2G2|AGFD|D4:|`,
  },
];

export const CAMPAIGN_TUNE: TuneDef = {
  id: 'cuckoo',
  title: 'If the Cuckoo Does Not Sing',
  note: 'Written for this game, for a rhyme of later times. The cuckoo will not sing. Nobunaga says: kill it. Hideyoshi says: make it want to. Ieyasu says: wait.',
  bpm: 100,
  style: 'strings',
  where: 'campaign',
  abc: `M:4/4
L:1/8
K:C
|:c2A2 c2A2|G4 F4|G2A2 c2d2|A8|c2A2 c2A2|G4 F4|D2F2 G2F2|D8:|
|:d2d2 f2d2|c4 A4|c2A2 G2A2|G8|A2c2 d2c2|A4 G4|F2G2 F2D2|D8:|`,
};

export const CAMPAIGN_TUNES: TuneDef[] = [
  {
    id: 'east-sea-road',
    title: 'By Palanquin on the East Sea Road',
    note: 'Written for this game, in the scale of the koto. Four men carry, one is carried, and there is no hurry at all.',
    bpm: 84,
    style: 'strings',
    where: 'campaign',
    side: 'warlord',
    abc: `M:4/4
L:1/8
K:C
|:A2A2 _B2A2|G4 _E4|G2G2 A2G2|_E4 D4|D2_E2 G2A2|_B4 A4|G2_E2 G2_E2|D8:|
|:d2d2 _e2d2|_B4 A4|_B2_B2 A2G2|A8|G2A2 _B2A2|G4 _E4|D2_E2 G2_E2|D8:|`,
  },
];

/** This war has no valley that a tune is about. */
export const VALLEY_TUNE: TuneDef | null = null;

export const IDLE_TUNE: TuneDef = {
  id: 'frogs-of-owari',
  title: 'The Frogs of Owari',
  note: 'Written for this game: a paddy in June, after everybody has gone home.',
  bpm: 60,
  style: 'parlor',
  where: 'idle',
  fiddle: true,
  abc: `M:3/4
L:1/8
K:C
|:D4 G2|A6|_B2 A2 G2|A6|d4 _B2|A4 G2|_E2 G2 _E2|D6:|
|:d4 _e2|d4 _B2|A2 _B2 d2|A6|G4 A2|_B2 A2 G2|_E4 G2|D6:|`,
};

export const DEFEAT_TUNE: TuneDef = {
  id: 'empty-palanquin',
  title: 'The Empty Palanquin',
  note: 'Written for this game, in the scale of the koto. It was found on the hill, in good order.',
  bpm: 52,
  style: 'parlor',
  where: 'defeat',
  fiddle: true,
  abc: `M:4/4
L:1/8
K:C
d4 _B2A2|G4 _E4|G2A2 _B2A2|G8|A4 G2_E2|D4 _E4|G2_E2 D2_E2|D8|`,
};

export const COSTLY_TUNE: TuneDef = {
  id: 'one-long-note',
  title: 'The Conch at Evening',
  note: 'Written for this game, on the few notes that can be blown on a conch shell by somebody who is good at it.',
  bpm: 50,
  style: 'bugle',
  where: 'costly',
  abc: `M:4/4
L:1/8
K:C
C8|G8|C4 G4|c8|G4 c4|G8|C4 G4|C8|`,
};

/** For battle. */
export const MARCHES: TuneDef[] = [
  {
    id: 'fool-of-owari',
    title: 'The Fool of Owari',
    note: 'Written for this game, in the scale of the dances of the villages. At his father\'s funeral Nobunaga turned up late, in the wrong clothes, and threw a handful of incense at the altar.',
    bpm: 126,
    style: 'fife',
    side: 'unifier',
    abc: `M:2/4
L:1/8
K:C
|:DDFG|A2A2|cAGF|G2G2|AAcd|c2A2|GFGF|D4:|
|:ddcA|c2c2|AAGF|G2G2|AAcd|c2A2|GFGF|D4:|`,
  },
  {
    id: 'golden-umbrella',
    title: 'The Golden Umbrella',
    note: 'Written for this game. Nobunaga\'s great standard was a golden umbrella on a pole. It was not for rain, but it did rain.',
    bpm: 112,
    style: 'fife',
    side: 'unifier',
    abc: `M:2/4
L:1/8
K:C
|:G2AG|F2G2|AcAG|F2D2|G2AG|F2G2|AGFG|D4:|
|:c2dc|A2c2|dcAG|A2G2|c2dc|A2G2|AGFG|D4:|`,
  },
  {
    id: 'another-song',
    title: 'Another Song!',
    note: 'Written for this game, in the scale of the koto. Yoshimoto had songs sung on the hill of Okehazama because the day was going so well.',
    bpm: 108,
    style: 'fife',
    side: 'warlord',
    abc: `M:2/4
L:1/8
K:C
|:AA_BA|G2_E2|GG_ED|_E2D2|D_EGA|_B2A2|G_EG_E|D4:|
|:dd_ed|_B2A2|_B_BAG|A2A2|GA_BG|A2G2|G_EG_E|D4:|`,
  },
  {
    id: 'three-provinces',
    title: 'Three Provinces and a Half',
    note: 'Written for this game: Suruga, Totomi, Mikawa, and as much of Owari as could be had before lunch.',
    bpm: 104,
    style: 'fife',
    side: 'warlord',
    abc: `M:2/4
L:1/8
K:C
|:D2_EG|A2A2|_BAG_E|G2G2|A2_Bd|_B2A2|G_ED_E|D4:|
|:d2_Bd|A2A2|_BAG_E|G2A2|_B2AG|A2G2|G_ED_E|D4:|`,
  },
];
