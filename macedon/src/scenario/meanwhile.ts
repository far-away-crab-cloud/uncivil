// News from elsewhere between the battles of a campaign. One battle has none.
import type { OpeningPaper, PaperPicture } from './papers';

export interface MeanwhilePaper extends OpeningPaper {
  banner: string;
  picture: PaperPicture;
}
export const MEANWHILE: Record<string, MeanwhilePaper> = {};
