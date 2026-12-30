// The commanders who lend the units they lead an advantage (src/engine/bonus.ts), and what each is known for.

import type { Bonus } from '@core/engine/bonus';

/** By character id, the same in every battle. Fifteen a side. */
export const FAMOUS: Record<string, Bonus> = {
  // Union
  hancock: { kind: 'defend', name: 'Hancock the Superb' },
  buford: { kind: 'defend', name: 'Held the high ground' },
  chamberlain: { kind: 'defend', name: 'Little Round Top', firm: true },
  thomas: { kind: 'defend', name: 'Rock of Chickamauga', firm: true },
  gibbon: { kind: 'defend', name: 'Iron Brigade' },
  sheridan: { kind: 'attack', name: 'Little Phil' },
  custer: { kind: 'attack', name: 'Boy General' },
  wilder: { kind: 'attack', name: 'Lightning Brigade' },
  upton: { kind: 'attack', name: "Upton's column" },
  meagher: { kind: 'attack', name: 'Irish Brigade' },
  opdycke: { kind: 'attack', name: 'Tigers' },
  sherman: { kind: 'march', name: 'Uncle Billy' },
  reynolds: { kind: 'march', name: 'Rode to the guns' },
  wilson: { kind: 'march', name: 'Wilson\'s raiders' },
  hunt: { kind: 'guns', name: 'Master of the guns' },
  // Confederate
  jackson: { kind: 'march', name: 'Foot cavalry', firm: true }, // "standing like a stone wall", from First Bull Run on
  stuart: { kind: 'march', name: 'Jeb Stuart\'s ride' },
  wheeler: { kind: 'march', name: 'Fightin\' Joe' },
  longstreet: { kind: 'defend', name: 'Old War Horse' },
  cleburne: { kind: 'defend', name: 'Stonewall of the West', firm: true },
  forrest: { kind: 'march', name: 'Get there first' },
  hood: { kind: 'attack', name: 'Texas Brigade' },
  aphill: { kind: 'march', name: 'Light Division' },
  gordon: { kind: 'attack', name: 'Gordon\'s dawn attack' },
  pickett: { kind: 'attack', name: 'Pickett\'s Charge' },
  armistead: { kind: 'attack', name: 'Hat on his sword' },
  relee: { kind: 'attack', name: 'Marse Robert' },
  mahone: { kind: 'attack', name: 'Hero of the Crater' },
  'porter-alexander': { kind: 'guns', name: 'Chief of artillery' },
  pegram: { kind: 'guns', name: 'Boy gunner' },
};
