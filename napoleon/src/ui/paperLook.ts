// How the news of these wars reaches the player: the bulletin, printed on one sheet and read out. "To lie like a bulletin" was a
// saying of the French army.
import type { PaperLook } from '@core/ui/paperLookShape';

export const PAPER_LOOK: PaperLook = {
  sheet: 'newsprint',
  name: 'The Bulletin',
  edition: 'By order  ·  To be read aloud',
  shelf: 'Bulletins',
  shelfHint: 'Every bulletin: how each battle is told if either side wins it, and what really happened.',
  many: 'bulletins',
  none: 'No bulletin fits that.',
  said: 'What the bulletin said',
  back: 'Back to the bulletins',
  readOne: 'Click a battle to read its bulletin or fight it again.',
};
