// The address that opens the arena as somebody has set it up: "/?arena=" and the setup after it. Copied from its page in the side panel, to
// come back to a setup later or to give it to somebody else, and followed by the title screen.

import { readSetup, type Setup, usualSetup } from './war/arena';

/** What comes after the game's address: what is not as usual, in letters that an address can have. */
export function arenaLink(setup: Setup): string {
  const usual = usualSetup();
  const own = Object.fromEntries((Object.keys(setup) as (keyof Setup)[]).filter((k) => JSON.stringify(setup[k]) !== JSON.stringify(usual[k])).map((k) => [k, setup[k]]));
  return `?arena=${btoa(JSON.stringify(own)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')}`;
}

/** The setup that an address asks for, or null for none. One that cannot be read, or that has something this version of the game does not, is the usual one. */
export function askedArena(search: string): Setup | null {
  const asked = new URLSearchParams(search).get('arena');
  if (asked === null) return null;
  try {
    return readSetup({ ...usualSetup(), ...(JSON.parse(atob(asked.replace(/-/g, '+').replace(/_/g, '/'))) as object) });
  } catch {
    return usualSetup();
  }
}

/** The one that the page's address asks for, once: the address loses it, as with a battle (battleLink.ts). */
export function takeAskedArena(): Setup | null {
  const setup = askedArena(location.search);
  const url = new URL(location.href);
  if (url.searchParams.has('arena')) {
    url.searchParams.delete('arena');
    history.replaceState(history.state, '', url);
  }
  return setup;
}
