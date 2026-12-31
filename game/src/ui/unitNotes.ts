import * as ancient from '../../../macedon/src/ui/unitNotes';
import * as crusades from '../../../crusades/src/ui/unitNotes';
import * as sengoku from '../../../sengoku/src/ui/unitNotes';
import * as napoleon from '../../../napoleon/src/ui/unitNotes';
import * as civil from '../../../uncivil/src/ui/unitNotes';

export type UnitNotes = Omit<civil.UnitNotes, 'group'> & { group: string | null };
export const UNIT_GROUPS: readonly string[] = [...ancient.UNIT_GROUPS, ...crusades.UNIT_GROUPS, ...sengoku.UNIT_GROUPS, ...napoleon.UNIT_GROUPS, ...civil.UNIT_GROUPS];
export const UNIT_NOTES: Record<string, UnitNotes> = { ...ancient.UNIT_NOTES, ...crusades.UNIT_NOTES, ...sengoku.UNIT_NOTES, ...napoleon.UNIT_NOTES, ...civil.UNIT_NOTES };
