// The cities on the map of the war (src/ui/warMap.ts), each with the mark of its side.
import type { Side } from '../sides';

export const CAPITALS: { name: string; at: [number, number]; side: Side; about: string }[] = [
  { name: 'Acre', at: [32.93, 35.08], side: 'crusader', about: 'Acre\nThe Crusaders took it in July 1191, after a siege of two years' },
  { name: 'Jerusalem', at: [31.78, 35.23], side: 'ayyubid', about: 'Jerusalem\nSaladin took it in October 1187' },
];
