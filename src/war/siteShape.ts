// What a war says about itself on the plain pages of the site, which search engines read. The pages are made by scripts/site.ts
// from the war's own data; the sentences that are about the war and not about a battle, a person or a place are here.
// Each war has its own in site.ts of its tree.

import type { Style } from '../audio/tune';
import type { Scenario, Side } from '../engine/types';

/** How many there are of something on a page, for the sentences that count. */
export interface SiteCount {
  all: number;
  /** For each side, and those of neither. */
  of: Record<Side | 'neutral', number>;
}

/** What a page is called in a search and what it opens with. `intro` is HTML; `{top}` in it is the way to the top of the pages. */
export interface PageWords {
  title: string;
  description: string;
  intro: string;
}

export interface SideOnSite {
  /** The folder of its commanders' page, under commanders/. */
  folder: string;
  /** In the line that says where the page is: the name of the side, as a rule. */
  short: string;
  /** Over its commanders. */
  heading: string;
  /** Said of a person under their portrait, for those who cannot see it, or nothing where a side was of several peoples. */
  label?: string;
  page: (n: number, few: string) => PageWords;
}

/** What the pages say about one war: where its files are, and whatever is on the page of a battle or a side. */
export type WarOnSite = Pick<SiteWords, 'tree' | 'year' | 'as' | 'sides' | 'unitRows' | 'players' | 'battle'> & {
  /** Over its part of a page that has several wars: the units, the places, the music. */
  heading?: string;
};

export interface SiteWords {
  /** In a game of several wars, each of them, the oldest first. The site as a whole is about all of them. */
  wars?: readonly WarOnSite[];
  name: string;
  /** Where the pages are. The address of every page begins with it. */
  site: string;
  /** The address of the website they are part of, for search engines. */
  website: string;
  /** The folder of the war's tree in the repository. */
  tree: string;
  /** The battle whose map is pictured under the game. */
  shown: string;
  /** The year of a battle's date, as the page titles say it. */
  year: RegExp;
  /** How a battle's page says whom you lead, after "as". */
  as: (b: Scenario, side: Side) => string;
  /** What the pages end with. HTML, with `{top}`. */
  footer: string;
  sides: Record<Side, SideOnSite>;
  /** The commanders of both sides. */
  people: (n: SiteCount) => PageWords;
  places: (n: number, first: string, last: string) => PageWords;
  units: (kinds: string[]) => PageWords;
  /** The last line of the page of the units, or nothing. */
  unitsEnd: string;
  /** The rows of the sheet of unit pictures (units/sets/giants.png) that each side has. */
  unitRows: number;
  /** Who plays the tunes of each style, as a sentence. */
  players: Partial<Record<Style, string>>;
  /** The page of the tunes that can be heard there. */
  music: (n: number) => PageWords;
  battles: (n: number, first: Scenario, last: Scenario, years: [string, string]) => PageWords;
  /** On a battle's page. */
  battle: {
    /** What is on the picture of its map: the units of the two sides. */
    onMap: (b: Scenario) => string;
    /** What a unit on the map stands for. */
    units: string;
    /** After what really happened. */
    afterward: string;
  };
  /** The words for the picture under the game. */
  homePicture: (fought: string) => string;
  /**
   * How to play. `part` is this war's part of RULES.md, or in a game of several wars each one's. `chapters` says what goes before it on the page: all the chapters that both games
   * share, or only the one of what some units alone can do, with a line about the rest.
   */
  rules: PageWords & { steps: string[]; tutorial: string; part: string | readonly string[]; chapters: 'all' | { heading: string; intro: string } };
  /** What changed in each version, for the war that the versions are counted by. */
  changes?: (latest: string) => PageWords;
  /** The page for a wrong address, which the whole website has one of: `description` and nothing for a war in a folder of it. */
  lost?: string;
}
