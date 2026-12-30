// How the news of this war reaches the player, and what it is called: a newspaper (src/ui/newspaper.ts draws it).
import type { PaperLook } from '@core/ui/paperLookShape';

export const PAPER_LOOK: PaperLook = {
  sheet: 'newsprint',
  name: 'The Camp Courier',
  edition: 'Late edition  ·  Price two cents',
  shelf: 'Newspapers',
  shelfHint: 'Every front page in the game: how each battle is reported if either side wins it, and what really happened.',
  many: 'newspapers',
  none: 'No newspaper fits that.',
  said: 'What the papers said',
  back: 'Back to the newspapers',
  readOne: 'Click a battle to read its newspaper or fight it again.',
};
/** How the news of a battle looks, by a side of it: a war has one look for all. */
export const lookFor = (_side: string): PaperLook => PAPER_LOOK;
