// How the sheets of an Army style are laid out (@setting/ui/armySets). A game of one war has a single sheet for each style; one of
// more eras has a sheet for the soldiers of each, and an era need not have every style.

export interface SetSheet {
  /** Tells its pictures from those of another era; empty where there is only one. */
  of: string;
  /** The styles it has. A soldier of a people whose sheet has not the chosen one is shown in the first. */
  sets: readonly string[];
  /** The styles that are no set, and that its soldiers have nevertheless: the figures a game began with, and counters. */
  others?: readonly string[];
  /** Whose soldiers it has, from the top. */
  peoples: readonly string[];
  /** Those of them who are drawn facing left, as their side does on the map (FACES_LEFT in the era's build_art.py). */
  left?: readonly string[];
  /** How many kinds across, and which one a unit is; `pick` is a number that is always the same for a unit. */
  columns: number;
  column: (type: never, pick?: number) => number;
}
