// What a campaign is. A war writes its own with this (@setting/scenario/plans), so this file asks nothing of the war but the maps it is fought on.

import type { Side, SideWords } from '../engine/sides';
import type { RegionId } from '@setting/ui/regions';

export interface Plan {
  id: string;
  name: string;
  /** Its row on the timeline, shared by the campaigns of one army, and its number among them. */
  army: string;
  numeral: string;
  /** Whose army it is, the only side that can be led. Null for the whole war, where it can be either. */
  side: Side | null;
  /** What its battles call the two sides, where they are not the war's own two: as Scenario.sides. */
  sides?: Partial<Record<Side, Partial<SideWords>>>;
  /** Which war it belongs to, in a game that has more than one: each has a timeline of its own. */
  of?: string;
  /** Battle ids. Null for all of them. */
  battles: string[] | null;
  /** The map of the country it is fought in. */
  map: RegionId;
  /** The campaign that has to be finished before this one opens. */
  after?: string;
  /** Beside the main story: it can be played at any time. */
  aside?: boolean;
  about: string;
  /** What the real war had come to at its end. */
  ending: string;
  /** It ends with the surrender that ended the war. */
  surrender?: boolean;
}

export const WAR = 'war';
