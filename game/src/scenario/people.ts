import * as ancient from '../../../macedon/src/scenario/people';
import * as civil from '../../../uncivil/src/scenario/people';
import type { Scenario, Side } from '@core/engine/types';
import { isCivil } from '../era';
import { CIVIL_WAR } from './eras';

export type Person = civil.Person;
export type Tab = civil.Tab;

let all: Person[] | null = null;
/** Everybody of both eras, the ancients first. */
export const everyone = (): Person[] => (all ??= [...ancient.everyone(), ...civil.everyone().map((p) => ({ ...p, era: CIVIL_WAR }))]);
export const personNamed = (battle: Scenario, side: Side, name: string): Person | null => (isCivil(battle.firstSide) ? civil : ancient).personNamed(battle, side, name);
