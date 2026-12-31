import * as ancient from '../../../macedon/src/scenario/people';
import * as crusades from '../../../crusades/src/scenario/people';
import * as sengoku from '../../../sengoku/src/scenario/people';
import * as napoleon from '../../../napoleon/src/scenario/people';
import * as civil from '../../../uncivil/src/scenario/people';
import type { Scenario, Side } from '@core/engine/types';
import { treeOf } from '../era';
import { CIVIL_WAR } from './eras';
import { ERAS as CRUSADES } from '../../../crusades/src/scenario/eras';
import { ERAS as SENGOKU } from '../../../sengoku/src/scenario/eras';
import { ERAS as NAPOLEON } from '../../../napoleon/src/scenario/eras';

export type Person = civil.Person;
export type Tab = civil.Tab;

let all: Person[] | null = null;
/** Everybody of all eras, the oldest first. */
export const everyone = (): Person[] => (all ??= [...ancient.everyone(), ...crusades.everyone().map((p) => ({ ...p, era: CRUSADES[0].id })), ...sengoku.everyone().map((p) => ({ ...p, era: SENGOKU[0].id })), ...napoleon.everyone().map((p) => ({ ...p, era: NAPOLEON[0].id })), ...civil.everyone().map((p) => ({ ...p, era: CIVIL_WAR }))]);
export const personNamed = (battle: Scenario, side: Side, name: string): Person | null => treeOf(battle.firstSide, ancient, crusades, sengoku, napoleon, civil).personNamed(battle, side, name);
