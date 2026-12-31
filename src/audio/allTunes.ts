// Every tune of the game, in the order of the Sound screen.

import { TUNE_SETS } from '@setting/audio/tuneSets';
import type { Performance } from './arrange';
import type { TuneDef, TuneSet } from './tune';

const played = (t: TuneSet): TuneDef[] => [t.TITLE_TUNE, ...t.MENU_TUNES, t.IDLE_TUNE, t.CAMPAIGN_TUNE, ...t.CAMPAIGN_TUNES, ...(t.VALLEY_TUNE ? [t.VALLEY_TUNE] : []), ...t.MARCHES, t.DEFEAT_TUNE, t.COSTLY_TUNE];

/** The tunes that are played on instruments: all but the crab's and those that somebody sings. */
export const PLAYED_TUNES: TuneDef[] = TUNE_SETS.flatMap((s) => played(s.tunes));

/** The tunes of an era, or every tune in the game. */
export const tunesIn = (era: string | null): TuneDef[] => TUNE_SETS.filter((s) => !era || s.eras.includes(era)).flatMap(({ tunes }) => [...played(tunes), ...tunes.SUNG, tunes.CRAB_TUNE]);
export const ALL_TUNES: TuneDef[] = tunesIn(null);
/** The eras that a tune is from: more than one where they share their music. */
export const erasOfTune = (id: string | undefined): readonly string[] => [...new Set(TUNE_SETS.flatMap((s) => s.eras).filter((era) => tunesIn(era).some((t) => t.id === id)))];

/** The giant crab's boss music, which goes round and round. Null for any other tune. */
export const crabPiece = (def: TuneDef): Performance | null => TUNE_SETS.find((s) => s.tunes.CRAB_TUNE === def)?.tunes.crabPerformance() ?? null;
export const isCrabTune = (def: TuneDef): boolean => TUNE_SETS.some((s) => s.tunes.CRAB_TUNE === def);
/** The set that opens the main menu: any era's, another each time the game is opened. */
export const OPENING_SET: TuneSet = TUNE_SETS[Math.floor(Math.random() * TUNE_SETS.length)].tunes;
