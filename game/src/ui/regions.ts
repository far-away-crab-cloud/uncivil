import * as ancient from '../../../macedon/src/ui/regions';
import * as civil from '../../../uncivil/src/ui/regions';
import { onEra } from '@core/engine/sides';
import { ofEra } from '../era';

/** The maps of both eras. The one of the whole war is the Civil War's: the ancient wars have none together. */
export const REGIONS: Record<string, (typeof civil.REGIONS)['war']> = { ...ancient.REGIONS, ...civil.REGIONS };
export type RegionId = string;

export let COUNTRY = ofEra(ancient.COUNTRY, civil.COUNTRY);
onEra(() => (COUNTRY = ofEra(ancient.COUNTRY, civil.COUNTRY)));
export const COUNTRIES = [...ancient.COUNTRIES, ...civil.COUNTRIES];
