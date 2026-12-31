import { CIVIL_WAR } from '../scenario/eras';
import * as ancient from '../../../macedon/src/ui/unitLooks';
import * as crusades from '../../../crusades/src/ui/unitLooks';
import * as sengoku from '../../../sengoku/src/ui/unitLooks';
import * as napoleon from '../../../napoleon/src/ui/unitLooks';
import * as civil from '../../../uncivil/src/ui/unitLooks';
import { onEra } from '@core/engine/sides';
import { ofEra } from '../era';
import type { UnitLook } from '@core/ui/unitLook';

export const UNIT_LOOKS: Record<string, UnitLook> = { ...ancient.UNIT_LOOKS, ...crusades.UNIT_LOOKS, ...sengoku.UNIT_LOOKS, ...napoleon.UNIT_LOOKS, ...civil.UNIT_LOOKS };
/** Everything is heard in the one era or the other. */
export const NOT_HEARD: readonly string[] = [];
export let COST_KINDS: readonly (readonly [string, string])[] = ofEra<readonly (readonly [string, string])[]>(ancient.COST_KINDS, crusades.COST_KINDS, sengoku.COST_KINDS, napoleon.COST_KINDS, civil.COST_KINDS);
export let COST_SHIP: string | null = ofEra<string | null>(ancient.COST_SHIP, crusades.COST_SHIP, sengoku.COST_SHIP, napoleon.COST_SHIP, civil.COST_SHIP);
export let STYLE_SAMPLE: readonly (readonly [string, string, number, number])[] = ofEra<readonly (readonly [string, string, number, number])[]>(ancient.STYLE_SAMPLE, crusades.STYLE_SAMPLE, sengoku.STYLE_SAMPLE, napoleon.STYLE_SAMPLE, civil.STYLE_SAMPLE);
onEra(() => {
  COST_KINDS = ofEra<readonly (readonly [string, string])[]>(ancient.COST_KINDS, crusades.COST_KINDS, sengoku.COST_KINDS, napoleon.COST_KINDS, civil.COST_KINDS);
  COST_SHIP = ofEra<string | null>(ancient.COST_SHIP, crusades.COST_SHIP, sengoku.COST_SHIP, napoleon.COST_SHIP, civil.COST_SHIP);
  STYLE_SAMPLE = ofEra<readonly (readonly [string, string, number, number])[]>(ancient.STYLE_SAMPLE, crusades.STYLE_SAMPLE, sengoku.STYLE_SAMPLE, napoleon.STYLE_SAMPLE, civil.STYLE_SAMPLE);
});
/** What an era never heard: no trains before the Civil War. */
export const notHeard = (era: string | null): readonly string[] => (era && era !== CIVIL_WAR ? ancient.NOT_HEARD : NOT_HEARD);
