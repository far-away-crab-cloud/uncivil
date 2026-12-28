// The moving pictures that open a campaign (src/ui/interlude.ts). This war has none yet.
import type { Side, UnitType } from '@core/engine/types';

export type Place = 'camp' | 'road' | 'river' | 'bluff' | 'mountains' | 'burning' | 'winter' | 'trenches' | 'harbor' | 'valley' | 'prairie' | 'richmond';
export type Extra = `${Side}-march` | `${Side}-rider` | `${Side}-colors` | `${Side}-${UnitType}` | null;

export interface Column {
  who: Extra[];
  /** 1 goes right, -1 left, 0 stands still. */
  way: 1 | -1 | 0;
  /** Picture pixels a second. */
  speed?: number;
  /** Pixels between one and the next. */
  gap?: number;
  /** The line they walk on, in the picture. */
  y?: number;
  /** Where the first stands, for those who stand still. */
  x?: number;
}

export interface Shot {
  place: Place;
  text: string;
  columns: Column[];
  with?: ('snow' | 'rain' | 'guns' | 'fire' | 'chimneys' | 'night')[];
}

export const OPENINGS: Record<string, Shot[]> = {};
export const HANDOVERS: Record<string, Shot> = {};
