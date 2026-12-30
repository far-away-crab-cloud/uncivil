import * as ancient from '../../../macedon/src/scenario/papers';
import * as civil from '../../../uncivil/src/scenario/papers';
import { onEra } from '@core/engine/sides';
import { ofEra } from '../era';

export type { BattlePapers, OpeningPaper, PaperPicture, PaperStory } from '../../../uncivil/src/scenario/papers';

export const PAPERS: Record<string, civil.BattlePapers> = { ...ancient.PAPERS, ...civil.PAPERS };
export const CAMPAIGN_OPENING: Record<string, civil.OpeningPaper> = { ...ancient.CAMPAIGN_OPENING, ...civil.CAMPAIGN_OPENING };
export const CRAB_PRINT = civil.CRAB_PRINT;
export const realPicture = (p: civil.BattlePapers): civil.PaperPicture | undefined => civil.realPicture(p) ?? ancient.realPicture(p);
/** The page that opens the first campaign of the era. */
export let OPENING = ofEra(ancient.OPENING, civil.OPENING);
onEra(() => (OPENING = ofEra(ancient.OPENING, civil.OPENING)));
export const OPENINGS = [ancient.OPENING, civil.OPENING];
