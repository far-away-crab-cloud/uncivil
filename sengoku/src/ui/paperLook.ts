// How the news of these wars reaches the player: a sheet that a runner brings, and reads out at the gate.
import type { PaperLook } from '@core/ui/paperLookShape';

export const PAPER_LOOK: PaperLook = {
  sheet: 'scroll',
  name: "The Runner's News",
  edition: '',
  shelf: "Runners' news",
  shelfHint: 'Everything the runners have brought: how each battle is told if either side wins it, and what really happened.',
  many: 'news sheets',
  none: 'No news sheet fits that.',
  said: 'What the runner said',
  back: 'Back to the news',
  readOne: 'Click a battle to read its news or fight it again.',
};
