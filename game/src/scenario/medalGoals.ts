import * as ancient from '../../../macedon/src/scenario/medalGoals';
import * as napoleon from '../../../napoleon/src/scenario/medalGoals';
import * as civil from '../../../uncivil/src/scenario/medalGoals';

export const GOALS: typeof civil.GOALS = { ...ancient.GOALS, ...napoleon.GOALS, ...civil.GOALS };
