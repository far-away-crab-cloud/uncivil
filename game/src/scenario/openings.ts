import * as ancient from '../../../macedon/src/scenario/openings';
import * as crusades from '../../../crusades/src/scenario/openings';
import * as napoleon from '../../../napoleon/src/scenario/openings';
import * as sengoku from '../../../sengoku/src/scenario/openings';
import * as civil from '../../../uncivil/src/scenario/openings';
import type { Shot } from '@core/ui/storyShots';

export const OPENINGS: Record<string, Shot[]> = { ...ancient.OPENINGS, ...crusades.OPENINGS, ...sengoku.OPENINGS, ...napoleon.OPENINGS, ...civil.OPENINGS };
export const HANDOVERS: Record<string, Shot> = { ...ancient.HANDOVERS, ...civil.HANDOVERS };
