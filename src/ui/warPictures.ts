// What a war says of its own pictures and sounds (@setting/ui/pictures). The interface itself, its panels, buttons and icons, is the
// engine's and is in src/assets/ui.

import type { Side } from '../engine/sides';

/** A picture for the end of a battle or a campaign: one for each side's victory (and for that of a people whom a battle names, src/war/peoples.ts), one for defeat, one for the surrender that ended the war. */
export type Moment = `${string}-victory` | 'defeat' | 'surrender';

export interface WarPictures {
  /** The main menu: what is behind it, the band across it, the faces on it, and the game's name. */
  menu: { backdrop: string; stripes: string; generals: string; logo: string };
  /** The two sides' flags, and those of the other peoples of its battles, a row for each in the order of SET_PEOPLES (ui/armySets.ts), and the standards of the Units screen. */
  flags: string;
  standards: string;
  /** The medals of a battle, the honors, and the medals of the campaigns. */
  medals: string;
  honors: string;
  campaignMedals: string;
  /** The small pictures the narrator speaks through. */
  narrator: string;
  /** What looks down on the field where a battle has somebody watching from above, if any battle of the war has. */
  balloon: string | null;
  moments: Record<`${Side}-victory` | 'defeat' | 'surrender', string> & Partial<Record<Moment, string>>;
  /** The battle on each column of the sheet of medals, by id, and the campaign on each column of the campaigns' sheet: a plan's id, and for the whole war `war:<side>`. */
  medalOrder: string[];
  campaignMedalOrder: string[];
}
