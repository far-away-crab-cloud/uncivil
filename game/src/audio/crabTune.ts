import * as ancient from '../../../macedon/src/audio/crabTune';
import * as civil from '../../../uncivil/src/audio/crabTune';
import { onEra } from '@core/engine/sides';
import { ofEra } from '../era';
import type { TuneDef } from '@core/audio/tune';

export let CRAB_TUNE: TuneDef = ofEra<TuneDef>(ancient.CRAB_TUNE, civil.CRAB_TUNE);
export let crabPerformance = ofEra<typeof ancient.crabPerformance | typeof civil.crabPerformance>(ancient.crabPerformance, civil.crabPerformance);
onEra(() => {
  CRAB_TUNE = ofEra<TuneDef>(ancient.CRAB_TUNE, civil.CRAB_TUNE);
  crabPerformance = ofEra<typeof ancient.crabPerformance | typeof civil.crabPerformance>(ancient.crabPerformance, civil.crabPerformance);
});
