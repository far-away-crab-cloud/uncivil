// What a tune is, for whoever plays it. The tunes themselves belong to a war: uncivil/src/audio/tunes.ts has this one's.

import type { Side } from '../engine/types';
import type { Performance } from './arrange';

/** Who plays it: fife and drums (fieldMusic.ts), the parlor band, one bugle (both in parlor.ts), a string band (stringBand.ts), Chamberlain and his men (brevet.ts), or a band that a war brings itself (its audio/ownBand.ts). */
export type Style = 'fife' | 'parlor' | 'bugle' | 'strings' | 'patter' | 'own';

/** When a tune is heard. */
export type Where = 'menus' | 'idle' | 'campaign' | 'battle' | 'defeat' | 'costly';

export interface TuneDef {
  id: string;
  title: string;
  note: string;
  /** Quarter-note beats per minute. */
  bpm: number;
  style: Style;
  /** For the war's own band: which way it plays this one. */
  band?: string;
  /** Left out, it is a battle march. */
  where?: Where;
  /** Whose song it is: it comes first when the player leads that side. Left out, both sides played it. */
  side?: Side;
  /** Campaigns and battles that open with it, by id. */
  places?: string[];
  /** Where the Music screen says it is heard, if `where` doesn't tell it all. */
  heard?: string;
  /** In the parlor, the fiddle has the tune from the beginning, and the flute only joins it. */
  fiddle?: boolean;
  abc: string;
  /** Optional second fife part, same length as the melody. */
  harmony?: string;
}

/** All the tunes of a war (its audio/tunes.ts and audio/crabTune.ts). */
export interface TuneSet {
  TITLE_TUNE: TuneDef;
  CAMPAIGN_TUNE: TuneDef;
  IDLE_TUNE: TuneDef;
  DEFEAT_TUNE: TuneDef;
  COSTLY_TUNE: TuneDef;
  MENU_TUNES: TuneDef[];
  CAMPAIGN_TUNES: TuneDef[];
  MARCHES: TuneDef[];
  SUNG: TuneDef[];
  VALLEY_TUNE: TuneDef | null;
  CRAB_TUNE: TuneDef;
  crabPerformance: () => Performance;
}
