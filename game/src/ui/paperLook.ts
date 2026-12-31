import * as ancient from '../../../macedon/src/ui/paperLook';
import * as crusades from '../../../crusades/src/ui/paperLook';
import * as sengoku from '../../../sengoku/src/ui/paperLook';
import * as napoleon from '../../../napoleon/src/ui/paperLook';
import * as civil from '../../../uncivil/src/ui/paperLook';
import { onEra } from '@core/engine/sides';
import { ofEra, treeOf } from '../era';
import type { PaperLook } from '@core/ui/paperLookShape';

/** Scrolls, bulletins and newspapers are on one screen, under a name that fits all. */
const SHELF = {
  shelf: 'Dispatches',
  shelfHint: 'The news of every battle, on a scroll, in a chronicle, in a bulletin or in a newspaper: how it is told if either side wins, and what really happened.',
  many: 'dispatches',
  none: 'No dispatch fits that.',
  back: 'Back to the dispatches',
};
const LOOKS = [ancient.PAPER_LOOK, crusades.PAPER_LOOK, sengoku.PAPER_LOOK, napoleon.PAPER_LOOK, civil.PAPER_LOOK].map((look): PaperLook => ({ ...look, ...SHELF }));

/** The news of the ancients is read out by a herald, that of the Crusades is in a chronicle, that of Japan is brought by a runner, that of Napoleon's wars is in his bulletins, that of the Civil War is in the papers. */
export let PAPER_LOOK: PaperLook = ofEra(LOOKS[0], LOOKS[1], LOOKS[2], LOOKS[3], LOOKS[4]);
onEra(() => {
  PAPER_LOOK = ofEra(LOOKS[0], LOOKS[1], LOOKS[2], LOOKS[3], LOOKS[4]);
});
export const lookFor = (side: string): PaperLook => treeOf(side, LOOKS[0], LOOKS[1], LOOKS[2], LOOKS[3], LOOKS[4]);
