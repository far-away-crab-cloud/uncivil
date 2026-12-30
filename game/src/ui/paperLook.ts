import * as ancient from '../../../macedon/src/ui/paperLook';
import * as civil from '../../../uncivil/src/ui/paperLook';
import { onEra } from '@core/engine/sides';
import { isCivil, ofEra } from '../era';
import type { PaperLook } from '@core/ui/paperLookShape';

/** Scrolls and newspapers are on one screen, under a name that fits both. */
const SHELF = {
  shelf: 'Dispatches',
  shelfHint: 'The news of every battle, on a scroll or in a newspaper: how it is told if either side wins, and what really happened.',
  many: 'dispatches',
  none: 'No dispatch fits that.',
  back: 'Back to the dispatches',
};
const LOOKS = [ancient.PAPER_LOOK, civil.PAPER_LOOK].map((look): PaperLook => ({ ...look, ...SHELF }));

/** The news of the ancients is read out by a herald, that of the Civil War is in the papers. */
export let PAPER_LOOK: PaperLook = ofEra(LOOKS[0], LOOKS[1]);
onEra(() => {
  PAPER_LOOK = ofEra(LOOKS[0], LOOKS[1]);
});
export const lookFor = (side: string): PaperLook => LOOKS[isCivil(side) ? 1 : 0];
