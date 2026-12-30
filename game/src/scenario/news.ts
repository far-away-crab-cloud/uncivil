import * as ancient from '../../../macedon/src/scenario/news';
import * as civil from '../../../uncivil/src/scenario/news';

/** That it is one game now: for whoever knew only one of the two. */
const JOINED = {
  id: 'one-game-2026-12-29',
  name: 'Three eras, one game',
  text: 'Most Uncivil is now (Un)Civilization. Alexander the Great, Rome and Carthage have joined the Civil War.\nYour campaigns, medals and saved battles are still here.',
};

/** What is new, latest first; what both have is told once. */
export const NEWS: typeof civil.NEWS = [JOINED, ...civil.NEWS, ...ancient.NEWS.filter((n) => !civil.NEWS.some((c) => c.id === n.id))];
