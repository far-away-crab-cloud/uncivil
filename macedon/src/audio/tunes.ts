// The tunes of this war, as ABC notation.
//
// Nothing that was played in Alexander's time can still be played: no tune of it was written down in a way that survives.
// The title tune follows the song of Seikilos, the oldest complete tune there is, cut on a gravestone near Ephesus some four
// hundred years after the battle. Every other tune here was made up for this game, in the old Greek scales, and says so.
//
// To add a tune: write its ABC (single melody line), give it a tempo, done.

import type { TuneDef } from '@core/audio/tune';

/** The songs somebody of this war sings from their page, for the Music screen: nobody here sings. */
export const SUNG: TuneDef[] = [];

const NEW = 'Written for this game. No tune of the time survives.';

export const TITLE_TUNE: TuneDef = {
  id: 'seikilos',
  title: 'The Song of Seikilos',
  note: 'The oldest complete tune that survives, from a gravestone near Ephesus. It is some 400 years younger than the battle.',
  bpm: 66,
  style: 'parlor',
  where: 'menus',
  abc: `M:6/8
L:1/8
K:D
A2e e3|cde d3|c2d edc|BAB G3|
Ace d2c|dcA BG2|AcB d2e|cAA AFE|E6||`,
};

/** The menus open with the title tune, and these follow it. */
export const MENU_TUNES: TuneDef[] = [
  {
    id: 'tigris',
    title: 'Crossing the Tigris',
    note: NEW,
    bpm: 72,
    style: 'parlor',
    where: 'menus',
    abc: `M:4/4
L:1/8
K:Em
E2G2 A2B2|A2G2 F2E2|D2F2 G2A2|G2F2 E4|
B2d2 e2d2|B2A2 G2B2|A2G2 F2D2|E6 z2||`,
  },
];

export const CAMPAIGN_TUNE: TuneDef = {
  id: 'road-to-babylon',
  title: 'The Road to Babylon',
  note: NEW,
  bpm: 80,
  style: 'strings',
  where: 'campaign',
  abc: `M:4/4
L:1/8
K:Dm
D2F2 A3G|F2E2 D4|F2A2 c3B|A2G2 A4|
d2c2 A3G|F2G2 A2F2|E2D2 C2E2|D6 z2||`,
};

export const CAMPAIGN_TUNES: TuneDef[] = [
  {
    id: 'middle-sea',
    title: 'The Middle Sea',
    note: NEW,
    bpm: 76,
    style: 'strings',
    where: 'campaign',
    places: ['rome', 'carthage'],
    abc: `M:3/4
L:1/8
K:Em
E2G2B2|A2G2F2|G2B2e2|d4B2|
c2B2A2|B2G2E2|F2A2^D2|E4z2||`,
  },
];

/** The engine asks for a tune that some campaigns open with. This war has one campaign. */
export const VALLEY_TUNE: TuneDef = {
  id: 'plain',
  title: 'The Levelled Plain',
  note: NEW,
  bpm: 84,
  style: 'strings',
  where: 'campaign',
  places: ['alexander', 'darius'],
  abc: `M:3/4
L:1/8
K:Am
A2c2e2|d2c2B2|c2A2E2|A4z2|
e2g2a2|g2e2d2|c2B2G2|A4z2||`,
};

export const IDLE_TUNE: TuneDef = {
  id: 'eclipse',
  title: 'The Night the Moon Went Dark',
  note: NEW,
  bpm: 60,
  style: 'parlor',
  where: 'idle',
  heard: 'The main menu, when all is quiet',
  abc: `M:6/8
L:1/8
K:Am
E3 A2B|c3 B2A|G3 E2D|E6|
A3 c2d|e3 d2c|B2A G2B|A6||`,
};

/** After a battle lost. */
export const DEFEAT_TUNE: TuneDef = {
  id: 'dust',
  title: 'Dust on the Plain',
  note: NEW,
  bpm: 58,
  style: 'parlor',
  where: 'defeat',
  abc: `M:4/4
L:1/8
K:Dm
A4 F2D2|E4 D4|F2G2 A2F2|E6 z2|
d4 c2A2|G4 F4|E2F2 E2C2|D6 z2||`,
};

/** After a battle that cost both armies dear, whoever won it. */
export const COSTLY_TUNE: TuneDef = {
  id: 'salpinx',
  title: 'The Trumpet at Evening',
  note: NEW,
  bpm: 54,
  style: 'bugle',
  where: 'costly',
  abc: `M:4/4
L:1/8
K:C
G2|c6 G2|e6 c2|g4 e4|c6 G2|c4 e4|G6 G2|c8||`,
};

export const MARCHES: TuneDef[] = [
  {
    id: 'sarissa',
    title: 'Sixteen Deep',
    note: NEW,
    bpm: 104,
    style: 'fife',
    side: 'macedon',
    places: ['granicus-334bc', 'issus-333bc', 'gaugamela-331bc', 'gates-330bc', 'hydaspes-326bc', 'chaeronea-338bc', 'tyre-332bc'],
    abc: `M:2/4
L:1/8
K:Em
E2 GA|B2 AG|FE DF|E4|
B2 de|d2 BA|GF ED|E4||`,
  },
  {
    id: 'kings-own',
    title: 'The Great King Takes the Field',
    note: NEW,
    bpm: 96,
    style: 'fife',
    side: 'persia',
    abc: `M:2/4
L:1/8
K:Dm
D2 FA|^G2 AF|ED ^CE|D4|
A2 dc|A2 ^GF|ED ^CE|D4||`,
  },
  {
    id: 'hastati',
    title: 'Hastati, Principes, Triarii',
    note: NEW,
    bpm: 108,
    style: 'fife',
    side: 'macedon',
    places: ['zama-202bc'],
    abc: `M:2/4
L:1/8
K:Gm
G2 G>A|B2 AG|d2 c>B|A4|
B2 B>c|d2 cB|A2 G^F|G4||`,
  },
  {
    id: 'companions',
    title: 'The Companions Ride',
    note: NEW,
    bpm: 116,
    style: 'fife',
    abc: `M:6/8
L:1/8
K:Am
A2c e2c|d2B G2B|A2c e2a|g2e d3|
a2g e2c|d2e c2A|B2G E2G|A6||`,
  },
];
