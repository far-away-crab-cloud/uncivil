import * as ancient from '../../../macedon/src/scenario/news';
import * as civil from '../../../uncivil/src/scenario/news';

/** What is new, latest first; what both have is told once. */
export const NEWS: typeof civil.NEWS = [...civil.NEWS, ...ancient.NEWS.filter((n) => !civil.NEWS.some((c) => c.id === n.id))];
