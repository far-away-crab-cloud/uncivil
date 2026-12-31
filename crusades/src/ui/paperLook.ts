// How the news of these wars reaches the player: a page of a chronicle, unrolled. Both sides had somebody who wrote everything down.
import type { PaperLook } from '@core/ui/paperLookShape';

export const PAPER_LOOK: PaperLook = {
  sheet: 'scroll',
  name: 'The Chronicle',
  edition: '',
  shelf: 'Chronicles',
  shelfHint: 'Every page of the chronicle: how each battle is told if either side wins it, and what really happened.',
  many: 'chronicles',
  none: 'No chronicle fits that.',
  said: 'What the chronicle said',
  back: 'Back to the chronicles',
  readOne: 'Click a battle to read its chronicle or fight it again.',
};
