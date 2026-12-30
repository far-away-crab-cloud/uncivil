// How the news of this war reaches the player, and what it is called: a scroll that a herald reads out. There were no
// newspapers in 331 BC, and no price on the news (src/ui/newspaper.ts draws it).
import type { PaperLook } from '@core/ui/paperLookShape';

export const PAPER_LOOK: PaperLook = {
  sheet: 'scroll',
  name: 'The Heralds Announce',
  edition: '',
  shelf: 'Scrolls',
  shelfHint: 'Every report a herald reads out: how each battle is told if either side wins it, and what really happened.',
  many: 'scrolls',
  none: 'No scroll fits that.',
  said: 'What the heralds said',
  back: 'Back to the scrolls',
  readOne: 'Click a battle to read its scroll or fight it again.',
};
/** How the news of a battle looks, by a side of it: a war has one look for all. */
export const lookFor = (_side: string): PaperLook => PAPER_LOOK;
