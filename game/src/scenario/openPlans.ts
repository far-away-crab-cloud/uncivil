import * as ancient from '../../../macedon/src/scenario/openPlans';
import * as crusades from '../../../crusades/src/scenario/openPlans';
import * as sengoku from '../../../sengoku/src/scenario/openPlans';
import * as napoleon from '../../../napoleon/src/scenario/openPlans';
import * as civil from '../../../uncivil/src/scenario/openPlans';

/** The campaigns that can be chosen for now, of all eras. */
export const notOffered = (plan: string): boolean => ancient.notOffered(plan) && crusades.notOffered(plan) && sengoku.notOffered(plan) && napoleon.notOffered(plan) && civil.notOffered(plan);

/** All of them, in one list (scripts/balance.ts). */
export const OFFERED: { only: readonly string[] | null } = { only: [...ancient.OFFERED, ...crusades.OFFERED, ...sengoku.OFFERED, ...napoleon.OFFERED, ...(civil.OFFERED.only ?? [])] };
