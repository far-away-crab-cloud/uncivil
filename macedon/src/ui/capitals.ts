// The cities on the map of the war (src/ui/warMap.ts), each with the mark of its side.

import type { Side } from '../sides';

/** Pella is far off the map to the west. Babylon is where Darius gathered his army, and where Alexander went after the battle. */
export const CAPITALS: { name: string; at: [number, number]; side: Side; about: string; peoples?: string[] }[] = [
  { name: 'Pella', at: [40.76, 22.52], side: 'macedon', about: 'Pella\nCapital of the Macedonian kings', peoples: ['macedon'] },
  { name: 'Babylon', at: [32.54, 44.42], side: 'persia', about: 'Babylon\nWhere the Great King gathered his army', peoples: ['persia'] },
  { name: 'Rome', at: [41.89, 12.49], side: 'macedon', about: 'Rome\nWhere the Senate sends the armies from', peoples: ['rome', 'caesar', 'pompey'] },
  { name: 'Carthage', at: [36.85, 10.32], side: 'persia', about: 'Carthage\nThe city that Hannibal left when he was nine', peoples: ['carthage'] },
];
