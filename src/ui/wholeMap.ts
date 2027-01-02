// Which map shows all of a campaign's surroundings: that of the small map in the corner, and of the button All. An era has one or more of
// them (`COUNTRY.wholes`), the widest first, for one picture need not hold every war of an era.

import { BATTLE_PLACES } from '@setting/scenario/where';
import { COUNTRY, REGIONS, type RegionId } from '@setting/ui/regions';

/** Whether a battle is on a map, and not beyond its edge. */
export function isOn(id: string, map: RegionId): boolean {
  const [lat, lon] = BATTLE_PLACES[id];
  const r = REGIONS[map];
  return lon >= r.west && lon <= r.east && lat >= r.south && lat <= r.north;
}

/** The era's own map with the most of these battles on it, and of two the wider one. */
export function wholeMap(ids: string[]): RegionId {
  const held = (map: RegionId) => ids.filter((id) => isOn(id, map)).length;
  return (COUNTRY.wholes as readonly RegionId[]).reduce((best, map) => (held(map) > held(best) ? map : best));
}
