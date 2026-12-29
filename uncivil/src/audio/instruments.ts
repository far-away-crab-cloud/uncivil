// The Civil War's bands play on the engine's own instruments (src/audio/players.ts), all of them.
import type { Stroke, Voice } from '@core/audio/players';

export const VOICES: Record<string, Voice> = {};
export const STROKES: Record<string, Stroke> = {};
/** Which of the engine's instruments are fetched. Null is all of them. */
export const BORROWED: string[] | null = null;
