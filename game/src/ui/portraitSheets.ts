import * as ancient from '../../../macedon/src/ui/portraitSheets';
import * as crusades from '../../../crusades/src/ui/portraitSheets';
import * as sengoku from '../../../sengoku/src/ui/portraitSheets';
import * as napoleon from '../../../napoleon/src/ui/portraitSheets';
import * as civil from '../../../uncivil/src/ui/portraitSheets';

export const CELL = civil.CELL;
export const CROP = civil.CROP;
/** The oldest and the youngest both have a portraits-1. */
export const SHEETS: typeof civil.SHEETS = [...ancient.SHEETS.map((s) => ({ ...s, key: `ancient-${s.key}` })), ...crusades.SHEETS, ...sengoku.SHEETS, ...napoleon.SHEETS, ...civil.SHEETS];

export const portraitOf = (id: string): ReturnType<typeof civil.portraitOf> => {
  const sheet = [...crusades.SHEETS, ...sengoku.SHEETS, ...napoleon.SHEETS].find((s) => s.who.includes(id));
  if (!sheet) return ancient.portraitOf(id) ?? civil.portraitOf(id);
  const i = sheet.who.indexOf(id);
  return { url: sheet.url, x: (i % 4) * CELL + CROP.x, y: Math.floor(i / 4) * CELL + CROP.y, w: CROP.w, h: CROP.h };
};
