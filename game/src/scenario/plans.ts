import * as ancient from '../../../macedon/src/scenario/plans';
import * as crusades from '../../../crusades/src/scenario/plans';
import * as sengoku from '../../../sengoku/src/scenario/plans';
import * as napoleon from '../../../napoleon/src/scenario/plans';
import * as civil from '../../../uncivil/src/scenario/plans';
import { WAR, type Plan } from '@core/war/campaignShape';
import { onEra } from '@core/engine/sides';
import { ofEra } from '../era';
import { CIVIL_WAR } from './eras';

/** The year its battles are placed in time from: the first of the era. */
export let YEAR_ONE = ofEra(ancient.YEAR_ONE, crusades.YEAR_ONE, sengoku.YEAR_ONE, napoleon.YEAR_ONE, civil.YEAR_ONE);
onEra(() => (YEAR_ONE = ofEra(ancient.YEAR_ONE, crusades.YEAR_ONE, sengoku.YEAR_ONE, napoleon.YEAR_ONE, civil.YEAR_ONE)));

// (the ancient wars together are no war, and never were a campaign: only the Civil War has a whole one)
export const PLANS: Plan[] = [...ancient.PLANS.filter((p) => p.id !== WAR), ...crusades.PLANS, ...sengoku.PLANS, ...napoleon.PLANS, ...civil.PLANS.map((p) => ({ ...p, of: CIVIL_WAR }))];
export const WAR_ORDER: Record<string, string[]> = { ...ancient.WAR_ORDER, ...crusades.WAR_ORDER, ...sengoku.WAR_ORDER, ...napoleon.WAR_ORDER, ...civil.WAR_ORDER };
