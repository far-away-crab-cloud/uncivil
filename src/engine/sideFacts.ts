// What a war says of each of its two sides (@setting/sides): how it is spoken of and how it is marked.

/** How a side is spoken of and marked. Its shape and its letter are there so that the two are never told apart by color alone. */
export interface SideFacts {
  /** Before a noun, and alone on a button, a tab or a table. */
  name: string;
  /** Inside a sentence, as the one who acts, with its article. */
  they: string;
  /** Whether `they` are many, and so take "have". */
  many: boolean;
  /** As the owner. */
  theirs: string;
  /** At the head of a short line, where there is little room. */
  heads: string;
  /** What it fights for, and what wins or loses a campaign. Written here without "the". */
  cause: string;
  /** Its name where there is the least room. */
  brief: string;
  /** Its letter, for those who have the letters on in the options. */
  letter: string;
  /** What stands on a tab or a button for the side of every battle of the war at once, where the same side is not the same people in all of them. Left out, its name. */
  tab?: string;
  /** Whose soldiers, flag and victory picture a battle has for this side, where they are not the war's own (SET_PEOPLES in ui/armySets.ts): src/war/peoples.ts. */
  people?: string;
  /** Its mark is a square. If not, it is round. */
  square: boolean;
  /** Its buttons and nameplates (the looks of src/ui/widgets.ts). */
  look: 'blue' | 'red';
  /** Its soldiers face left on the board and in the lists: the other side's face right. */
  facesLeft: boolean;
  /** Where its newspapers are read. */
  home: string;
  /** The pale ground under one of its units in a list. */
  pale: number;
  /** Its ink for a line of lettering on paper, and on the dark panel. */
  ink: string;
  inkOnDark: string;
  /** The same on the bar over the board, where the turn is told. */
  inkOnBar: string;
  /** On the map of the war: a battle it won, and the name of its capital. */
  onMap: number;
  inkOnMap: string;
}
