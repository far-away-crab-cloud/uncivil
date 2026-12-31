// The music of the Crusades. Songs of the time are left, one of them by King Richard himself (Ja nus hons pris, which he wrote in prison), but their
// rhythm was never written down, and no two modern versions agree on it. So everything here was written for this game, in the scales the songs of
// that time are in: Dorian (D to D on the white keys), and for Saladin's side the scale with a wide step between E flat and F sharp.

import type { TuneDef } from '@core/audio/tune';

export const SUNG: TuneDef[] = [];

export const TITLE_TUNE: TuneDef = {
  id: 'road-to-jaffa',
  title: 'The Road to Jaffa',
  note: 'Written for this game, in the Dorian scale, as many songs of the time are. King Richard wrote songs himself. None of his is about marching in felt.',
  bpm: 96,
  style: 'parlor',
  where: 'menus',
  abc: `M:3/4
L:1/8
K:Dm
|:D3E F2|G2 A4|=B2 A2 G2|A6|D3E F2|G2 E4|F2 E2 C2|D6:|
|:A3=B c2|d2 A4|c2 =B2 G2|A6|F3G A2|G2 E4|F2 E2 C2|D6:|`,
};

/** The menus open with the title tune, and these follow it. */
export const MENU_TUNES: TuneDef[] = [
  {
    id: 'figs-of-arsuf',
    title: 'The Figs of Arsuf',
    note: 'Written for this game: a round dance, for those who got to the orchards first.',
    bpm: 108,
    style: 'parlor',
    where: 'menus',
    abc: `M:6/8
L:1/8
K:Dm
|:D2D F2E|D2E F2G|A2A G2F|E3 C3|D2D F2E|D2E F2G|A2F E2C|D6:|
|:A2A c2=B|A2G A3|G2G =B2A|G2F E3|F2F A2G|F2E F2G|A2F E2C|D6:|`,
  },
];

export const CAMPAIGN_TUNE: TuneDef = {
  id: 'six-trumpets',
  title: 'Six Trumpets',
  note: 'Written for this game. Two in front, two in the middle and two at the rear were to give the signal to charge at Arsuf. Nobody waited for them.',
  bpm: 104,
  style: 'fife',
  where: 'campaign',
  abc: `M:4/4
L:1/8
K:G
|:G2G2 d4|d2c2 B2A2|G2A2 B2c2|A4 D4|G2G2 d4|e2d2 c2B2|A2B2 A2F2|G8:|
|:B2B2 g4|f2e2 d4|e2d2 c2B2|A4 D4|G2A2 B2c2|d2e2 d2B2|A2B2 A2F2|G8:|`,
};

export const CAMPAIGN_TUNES: TuneDef[] = [
  {
    id: 'yellow-banners',
    title: 'The Yellow Banners',
    note: "Written for this game, in a scale that is at home from Cairo to Mosul. Taqi al-Din's 700 men with yellow banners came back when the others were still running.",
    bpm: 100,
    style: 'strings',
    where: 'campaign',
    side: 'ayyubid',
    abc: `M:4/4
L:1/8
K:Dm
|:D2_E2 ^F2G2|A4 G2^F2|G2^F2 _E2D2|_E4 D4|D2_E2 ^F2G2|A2B2 A2G2|^F2G2 ^F2_E2|D8:|
|:A2A2 B2A2|G4 A4|G2G2 A2G2|^F4 G4|A2B2 c2B2|A2G2 ^F2G2|A2G2 ^F2_E2|D8:|`,
  },
];

/** This war has no valley that a tune is about. */
export const VALLEY_TUNE: TuneDef | null = null;

export const IDLE_TUNE: TuneDef = {
  id: 'by-the-rochetaillee',
  title: 'Two Nights by the Rochetaillée',
  note: 'Written for this game: the army rests, and the tarantulas come out.',
  bpm: 66,
  style: 'parlor',
  where: 'idle',
  fiddle: true,
  abc: `M:3/4
L:1/8
K:Am
|:A4 B2|c4 B2|A2 G2 E2|A6|c4 d2|e4 d2|c2 B2 G2|A6:|
|:e4 d2|c4 d2|e2 d2 B2|c6|A4 B2|c2 B2 A2|G4 E2|A6:|`,
};

export const DEFEAT_TUNE: TuneDef = {
  id: 'cloth-for-shade',
  title: 'A Cloth for Shade',
  note: 'Written for this game. After Arsuf Saladin sat in the shade of a piece of cloth, and would not be consoled.',
  bpm: 54,
  style: 'parlor',
  where: 'defeat',
  fiddle: true,
  abc: `M:3/4
L:1/8
K:Dm
D4 _E2|^F4 G2|A4 B2|A6|G4 ^F2|_E4 ^F2|G2 ^F2 _E2|D6|A4 B2|c4 B2|A4 G2|^F6|G4 A2|^F4 _E2|D6|D6|`,
};

export const COSTLY_TUNE: TuneDef = {
  id: 'search-for-avesnes',
  title: 'The Search for Avesnes',
  note: 'Written for this game, on the notes that a trumpet without valves has. The knights went back over the field the day after the battle to find James of Avesnes.',
  bpm: 58,
  style: 'bugle',
  where: 'costly',
  abc: `M:4/4
L:1/8
K:C
G,4 C4|E4 C4|G4 E4|C8|G,2C2 E2G2|c4 G4|E4 G,4|C8|`,
};

/** For battle. */
export const MARCHES: TuneDef[] = [
  {
    id: 'london-for-sale',
    title: 'London for Sale',
    note: 'Written for this game. King Richard is said to have joked that he would sell London to pay for his crusade, if somebody could afford it.',
    bpm: 116,
    style: 'fife',
    side: 'crusader',
    abc: `M:2/4
L:1/8
K:G
|:G2GA|B2AG|A2AB|A2D2|G2GA|B2cd|e2dB|A2G2:|
|:d2dB|c2cA|B2BG|A2D2|G2GA|B2cd|e2dB|A2G2:|`,
  },
  {
    id: 'endure-it',
    title: 'It Has to Be Endured',
    note: 'Written for this game, in the Dorian scale: what King Richard told the Master of the Hospital, twice.',
    bpm: 108,
    style: 'fife',
    side: 'crusader',
    abc: `M:2/4
L:1/8
K:Dm
|:DDDE|F2E2|DDDE|F2A2|GGGA|=B2A2|GFEC|D4:|
|:AAA=B|c2=B2|AAGF|E2C2|DDDE|F2G2|AFEC|D4:|`,
  },
  {
    id: 'camel-drum',
    title: 'The Drummer on the Camel',
    note: "Written for this game. Saladin's drums were beaten without a pause until his army had come back. The camel's opinion is not recorded.",
    bpm: 112,
    style: 'fife',
    side: 'ayyubid',
    abc: `M:2/4
L:1/8
K:Dm
|:DD_ED|^F2G2|AAGA|B2A2|GG^FG|A2G2|^FG^F_E|D4:|
|:AABA|G2A2|GGAG|^F2G2|AABc|B2A2|G^F_E^F|D4:|`,
  },
  {
    id: 'ride-and-return',
    title: 'Ride Up, Ride Back',
    note: 'Written for this game, for the Turkomans, who were gone before anybody had finished shouting at them.',
    bpm: 126,
    style: 'fife',
    side: 'ayyubid',
    abc: `M:2/4
L:1/8
K:Am
|:EAAB|cBA2|EAAB|cdc2|eddc|dccB|cBAG|A4:|
|:eeed|cde2|dddc|Bcd2|cccB|ABc2|BAGB|A4:|`,
  },
];
