/** All there is to know of a giant crab that is not its rules: each war's tree has one for each of its eras (@setting/ui/crab). */
export interface CrabFacts {
  /** The eras it comes up in, by their ids in @setting/scenario/eras. Empty in a game about one war. */
  eras: readonly string[];
  /** Four poses, a portrait for the speech box, and the pose for its laser eyes: src/ui/crab.ts says how they are laid out. */
  CRAB_ART: { poses: string; portrait: string; laser: string };
  /** What it is called, after "The" or "A". */
  CRAB_NAME: string;
  /** The color of its end of the eval bar, over a picture of old shell. Null leaves the shell as it is. */
  CRAB_SHELL: string | null;
  /** A crab of metal moves in jerks, a picture at a time, creaks, and rings when it is struck. */
  CRAB_METAL: boolean;
  CRAB_CHARGING: string[];
  CRAB_FIRING: string[];
  CRAB_UNITS: string[];
  CRAB_CORPS: string[];
  CRAB_COMMANDERS: [string, string][];
  CRAB_JOKES: [string, string][];
  COMMANDER_CRAB_GONE: string[];
  COMMANDER_BACK_TO_WAR: string[];
  COMMANDER_RUDE_CRAB: string[];
  COMMANDER_CRAB_LINES: string[];
  crabHeadline: (who: string[]) => string;
  CRAB_DECKS: string[];
  crabStory: (turn: number, armies: string, tutorial: boolean) => string;
  crabWitnesses: (who: string[]) => string;
  crabClaimHeadline: (place: string) => string;
  CRAB_CLAIM_DECKS: string[];
  crabClaimStory: (place: string) => string;
  CRAB_RISING: string[];
  CRAB_LINES: string[];
  CRAB_WARNINGS: string[];
  CRAB_BALLAD: string[];
  CRAB_TRIUMPH: string[];
  CRAB_DYING: string[];
  CRAB_BIOS: string[][];
  CRAB_HEARTS: string[];
}
