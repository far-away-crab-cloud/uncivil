// The Wikipedia page of a formation, where it has one.
import type { Formation } from './orderOfBattle';

const PAGES: Record<string, string> = {
  'unifier:Army of Oda Nobunaga': 'Oda_clan',
  'warlord:Army of Imagawa Yoshimoto': 'Imagawa_clan',
};
export const pageOf = (f: Formation): string | null => (PAGES[`${f.side}:${f.name}`] ? `https://en.wikipedia.org/wiki/${PAGES[`${f.side}:${f.name}`]}` : null);
