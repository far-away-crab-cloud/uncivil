import type { DialogLine, GameState } from '@core/engine/types';
import { isCivil } from '../era';
import * as ancient from '../../../macedon/src/scenario/remarks';
import * as civil from '../../../uncivil/src/scenario/remarks';

export const remark = (state: GameState): DialogLine | null => (isCivil(state.scenario.firstSide) ? civil : ancient).remark(state);
