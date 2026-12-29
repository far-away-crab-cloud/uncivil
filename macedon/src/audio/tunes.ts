// The tunes of this game, as ABC notation, for its own band (ownBand.ts). All of its wars share them.
//
// Hardly anything that was played in these centuries can still be played. The title tune is the song of Seikilos, the oldest
// complete tune there is, cut on a gravestone near Ephesus. Every other tune here was written for this game, and says so.
//
// To add a tune: write its ABC (a single melody line, in parts of eight bars, for the band grows with each), give it a tempo and
// a way to be played (`band`: quiet, road or march), done.

import type { TuneDef } from '@core/audio/tune';

/** The songs somebody of this war sings from their page, for the Music screen: nobody here sings. */
export const SUNG: TuneDef[] = [];

export const TITLE_TUNE: TuneDef = {
  id: 'seikilos',
  title: 'The Song of Seikilos',
  note: 'The oldest complete tune that survives, from a gravestone near Ephesus. The chords under it are new.',
  bpm: 72,
  style: 'own',
  band: 'quiet',
  where: 'menus',
  abc: `M:6/8
L:1/8
K:D
|:A2e e3|cde d3|c2d edc|BAB G3|
Ace d2c|dcA BG2|AcB d2e|cAA AFE|E6:|`,
};

/** The menus open with the title tune, and these follow it. */
export const MENU_TUNES: TuneDef[] = [
  {
    id: 'lamplight',
    title: 'Lamplight',
    note: 'Original composition. Little is known about the music of the time: most people played by ear, and few wrote anything down.',
    bpm: 84,
    style: 'own',
    band: 'quiet',
    where: 'menus',
    abc: `M:3/4
L:1/8
K:Em
E2G2B2|A3GF2|G2B2e2|d4B2|c2B2A2|B3AG2|F2A2F2|E6|
e3dB2|d3cA2|c3BG2|B6|A2c2e2|d2B2G2|A2G2F2|B6|
E2G2B2|A3GF2|G2B2e2|d4B2|c2B2A2|B3AG2|F2A2F2|E6|`,
  },
];

export const CAMPAIGN_TUNE: TuneDef = {
  id: 'long-road',
  title: 'The Long Road',
  note: 'Original composition. Soldiers have always sung on the march, but nobody wrote down what these ones sang.',
  bpm: 92,
  style: 'own',
  band: 'road',
  where: 'campaign',
  abc: `M:4/4
L:1/8
K:Dm
D3EF2A2|G3FE2C2|F3GA2c2|A6z2|d3cA2F2|G3AB2G2|A2F2E2C2|D6z2|
F2A2c3A|B2d2c4|A2c2f3e|d2c2A4|B3AG2B2|A3GF2A2|G2F2E2G2|A6z2|
D3EF2A2|G3FE2C2|F3GA2c2|A6z2|d3cA2F2|G3AB2G2|A2F2E2C2|D6z2|`,
};

export const CAMPAIGN_TUNES: TuneDef[] = [
  {
    id: 'middle-sea',
    title: 'The Middle Sea',
    note: 'Original composition. The Romans left us shelves of books, and next to none of their music.',
    bpm: 88,
    style: 'own',
    band: 'road',
    where: 'campaign',
    abc: `M:6/8
L:1/8
K:Em
E2GB2A|G2AF3|E2GB2d|e6|d2Bc2A|B2GA2F|G2FE2D|E6|
e2fg2e|f2dB3|c2de2c|d6|c2Ad2c|B2Ge2B|A2GF2A|B6|
E2GB2A|G2AF3|E2GB2d|e6|d2Bc2A|B2GA2F|G2FE2D|E6|`,
  },
];

/** The engine asks for a tune that some campaigns open with. Here all of them open with the same one. */
export const VALLEY_TUNE: TuneDef | null = null;

export const IDLE_TUNE: TuneDef = {
  id: 'eclipse',
  title: 'The Night the Moon Went Dark',
  note: 'Original composition. The moon went dark eleven days before Gaugamela. What was played that night is not recorded.',
  bpm: 66,
  style: 'own',
  band: 'quiet',
  where: 'idle',
  heard: 'The main menu, when all is quiet',
  abc: `M:6/8
L:1/8
K:Am
E3A2B|c3B2A|G3E2D|E6|A3c2d|e3d2c|B2AG2B|A6|
e3d2c|d3B2G|c3B2A|E6|F3A2c|e3d2B|c2BA2G|A6|
E3A2B|c3B2A|G3E2D|E6|A3c2d|e3d2c|B2AG2B|A6|`,
};

/** After a battle lost. */
export const DEFEAT_TUNE: TuneDef = {
  id: 'dust',
  title: 'Dust on the Plain',
  note: 'Original composition. The words of some Greek laments are known. The tunes they were sung to are lost.',
  bpm: 66,
  style: 'own',
  band: 'quiet',
  where: 'defeat',
  abc: `M:4/4
L:1/8
K:Dm
A4F2D2|E4D4|F2G2A2F2|E6z2|d4c2A2|G4F4|E2F2E2C2|D6z2|
A4c3A|B4G4|A2F2G2E2|F6z2|d4c2A2|B2A2G4|F2E2D2C2|D6z2|`,
};

/** After a battle that cost both armies dear, whoever won it. */
export const COSTLY_TUNE: TuneDef = {
  id: 'salpinx',
  title: 'The Trumpet at Evening',
  note: 'Original composition. Greek writers describe their war trumpet, the salpinx. None of its calls survives.',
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
    id: 'sixteen-deep',
    title: 'Sixteen Deep',
    note: 'Original composition. Greek foot soldiers are known to have marched to pipes. Nobody noted down the tunes.',
    bpm: 104,
    style: 'own',
    band: 'march',
    abc: `M:4/4
L:1/8
K:Em
E2E>FG2B2|A2G>FE4|G2G>AB2d2|B6z2|e2d>Bc2A2|B2A>GF2D2|E2G>FE2D2|E6z2|
B2B>cd2B2|c2B>AG4|A2A>Bc2A2|B6z2|e2e>dB2G2|A2c>BA2F2|G2F>E^D2F2|E6z2|
E2E>FG2B2|A2G>FE4|G2G>AB2d2|B6z2|e2d>Bc2A2|B2A>GF2D2|E2G>FE2D2|E6z2|`,
  },
  {
    id: 'bronze-and-iron',
    title: 'Bronze and Iron',
    note: 'Original composition. Some sixty pieces of ancient Greek music are known, and most of them are scraps.',
    bpm: 108,
    style: 'own',
    band: 'march',
    abc: `M:4/4
L:1/8
K:Dm
D2A2A>GF2|G2F>ED4|F2c2c>BA2|B2A>GA4|d2d>cA2F2|B2B>AG2D2|F2E>DC2E2|D6z2|
f3ed2c2|d2c>AF4|e3dc2A2|c2B>GA4|B2d>cB2G2|A2c>BA2F2|G2F>EF2E2|D6z2|
D2A2A>GF2|G2F>ED4|F2c2c>BA2|B2A>GA4|d2d>cA2F2|B2B>AG2D2|F2E>DC2E2|D6z2|`,
  },
  {
    id: 'riders',
    title: 'Riders on the Wing',
    note: "Original composition. More is known about Alexander's horse than about Alexander's music.",
    bpm: 138,
    style: 'own',
    band: 'march',
    abc: `M:6/8
L:1/8
K:Am
|:A2ce2c|d2BG3|A2ce2a|g2ed3|a2ge2c|d2ec2A|B2cB2G|A6|
c2de2f|g2ec3|f2ed2c|e2dB3|c2de2g|a2ge2c|d2cB2G|A6:|
A2ce2c|d2BG3|A2ce2a|g2ed3|a2ge2c|d2ec2A|B2cB2G|A6|`,
  },
  {
    id: 'mind-the-elephants',
    title: 'Mind the Elephants',
    note: 'Original composition. Little is known about the music of the time, and less about what the elephants thought of it.',
    bpm: 80,
    style: 'own',
    band: 'march',
    abc: `M:4/4
L:1/8
K:Gm
G2G2B>AG2|D4D4|G2B2d>cB2|A6z2|B2B2d>cB2|c2G2E4|F2A2c>BA2|G6z2|
d4d>cB2|c4c>BA2|B4B>AG2|A2^F2D4|G2B2d2g2|f2d2B4|c2A2^F2A2|G6z2|
G2G2B>AG2|D4D4|G2B2d>cB2|A6z2|B2B2d>cB2|c2G2E4|F2A2c>BA2|G6z2|`,
  },
  {
    id: 'dawn-watch',
    title: 'The Dawn Watch',
    note: 'Original composition. Roman camps called out the watches of the night with horns. The calls themselves are lost.',
    bpm: 108,
    style: 'own',
    band: 'march',
    abc: `M:3/4
L:1/8
K:G
D2G2B2|A3GE2|D2G2B2|d6|e2d2B2|c2B2A2|G2A2F2|G6|
B2d2g2|f3ed2|e2c2e2|d6|c2e2c2|B2d2B2|A2G2F2|G6|
D2G2B2|A3GE2|D2G2B2|d6|e2d2B2|c2B2A2|G2A2F2|G6|`,
  },
];
