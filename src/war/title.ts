// What a game built on this engine is called, and the few lines it says about itself (@setting/title).

/** The files this game reads, by the name they are marked with inside: its own, and those of the games it was made of. */
export const filesOf = (t: GameTitle): readonly unknown[] => [t.file, ...(t.files ?? [])];

/** What is said of a file of another game: "That file isn't a Most Uncivil save." */
export const notOurs = (t: GameTitle, what: 'save' | 'replay'): string => `That file isn't ${/^\W*[AEIOU]/.test(t.name) ? 'an' : 'a'} ${t.name} ${what}.`;

export interface GameTitle {
  /** The game's name, as its messages and its help say it. */
  name: string;
  /**
   * The name in small letters and hyphens: it begins the names of the files the game writes (a save, a replay, a video),
   * and marks a save or a replay inside as this game's, so that another game's file is told apart. Changing it turns
   * away every file written before.
   */
  file: string;
  /** The same of other games whose files this one reads as its own. */
  files?: string[];
  /** The line beside the name on the title screen. */
  tagline: string;
  /** The small print at the foot of the title screen: what is history, and who made the pictures. */
  credits: string;
  /** Where it is played, for the corner of a video; empty if it has no address yet. */
  address: string;
}
