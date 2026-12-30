import * as ancient from '../../../macedon/src/ui/trains';
import * as civil from '../../../uncivil/src/ui/trains';

export const TRAIN_PICTURES: Partial<Record<string, string>> = { ...ancient.TRAIN_PICTURES, ...civil.TRAIN_PICTURES };
