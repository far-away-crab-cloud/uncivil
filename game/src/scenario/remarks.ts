import type { DialogLine, GameState } from '@core/engine/types';
import { treeOf } from '../era';
import * as ancient from '../../../macedon/src/scenario/remarks';
import * as crusades from '../../../crusades/src/scenario/remarks';
import * as sengoku from '../../../sengoku/src/scenario/remarks';
import * as napoleon from '../../../napoleon/src/scenario/remarks';
import * as civil from '../../../uncivil/src/scenario/remarks';

export const remark = (state: GameState): DialogLine | null => treeOf(state.scenario.firstSide, ancient, crusades, sengoku, napoleon, civil).remark(state);
