import { CRABS as ANCIENT } from '../../../macedon/src/ui/crab';
import { CRABS as CIVIL } from '../../../uncivil/src/ui/crab';
import { EMPEROR_CRAB } from '../../../napoleon/src/ui/crab';
import { CIVIL_WAR } from '../scenario/eras';

/** Of all eras: a battle has the crab of its own, and the main menu shows any. */
export const CRABS = [...ANCIENT, EMPEROR_CRAB, ...CIVIL.map((c) => ({ ...c, eras: [CIVIL_WAR] }))];
