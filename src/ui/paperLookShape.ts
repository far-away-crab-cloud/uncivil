// What a war says about how its news looks and is called (`<war>/src/ui/paperLook.ts`): a newspaper in one, a scroll in another.

export interface PaperLook {
  /** What it is written on: a sheet of old newsprint, folded once, with more pages behind it, or a scroll of papyrus between two rods. */
  sheet: 'newsprint' | 'scroll';
  /** At the head of every page. */
  name: string;
  /** At the right of the line under the name, where a page has no banner. May be empty. */
  edition: string;
  /** Its screen in the Archives, on the button and at the head of the screen, and what pointing at the button says. */
  shelf: string;
  shelfHint: string;
  /** In a sentence that lists what the Archives hold: "the music and the newspapers of the game". */
  many: string;
  /** When nothing fits what was typed in the search. */
  none: string;
  /** The button of a campaign's map that shows them again. */
  said: string;
  /** The button that closes one that was opened from its screen. */
  back: string;
  /** Under a campaign's list of battles. */
  readOne: string;
}
