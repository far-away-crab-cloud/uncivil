import * as ancient from '../../../macedon/src/scenario/papers';
import * as crusades from '../../../crusades/src/scenario/papers';
import * as sengoku from '../../../sengoku/src/scenario/papers';
import * as napoleon from '../../../napoleon/src/scenario/papers';
import * as civil from '../../../uncivil/src/scenario/papers';
import { onEra } from '@core/engine/sides';
import { ofEra } from '../era';

export type { BattlePapers, OpeningPaper, PaperPicture, PaperStory } from '../../../uncivil/src/scenario/papers';

export const PAPERS: Record<string, civil.BattlePapers> = { ...ancient.PAPERS, ...crusades.PAPERS, ...sengoku.PAPERS, ...napoleon.PAPERS, ...civil.PAPERS };
export const CAMPAIGN_OPENING: Record<string, civil.OpeningPaper> = { ...ancient.CAMPAIGN_OPENING, ...crusades.CAMPAIGN_OPENING, ...sengoku.CAMPAIGN_OPENING, ...napoleon.CAMPAIGN_OPENING, ...civil.CAMPAIGN_OPENING };
export const CRAB_PRINT = civil.CRAB_PRINT;
export const realPicture = (p: civil.BattlePapers): civil.PaperPicture | undefined => civil.realPicture(p) ?? ancient.realPicture(p) ?? (p.realWinner === 'neither' ? undefined : p.pictures[p.history.picture ?? p.realWinner]);
/** The page that opens the first campaign of the era. */
export let OPENING = ofEra(ancient.OPENING, crusades.OPENING, sengoku.OPENING, napoleon.OPENING, civil.OPENING);
onEra(() => (OPENING = ofEra(ancient.OPENING, crusades.OPENING, sengoku.OPENING, napoleon.OPENING, civil.OPENING)));
export const OPENINGS = [ancient.OPENING, crusades.OPENING, sengoku.OPENING, napoleon.OPENING, civil.OPENING];
