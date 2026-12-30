import * as ancient from '../../../macedon/src/scenario/stories';
import * as civil from '../../../uncivil/src/scenario/stories';

export type { Story } from '../../../uncivil/src/scenario/stories';
export const STORIES: typeof civil.STORIES = { ...ancient.STORIES, ...civil.STORIES };
