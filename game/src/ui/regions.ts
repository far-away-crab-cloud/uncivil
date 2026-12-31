import * as ancient from '../../../macedon/src/ui/regions';
import * as crusades from '../../../crusades/src/ui/regions';
import * as sengoku from '../../../sengoku/src/ui/regions';
import * as napoleon from '../../../napoleon/src/ui/regions';
import * as civil from '../../../uncivil/src/ui/regions';
import { onEra } from '@core/engine/sides';
import { ofEra } from '../era';

/** The maps of all eras. The one of the whole war is the Civil War's: the ancient wars have none together. */
export const REGIONS: Record<string, (typeof civil.REGIONS)['war']> = { ...ancient.REGIONS, ...crusades.REGIONS, ...sengoku.REGIONS, ...napoleon.REGIONS, ...civil.REGIONS };
export type RegionId = string;

export let COUNTRY = ofEra(ancient.COUNTRY, crusades.COUNTRY, sengoku.COUNTRY, napoleon.COUNTRY, civil.COUNTRY);
onEra(() => (COUNTRY = ofEra(ancient.COUNTRY, crusades.COUNTRY, sengoku.COUNTRY, napoleon.COUNTRY, civil.COUNTRY)));
export const COUNTRIES = [...ancient.COUNTRIES, crusades.COUNTRY, sengoku.COUNTRY, napoleon.COUNTRY, ...civil.COUNTRIES];
