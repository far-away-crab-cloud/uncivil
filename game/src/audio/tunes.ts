import * as ancient from '../../../macedon/src/audio/tunes';
import * as crusades from '../../../crusades/src/audio/tunes';
import * as sengoku from '../../../sengoku/src/audio/tunes';
import * as napoleon from '../../../napoleon/src/audio/tunes';
import * as civil from '../../../uncivil/src/audio/tunes';
import { onEra } from '@core/engine/sides';
import { ofEra } from '../era';
import type { TuneDef } from '@core/audio/tune';

// Each era has its own tunes.
export let TITLE_TUNE: TuneDef = ofEra<TuneDef>(ancient.TITLE_TUNE, crusades.TITLE_TUNE, sengoku.TITLE_TUNE, napoleon.TITLE_TUNE, civil.TITLE_TUNE);
export let CAMPAIGN_TUNE: TuneDef = ofEra<TuneDef>(ancient.CAMPAIGN_TUNE, crusades.CAMPAIGN_TUNE, sengoku.CAMPAIGN_TUNE, napoleon.CAMPAIGN_TUNE, civil.CAMPAIGN_TUNE);
export let IDLE_TUNE: TuneDef = ofEra<TuneDef>(ancient.IDLE_TUNE, crusades.IDLE_TUNE, sengoku.IDLE_TUNE, napoleon.IDLE_TUNE, civil.IDLE_TUNE);
export let DEFEAT_TUNE: TuneDef = ofEra<TuneDef>(ancient.DEFEAT_TUNE, crusades.DEFEAT_TUNE, sengoku.DEFEAT_TUNE, napoleon.DEFEAT_TUNE, civil.DEFEAT_TUNE);
export let COSTLY_TUNE: TuneDef = ofEra<TuneDef>(ancient.COSTLY_TUNE, crusades.COSTLY_TUNE, sengoku.COSTLY_TUNE, napoleon.COSTLY_TUNE, civil.COSTLY_TUNE);
export let MENU_TUNES: TuneDef[] = ofEra<TuneDef[]>(ancient.MENU_TUNES, crusades.MENU_TUNES, sengoku.MENU_TUNES, napoleon.MENU_TUNES, civil.MENU_TUNES);
export let CAMPAIGN_TUNES: TuneDef[] = ofEra<TuneDef[]>(ancient.CAMPAIGN_TUNES, crusades.CAMPAIGN_TUNES, sengoku.CAMPAIGN_TUNES, napoleon.CAMPAIGN_TUNES, civil.CAMPAIGN_TUNES);
export let MARCHES: TuneDef[] = ofEra<TuneDef[]>(ancient.MARCHES, crusades.MARCHES, sengoku.MARCHES, napoleon.MARCHES, civil.MARCHES);
export let SUNG: TuneDef[] = ofEra<TuneDef[]>(ancient.SUNG, crusades.SUNG, sengoku.SUNG, napoleon.SUNG, civil.SUNG);
export let VALLEY_TUNE: TuneDef | null = ofEra<TuneDef | null>(ancient.VALLEY_TUNE, crusades.VALLEY_TUNE, sengoku.VALLEY_TUNE, napoleon.VALLEY_TUNE, civil.VALLEY_TUNE);
onEra(() => {
  TITLE_TUNE = ofEra<TuneDef>(ancient.TITLE_TUNE, crusades.TITLE_TUNE, sengoku.TITLE_TUNE, napoleon.TITLE_TUNE, civil.TITLE_TUNE);
  CAMPAIGN_TUNE = ofEra<TuneDef>(ancient.CAMPAIGN_TUNE, crusades.CAMPAIGN_TUNE, sengoku.CAMPAIGN_TUNE, napoleon.CAMPAIGN_TUNE, civil.CAMPAIGN_TUNE);
  IDLE_TUNE = ofEra<TuneDef>(ancient.IDLE_TUNE, crusades.IDLE_TUNE, sengoku.IDLE_TUNE, napoleon.IDLE_TUNE, civil.IDLE_TUNE);
  DEFEAT_TUNE = ofEra<TuneDef>(ancient.DEFEAT_TUNE, crusades.DEFEAT_TUNE, sengoku.DEFEAT_TUNE, napoleon.DEFEAT_TUNE, civil.DEFEAT_TUNE);
  COSTLY_TUNE = ofEra<TuneDef>(ancient.COSTLY_TUNE, crusades.COSTLY_TUNE, sengoku.COSTLY_TUNE, napoleon.COSTLY_TUNE, civil.COSTLY_TUNE);
  MENU_TUNES = ofEra<TuneDef[]>(ancient.MENU_TUNES, crusades.MENU_TUNES, sengoku.MENU_TUNES, napoleon.MENU_TUNES, civil.MENU_TUNES);
  CAMPAIGN_TUNES = ofEra<TuneDef[]>(ancient.CAMPAIGN_TUNES, crusades.CAMPAIGN_TUNES, sengoku.CAMPAIGN_TUNES, napoleon.CAMPAIGN_TUNES, civil.CAMPAIGN_TUNES);
  MARCHES = ofEra<TuneDef[]>(ancient.MARCHES, crusades.MARCHES, sengoku.MARCHES, napoleon.MARCHES, civil.MARCHES);
  SUNG = ofEra<TuneDef[]>(ancient.SUNG, crusades.SUNG, sengoku.SUNG, napoleon.SUNG, civil.SUNG);
  VALLEY_TUNE = ofEra<TuneDef | null>(ancient.VALLEY_TUNE, crusades.VALLEY_TUNE, sengoku.VALLEY_TUNE, napoleon.VALLEY_TUNE, civil.VALLEY_TUNE);
});
