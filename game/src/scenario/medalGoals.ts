import * as ancient from '../../../macedon/src/scenario/medalGoals';
import * as civil from '../../../uncivil/src/scenario/medalGoals';

export const GOALS: typeof civil.GOALS = { ...ancient.GOALS, ...civil.GOALS };
