// The Wikipedia page of a formation, where it has one.
import type { Formation } from './orderOfBattle';

const PAGES: Record<string, string> = {
  'macedon:Companion Cavalry': 'Companion_cavalry',
  'macedon:Hypaspists': 'Hypaspists',
  'macedon:Hastati': 'Hastati',
  'macedon:Principes': 'Principes',
  'macedon:Triarii': 'Triarii',
  'macedon:Phalanx': 'Macedonian_phalanx',
  'persia:Apple Bearers': 'Immortals_(Achaemenid_Empire)',
};
export const pageOf = (f: Formation): string | null => (PAGES[`${f.side}:${f.name}`] ? `https://en.wikipedia.org/wiki/${PAGES[`${f.side}:${f.name}`]}` : null);
