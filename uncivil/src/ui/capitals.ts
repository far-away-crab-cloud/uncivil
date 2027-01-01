// The capitals on the map of the war (src/ui/warMap.ts), each with the mark of its side.

import type { Side } from '../sides';

/** The two capitals: a star on a blue square for the Union's, and on a red disc for the Confederacy's, so that color isn't all that tells them apart. */
export const CAPITALS: { name: string; at: [number, number]; side: Side; about: string; peoples?: string[] }[] = [
  { name: 'Washington', at: [38.9, -77.04], side: 'union', about: 'Washington, D.C.\nCapital of the United States' },
  { name: 'Richmond', at: [37.54, -77.44], side: 'confederate', about: 'Richmond, Virginia\nCapital of the Confederacy from May 1861' },
];
