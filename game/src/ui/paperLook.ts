import * as ancient from '../../../macedon/src/ui/paperLook';
import * as civil from '../../../uncivil/src/ui/paperLook';
import { onEra } from '@core/engine/sides';
import { ofEra } from '../era';
import type { PaperLook } from '@core/ui/paperLookShape';

/** The news of the ancients is read out by a herald, that of the Civil War is in the papers. */
export let PAPER_LOOK: PaperLook = ofEra<PaperLook>(ancient.PAPER_LOOK, civil.PAPER_LOOK);
onEra(() => {
  PAPER_LOOK = ofEra<PaperLook>(ancient.PAPER_LOOK, civil.PAPER_LOOK);
});
