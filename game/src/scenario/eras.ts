import { ERAS as ANCIENT } from '../../../macedon/src/scenario/eras';
import { ERAS as CRUSADES } from '../../../crusades/src/scenario/eras';
import { ERAS as SENGOKU } from '../../../sengoku/src/scenario/eras';
import { ERAS as NAPOLEON } from '../../../napoleon/src/scenario/eras';

/** What the Archives and the campaigns are divided by, the oldest first. The Civil War is one of them. */
export const CIVIL_WAR = 'civil-war';
export const ERAS: readonly { id: string; name: string; war: string }[] = [...ANCIENT, ...CRUSADES, ...SENGOKU, ...NAPOLEON, { id: CIVIL_WAR, name: 'America - Civil War', war: 'American Civil War' }];
