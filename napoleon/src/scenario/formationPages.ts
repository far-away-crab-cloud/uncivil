// The Wikipedia page of a formation, where it has one.
import type { Formation } from './orderOfBattle';

const PAGES: Record<string, string> = {
  'france:Grande Armée': 'Grande_Armée',
  'france:Imperial Guard': 'Imperial_Guard_(Napoleon_I)',
  'france:Grenadiers and Chasseurs of the Guard': 'Old_Guard_(France)',
  'france:Horse of the Guard': 'Chasseurs_à_Cheval_de_la_Garde_Impériale',
  'france:Nansouty\'s Cuirassiers': '1st_Heavy_Cavalry_Division_(Grande_Armée)',
  'allies:Russian Imperial Guard': 'Imperial_Guard_(Russia)',
  'allies:Preobrazhensky Guards': 'Preobrazhensky_Regiment',
  'allies:Semenovsky and Izmailovsky Guards': 'Semyonovsky_Regiment',
  'allies:Horse Guards': 'Chevalier_Guard_Regiment',
};
export const pageOf = (f: Formation): string | null => (PAGES[`${f.side}:${f.name}`] ? `https://en.wikipedia.org/wiki/${PAGES[`${f.side}:${f.name}`]}` : null);
