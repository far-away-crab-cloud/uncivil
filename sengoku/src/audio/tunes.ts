// The music of Japan's Warring States. What was sung then is known from the words, and hardly from the notes. So nearly everything here was written for this game,
// in two of the scales that Japanese songs are in: the one of the koto and the shamisen, with its two half steps (D E♭ G A B♭), which is mostly younger than
// these wars, and the older one of the work songs and the dances in the fields (D F G A C), which has none.
//
// Three are old and in the public domain. Sakura, Sakura is from the Edo period, and was printed in a book for beginners on the koto in 1888. Etenraku is
// here as the song that schools teach (Etenraku imayo), without what a court orchestra adds. Kuroda Bushi is that tune as samurai sang it over
// their cups, in the scale with the half steps. The story of the spear is an old one, and nobody can say how true it is.

import type { TuneDef } from '@core/audio/tune';

export const SUNG: TuneDef[] = [];

export const TITLE_TUNE: TuneDef = {
  id: 'fifty-years',
  title: 'Fifty Years',
  note: 'Written for this game, in the scale of the koto. Before Okehazama Nobunaga sang that a man has fifty years, and that they are gone like a dream. He got to forty-nine.',
  bpm: 80,
  style: 'own',
  band: 'koto',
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
    id: 'sakura',
    title: 'Sakura, Sakura',
    note: 'A song of the cherry blossoms, and younger than these wars: townspeople sang it in the long peace after them. It was printed for beginners on the koto in 1888.',
    bpm: 72,
    style: 'own',
    band: 'koto-quiet',
    where: 'menus',
    abc: `M:4/4
L:1/8
K:C
A2A2 B4|A2A2 B4|A2B2 c2B2|A2BA F4|E2C2 E2F2|E2EC B,4|A2B2 c2B2|A2BA F4|E2C2 E2F2|E2EC B,4|A2A2 B4|A2A2 B4|E2F2 BAF2|E8|`,
  },
  {
    id: 'kuroda-bushi',
    title: 'Kuroda Bushi',
    note: 'A drinking song of the samurai of Fukuoka, to the tune of Etenraku. Mori Tomonobu was sent to visit Fukushima Masanori, with orders not to drink. He came home with Fukushima\'s best spear.',
    bpm: 76,
    style: 'own',
    band: 'koto',
    where: 'menus',
    // the lowest and the highest note are where they are in the older tune, a line at a time
    abc: `M:4/4
L:1/8
K:C
E3F A2AF|E2FE D2E2|A2A_B AGEG|A6z2|G2G2 A2GA|_B4 d2_Bd|A2A_B AGEG|A6z2|
E2EF A2AF|E2FE D2A,2|E2FE D2EG|A3F E2D2|_B3d _B2A2|e2fe d2_Bd|A2A_B AGEG|A6z2|`,
  },
  {
    id: 'rice-planting',
    title: 'Everybody Wades',
    note: 'Written for this game, in the scale of the songs that were sung for planting rice, all in a row and up to the knees.',
    bpm: 104,
    style: 'own',
    band: 'koto',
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
  style: 'own',
  band: 'koto',
  where: 'campaign',
  abc: `M:4/4
L:1/8
K:C
|:c2A2 c2A2|G4 F4|G2A2 c2d2|A8|c2A2 c2A2|G4 F4|D2F2 G2F2|D8:|
|:d2d2 f2d2|c4 A4|c2A2 G2A2|G8|A2c2 d2c2|A4 G4|F2G2 F2D2|D8:|`,
};

export const CAMPAIGN_TUNES: TuneDef[] = [
  {
    id: 'etenraku',
    title: 'Etenraku',
    note: 'Music of the emperor\'s court, centuries old when these wars began, in the short form that poems were sung to. Nobody knows who wrote it, or whether it came from China.',
    bpm: 66,
    style: 'own',
    band: 'koto-quiet',
    where: 'campaign',
    abc: `M:4/4
L:1/4
K:C
G2AA|EEDE|AAAG|A3z|G2AA|BBdB|AAAG|A3z|
EEEE|E2DB,|EEDE|A2ED|BBdd|eedB|AAAG|A3z|`,
  },
  {
    id: 'east-sea-road',
    title: 'By Palanquin on the East Sea Road',
    note: 'Written for this game, in the scale of the koto. Four men carry, one is carried, and there is no hurry at all.',
    bpm: 84,
    style: 'own',
    band: 'koto',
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
  style: 'own',
  band: 'koto-quiet',
  where: 'idle',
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
  style: 'own',
  band: 'koto-quiet',
  where: 'defeat',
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
    style: 'own',
    band: 'koto-march',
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
    style: 'own',
    band: 'koto-march',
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
    style: 'own',
    band: 'koto-march',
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
    style: 'own',
    band: 'koto-march',
    side: 'warlord',
    abc: `M:2/4
L:1/8
K:C
|:D2_EG|A2A2|_BAG_E|G2G2|A2_Bd|_B2A2|G_ED_E|D4:|
|:d2_Bd|A2A2|_BAG_E|G2A2|_B2AG|A2G2|G_ED_E|D4:|`,
  },
];
