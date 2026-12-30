import * as ancient from '../../../macedon/src/ui/portraitSheets';
import * as civil from '../../../uncivil/src/ui/portraitSheets';

export const CELL = civil.CELL;
export const CROP = civil.CROP;
/** Both have a portraits-1. */
export const SHEETS: typeof civil.SHEETS = [...ancient.SHEETS.map((s) => ({ ...s, key: `ancient-${s.key}` })), ...civil.SHEETS];

export const portraitOf = (id: string): ReturnType<typeof civil.portraitOf> => ancient.portraitOf(id) ?? civil.portraitOf(id);
