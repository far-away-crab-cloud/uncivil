// What each kind of unit did to every other before each had a damage, an armor and a toughness of its own (HITS in units.ts), up to 1.25.
// Only a replay from before then still uses it.

import type { UnitType } from './units';

/**
 * Base damage (% of a full-strength defender) a full-strength attacker deals
 * on open ground. Rows are attackers, columns are defenders.
 */
export const BASE_DAMAGE: Record<UnitType, Record<UnitType, number>> = {
  infantry: { infantry: 40, cavalry: 45, dismounted: 40, artillery: 55, horse: 55, sharpshooter: 45, civilian: 60, wagon: 60, ordnance: 60, engineer: 50, signal: 60, ambulance: 60, ironclad: 12, gunboat: 30, mortar: 55 },
  cavalry: { infantry: 30, cavalry: 40, dismounted: 30, artillery: 60, horse: 60, sharpshooter: 60, civilian: 70, wagon: 70, ordnance: 70, engineer: 55, signal: 65, ambulance: 70, ironclad: 6, gunboat: 20, mortar: 60 },
  // carbines, and a quarter of the men with the horses
  dismounted: { infantry: 30, cavalry: 36, dismounted: 30, artillery: 42, horse: 42, sharpshooter: 36, civilian: 60, wagon: 60, ordnance: 60, engineer: 42, signal: 60, ambulance: 60, ironclad: 8, gunboat: 20, mortar: 42 },
  artillery: { infantry: 45, cavalry: 45, dismounted: 45, artillery: 40, horse: 40, sharpshooter: 35, civilian: 60, wagon: 60, ordnance: 60, engineer: 50, signal: 60, ambulance: 60, ironclad: 30, gunboat: 55, mortar: 40 },
  // lighter guns than the field batteries
  horse: { infantry: 38, cavalry: 40, dismounted: 38, artillery: 35, horse: 35, sharpshooter: 35, civilian: 55, wagon: 55, ordnance: 55, engineer: 45, signal: 55, ambulance: 55, ironclad: 22, gunboat: 45, mortar: 35 },
  // few rifles, but aimed: deadly to gun crews, a nuisance to a line of battle
  sharpshooter: { infantry: 25, cavalry: 25, dismounted: 25, artillery: 55, horse: 55, sharpshooter: 30, civilian: 45, wagon: 45, ordnance: 45, engineer: 50, signal: 60, ambulance: 45, ironclad: 10, gunboat: 30, mortar: 55 },
  // civilians cannot fight
  civilian: { infantry: 0, cavalry: 0, dismounted: 0, artillery: 0, horse: 0, sharpshooter: 0, civilian: 0, wagon: 0, ordnance: 0, engineer: 0, signal: 0, ambulance: 0, ironclad: 0, gunboat: 0, mortar: 0 },
  wagon: { infantry: 0, cavalry: 0, dismounted: 0, artillery: 0, horse: 0, sharpshooter: 0, civilian: 0, wagon: 0, ordnance: 0, engineer: 0, signal: 0, ambulance: 0, ironclad: 0, gunboat: 0, mortar: 0 },
  signal: { infantry: 0, cavalry: 0, dismounted: 0, artillery: 0, horse: 0, sharpshooter: 0, civilian: 0, wagon: 0, ordnance: 0, engineer: 0, signal: 0, ambulance: 0, ironclad: 0, gunboat: 0, mortar: 0 },
  ambulance: { infantry: 0, cavalry: 0, dismounted: 0, artillery: 0, horse: 0, sharpshooter: 0, civilian: 0, wagon: 0, ordnance: 0, engineer: 0, signal: 0, ambulance: 0, ironclad: 0, gunboat: 0, mortar: 0 },
  ordnance: { infantry: 0, cavalry: 0, dismounted: 0, artillery: 0, horse: 0, sharpshooter: 0, civilian: 0, wagon: 0, ordnance: 0, engineer: 0, signal: 0, ambulance: 0, ironclad: 0, gunboat: 0, mortar: 0 },
  // heavy naval guns
  ironclad: { infantry: 36, cavalry: 36, dismounted: 36, artillery: 38, horse: 38, sharpshooter: 32, civilian: 60, wagon: 60, ordnance: 60, engineer: 45, signal: 55, ambulance: 60, ironclad: 25, gunboat: 45, mortar: 38 },
  gunboat: { infantry: 28, cavalry: 28, dismounted: 28, artillery: 30, horse: 30, sharpshooter: 25, civilian: 50, wagon: 50, ordnance: 50, engineer: 36, signal: 45, ambulance: 50, ironclad: 12, gunboat: 32, mortar: 30 },
  // heavy shells dropped from above; a ship under way is hard to hit with one
  mortar: { infantry: 38, cavalry: 30, dismounted: 38, artillery: 45, horse: 40, sharpshooter: 35, civilian: 55, wagon: 55, ordnance: 55, engineer: 45, signal: 55, ambulance: 55, ironclad: 20, gunboat: 25, mortar: 42 },
  // a few rifles among the shovels
  engineer: { infantry: 20, cavalry: 22, dismounted: 20, artillery: 30, horse: 30, sharpshooter: 22, civilian: 40, wagon: 40, ordnance: 40, engineer: 25, signal: 35, ambulance: 40, ironclad: 6, gunboat: 15, mortar: 30 },
};
