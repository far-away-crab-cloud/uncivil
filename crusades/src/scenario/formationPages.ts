// The Wikipedia page of a formation, where it has one.
import type { Formation } from './orderOfBattle';

const PAGES: Record<string, string> = {
  'crusader:Knights Templar': 'Knights_Templar',
  'crusader:Sergeants of the Temple': 'Knights_Templar',
  'crusader:Knights Hospitaller': 'Knights_Hospitaller',
  'crusader:Sergeants of the Hospital': 'Knights_Hospitaller',
  'crusader:Army of the Kingdom': 'Kingdom_of_Jerusalem',
  'crusader:Turcopoles': 'Turcopole',
  'ayyubid:Army of Saladin': 'Ayyubid_army',
  'ayyubid:Royal Mamluks': 'Mamluk',
};
export const pageOf = (f: Formation): string | null => (PAGES[`${f.side}:${f.name}`] ? `https://en.wikipedia.org/wiki/${PAGES[`${f.side}:${f.name}`]}` : null);
