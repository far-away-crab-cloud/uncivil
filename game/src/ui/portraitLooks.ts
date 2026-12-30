import * as ancient from '../../../macedon/src/ui/portraitLooks';
import * as civil from '../../../uncivil/src/ui/portraitLooks';

export const LOOKS: typeof civil.LOOKS = { ...ancient.LOOKS, ...civil.LOOKS };
