import * as ancient from '../../../macedon/src/ui/capitals';
import * as civil from '../../../uncivil/src/ui/capitals';

export const CAPITALS: { name: string; at: [number, number]; side: string; about: string }[] = [...ancient.CAPITALS, ...civil.CAPITALS];
