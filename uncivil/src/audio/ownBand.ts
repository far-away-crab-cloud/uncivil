// The Civil War's bands are the engine's: fieldMusic.ts, parlor.ts and stringBand.ts.
import type { ParlorCue } from '@core/audio/parlor';
import type { TuneDef } from '@core/audio/tune';

export const ownBand = (def: TuneDef): { cues: ParlorCue[]; length: number } => {
  throw new Error(`no band for ${def.id}`);
};
