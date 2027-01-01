// The cities on the map of the war (src/ui/warMap.ts), each with the mark of its side.
import type { Side } from '../sides';

export const CAPITALS: { name: string; at: [number, number]; side: Side; about: string; peoples?: string[] }[] = [
  { name: 'Paris', at: [48.86, 2.35], side: 'france', about: 'Paris\nWhere the Emperor Napoleon marches from' },
  { name: 'Vienna', at: [48.21, 16.37], side: 'allies', about: 'Vienna\nCapital of the Emperor Francis. The French took it in November 1805' },
];
