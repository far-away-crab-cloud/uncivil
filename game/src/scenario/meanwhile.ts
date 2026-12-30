import * as ancient from '../../../macedon/src/scenario/meanwhile';
import * as civil from '../../../uncivil/src/scenario/meanwhile';

export type { MeanwhilePaper } from '../../../uncivil/src/scenario/meanwhile';
export const MEANWHILE: typeof civil.MEANWHILE = { ...ancient.MEANWHILE, ...civil.MEANWHILE };
