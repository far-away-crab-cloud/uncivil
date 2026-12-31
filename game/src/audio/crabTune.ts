import type { Performance } from '@core/audio/arrange';
import * as ancient from '../../../macedon/src/audio/crabTune';
import * as crusades from '../../../crusades/src/audio/crabTune';
import * as sengoku from '../../../sengoku/src/audio/crabTune';
import * as napoleon from '../../../napoleon/src/audio/crabTune';
import * as civil from '../../../uncivil/src/audio/crabTune';
import { onEra } from '@core/engine/sides';
import { ofEra } from '../era';
import type { TuneDef } from '@core/audio/tune';

export let CRAB_TUNE: TuneDef = ofEra<TuneDef>(ancient.CRAB_TUNE, crusades.CRAB_TUNE, sengoku.CRAB_TUNE, napoleon.CRAB_TUNE, civil.CRAB_TUNE);
export let crabPerformance = ofEra<() => Performance>(ancient.crabPerformance, crusades.crabPerformance, sengoku.crabPerformance, napoleon.crabPerformance, civil.crabPerformance);
onEra(() => {
  CRAB_TUNE = ofEra<TuneDef>(ancient.CRAB_TUNE, crusades.CRAB_TUNE, sengoku.CRAB_TUNE, napoleon.CRAB_TUNE, civil.CRAB_TUNE);
  crabPerformance = ofEra<() => Performance>(ancient.crabPerformance, crusades.crabPerformance, sengoku.crabPerformance, napoleon.crabPerformance, civil.crabPerformance);
});
