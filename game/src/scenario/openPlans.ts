import * as ancient from '../../../macedon/src/scenario/openPlans';
import * as civil from '../../../uncivil/src/scenario/openPlans';

/** The campaigns that can be chosen for now, of both eras. */
export const notOffered = (plan: string): boolean => ancient.notOffered(plan) && civil.notOffered(plan);
