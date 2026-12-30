// Tunes that were sung and played in Napoleon's time, each written out here from the melody alone, and all in the public domain. Only
// those are here whose notes are beyond doubt; the two at the end were written for this game. The Marseillaise is left out on purpose: the
// Empire did not care for it, and used others.

import type { TuneDef } from '@core/audio/tune';

export const SUNG: TuneDef[] = [];

export const TITLE_TUNE: TuneDef = {
  id: 'turkish-march',
  title: 'Turkish March',
  note: 'By Mozart, about 1783, from a piano sonata. It copies the bands of the Turkish guards, whose drums and cymbals every army in Europe had borrowed by then.',
  bpm: 112,
  style: 'parlor',
  where: 'menus',
  abc: `M:2/4
L:1/16
K:Am
z4 BA^GA|:c4 dcBc|e4 fe^de|bagabaga|c'4 a2c'2|
b2a2g2a2|b2a2g2a2|b2a2g2^f2|e4 z4:|`,
};

/** The menus open with the title tune, and these follow it. */
export const MENU_TUNES: TuneDef[] = [
  {
    id: 'surprise',
    title: 'The Surprise',
    note: "By Haydn, 1791, from his 94th symphony. The loud note is not in this version. He died in Vienna in 1809, with a guard of honor of Napoleon's at his door.",
    bpm: 72,
    style: 'parlor',
    where: 'menus',
    abc: `M:2/4
L:1/8
K:C
|:CCEE|GGE2|FFDD|B,B,G,2|CCEE|GGE2|cc^FF|G2 z2:|`,
  },
  {
    id: 'maman',
    title: 'Ah! vous dirai-je, maman',
    note: 'A French tune of the 1760s, on which Mozart wrote twelve variations. The English put a star in it in 1806.',
    bpm: 84,
    style: 'parlor',
    where: 'menus',
    abc: `M:2/4
L:1/8
K:C
CCGG|AAG2|FFEE|DDC2|GGFF|EED2|GGFF|EED2|CCGG|AAG2|FFEE|DDC2|`,
  },
];

export const CAMPAIGN_TUNE: TuneDef = {
  id: 'malbrough',
  title: 'Malbrough s\'en va-t-en guerre',
  note: 'French, from the 1700s, about an English duke who goes to war and does not come back. It is told that Napoleon, who could not sing, sang it when he set out on a campaign. The English sing it to jolly good fellows.',
  bpm: 116,
  style: 'fife',
  where: 'campaign',
  abc: `M:6/8
L:1/8
K:G
D|B2B BAB|c3 B2B|A2A AGA|B3 G2A|B2B BAB|c3 e2e|d2d c2A|G3 z2B|
d2d e2e|d3- d2d|d2d e2e|d3 z2D|B2B BAB|c3 B2B|A2A AGA|B3 G2A|B2B BAB|c3 e2e|d2d c2A|G3 z2||`,
};

export const CAMPAIGN_TUNES: TuneDef[] = [
  {
    id: 'gott-erhalte',
    title: 'God Save Emperor Francis',
    note: 'By Haydn, 1797, for the birthday of the Emperor Francis, against the French. The Germans have since taken it over.',
    bpm: 76,
    style: 'strings',
    where: 'campaign',
    side: 'allies',
    abc: `M:4/4
L:1/8
K:G
|:G3A B2A2|c2B2 AFG2|e2d2 c2B2|A2BG d4:|
A2B2 AFD2|c2B2 AFD2|d2c2 B3B|^c3^c d4|
|:g3f fed2|e3d dcB2|A3B/c/ decA|G2BA G4:|`,
  },
];

/** This war has no valley that a tune is about. */
export const VALLEY_TUNE: TuneDef | null = null;

export const IDLE_TUNE: TuneDef = {
  id: 'clair-de-la-lune',
  title: 'Au clair de la lune',
  note: 'French, from the 1700s. Somebody knocks at a door at night to borrow a pen.',
  bpm: 72,
  style: 'parlor',
  where: 'idle',
  fiddle: true,
  abc: `M:4/4
L:1/8
K:G
|:G2G2 G2A2|B4 A4|G2B2 A2A2|G8:|
A2A2 A2A2|E4 E4|A2G2 F2E2|D8|G2G2 G2A2|B4 A4|G2B2 A2A2|G8|`,
};

export const DEFEAT_TUNE: TuneDef = {
  id: 'road-home',
  title: 'The Road Back',
  note: 'Written for this game.',
  bpm: 58,
  style: 'parlor',
  where: 'defeat',
  fiddle: true,
  abc: `M:3/4
L:1/8
K:Dm
A,2|D4 E2|F4 E2|D4 ^C2|D4 A,2|F4 G2|A4 G2|F4 E2|E4 A2|
A4 G2|F4 D2|B,4 D2|A,4 A,2|D4 E2|F2E2 ^C2|D6|D4||`,
};

export const COSTLY_TUNE: TuneDef = {
  id: 'roll-call',
  title: 'The Evening Roll',
  note: 'Written for this game, on the notes that a trumpet without valves has.',
  bpm: 60,
  style: 'bugle',
  where: 'costly',
  abc: `M:4/4
L:1/8
K:C
G,2C2 E4|C2E2 G4|G2E2 C2E2|G,8|G,2C2 E4|G2E2 c4|G2E2 G,2G,2|C8||`,
};

/** For battle. */
export const MARCHES: TuneDef[] = [
  {
    id: 'bon-tabac',
    title: "J'ai du bon tabac",
    note: "French, from the 1700s: I have good tobacco in my snuffbox, and you shall have none. The Guard's grenadiers had both, and mustaches.",
    bpm: 116,
    style: 'fife',
    side: 'france',
    abc: `M:2/4
L:1/8
K:G
|:GABG|A2AB|c2c2|B2B2|GABG|A2AB|c2A2|G4:|`,
  },
  {
    id: 'frere-jacques',
    title: 'Frère Jacques',
    note: 'French, written down about 1780: a monk has overslept, and the bells have not been rung.',
    bpm: 112,
    style: 'fife',
    side: 'france',
    abc: `M:2/4
L:1/8
K:G
|:GABG|GABG|Bcd2|Bcd2|d/e/d/c/ BG|d/e/d/c/ BG|GDG2|GDG2:|`,
  },
  {
    id: 'birch-tree',
    title: 'In the Field Stood a Birch Tree',
    note: 'Russian. It was first printed in St. Petersburg in 1790, and Tchaikovsky put it in a symphony.',
    bpm: 104,
    style: 'fife',
    side: 'allies',
    abc: `M:2/4
L:1/8
K:Am
|:eeee|d2cc|B2A2|eege|d2cc|B2A2:|`,
  },
];
