// What the moving pictures before a campaign are made of (interlude.ts). Each war writes its own, in scenario/openings.ts.

/** Who goes by: a walking figure or a unit's pose by its name (`<side>-march`), or `people/kind`, a unit as it walks on the map. `null` leaves a gap. */
export type Extra = string | null;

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
  /** Where it is set: assets/scenes/story-<place>.png. */
  place: string;
  text: string;
  columns: Column[];
  /** Added over the picture. `guns` flash in the distance, `chimneys` smoke. */
  with?: ('snow' | 'rain' | 'guns' | 'fire' | 'chimneys' | 'night')[];
}

/** Units of one kind after each other. */
export const line = (way: 1 | -1, n: number, who: string, more: Partial<Column> = {}): Column => ({ who: [...Array.from({ length: n }, (): Extra => who), null], way, ...more });
/** The same on horses. */
export const ride = (way: 1 | -1, n: number, who: string): Column => line(way, n, who, { speed: 40, gap: 34 });
/** Several kinds in one column, so that nobody walks through anybody: each kind and how many, `null` for room between them. */
export const mixed = (way: 1 | -1, ...parts: ([who: string, n: number] | null)[]): Column => ({ who: [...parts.flatMap((p): Extra[] => (p ? Array.from({ length: p[1] }, () => p[0]) : [null])), null], way, gap: 24 });
