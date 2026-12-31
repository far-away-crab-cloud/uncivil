import * as ancient from '../../../macedon/src/scenario/stories';
import * as crusades from '../../../crusades/src/scenario/stories';
import * as sengoku from '../../../sengoku/src/scenario/stories';
import * as napoleon from '../../../napoleon/src/scenario/stories';
import * as civil from '../../../uncivil/src/scenario/stories';

export type { Story } from '../../../uncivil/src/scenario/stories';
export const STORIES: typeof civil.STORIES = { ...ancient.STORIES, ...crusades.STORIES, ...sengoku.STORIES, ...napoleon.STORIES, ...civil.STORIES };
