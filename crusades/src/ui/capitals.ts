// The cities on the map of the war (src/ui/warMap.ts), each with the mark of the side that had it at the end.
import type { Side } from '../sides';

export const CAPITALS: { name: string; at: [number, number]; side: Side; about: string; peoples?: string[] }[] = [
  { name: 'Acre', at: [32.93, 35.08], side: 'crusader', about: 'Acre\nThe port of the kingdom. Saladin took it in 1187, and the Crusaders took it back in July 1191, after a siege of two years' },
  { name: 'Jerusalem', at: [31.78, 35.23], side: 'ayyubid', about: 'Jerusalem\nThe capital of the kingdom, until Saladin took it in October 1187' },
];
