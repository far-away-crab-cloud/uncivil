// The address that opens the game on one battle: "/?battle=gettysburg". The pages of the site send their readers to the
// game with it (scripts/site.ts), and the title screen follows it to Select battle.

import { battleOffered } from '@setting/scenario/campaigns';
import { BATTLES } from '@setting/scenario/index';

/** "Gaines's Mill" as "gaines-mill", for an address. */
export const slug = (title: string): string =>
  title.toLowerCase().replace(/s['’]s\b/g, 's').replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** What comes after the game's address to open it on a battle. */
export const battleLink = (title: string): string => `?battle=${slug(title)}`;

/**
 * The id of the battle that an address asks for, by the name in its page's address or by its id. Null for none, for one
 * that the game does not have, and for one that is put away for now. `search` is the part of the address from the question mark.
 */
export function askedBattle(search: string): string | null {
  const asked = new URLSearchParams(search).get('battle')?.trim().toLowerCase();
  if (!asked) return null;
  const battle = BATTLES.find((b) => b.id === asked || slug(b.title) === asked);
  return battle && battleOffered(battle.id) ? battle.id : null;
}

/** The battle that the page's address asks for, once: the address loses it, so that neither the way back to the menu nor loading the page again opens the battle a second time. */
export function takeAskedBattle(): string | null {
  const id = askedBattle(location.search);
  const url = new URL(location.href);
  if (url.searchParams.has('battle')) {
    url.searchParams.delete('battle');
    history.replaceState(history.state, '', url);
  }
  return id;
}
