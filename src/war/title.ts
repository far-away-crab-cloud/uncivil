// What a game built on this engine is called, and the few lines it says about itself (@setting/title).

export interface GameTitle {
  /** The game's name, as its messages and its help say it. */
  name: string;
  /**
   * The name in small letters and hyphens: it begins the names of the files the game writes (a save, a replay, a video),
   * and marks a save or a replay inside as this game's, so that another game's file is told apart. Changing it turns
   * away every file written before.
   */
  file: string;
  /** The line beside the name on the title screen. */
  tagline: string;
  /** The small print at the foot of the title screen: what is history, and who made the pictures. */
  credits: string;
  /** Where it is played, for the corner of a video; empty if it has no address yet. */
  address: string;
}
