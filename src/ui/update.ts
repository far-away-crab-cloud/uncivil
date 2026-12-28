// Keeps players on the newest version. GitHub Pages lets a browser use its copy of the page for ten minutes
// without asking, and a tab can stay open for days. So the build writes the commit it was made from into
// version.json, and the game asks for that file, past every cache, and compares.

import { COMMIT } from './bugReport';
import { session } from '../store';

/** The version this tab has already reloaded for, so that it never reloads twice for the same one. */
const TRIED_KEY = 'uncivil.updateTried';
/** Don't hold up the start of the game longer than this for an answer. */
const PATIENCE = 1500;
/** Ask again at most this often, when the player comes back to the main menu or to the tab. */
const EVERY = 5 * 60_000;

let newest: string | null = null;
let asked = 0;

/** Only the live site has a version to compare: not the dev server, a local build or the single-file one. */
const live = () => /^[0-9a-f]{7}$/.test(COMMIT) && location.protocol.startsWith('http');

async function ask(): Promise<boolean> {
  if (!live()) return false;
  asked = Date.now();
  try {
    const r = await fetch(`version.json?t=${asked}`, { cache: 'no-store' });
    const commit = r.ok ? ((await r.json()) as { commit?: unknown }).commit : null;
    newest = typeof commit === 'string' && commit !== COMMIT ? commit : null;
  } catch {
    // offline, or the file is missing: play on with what there is
  }
  return newest !== null;
}

/** The word in the address that names the version asked for. */
const ASKED = 'v';

/**
 * The page's address with the version asked for in it. The site's servers keep a copy of the page for ten minutes after a
 * new one is out, and hand it to anyone who asks for the same address: an address they have not seen gets the new page.
 */
export function freshAddress(href: string, version: string): string {
  const to = new URL(href);
  to.searchParams.set(ASKED, version);
  return to.href;
}

/** The address without that word, as the player should see it and keep it. */
export function plainAddress(href: string): string {
  const to = new URL(href);
  to.searchParams.delete(ASKED);
  return to.href;
}

/** Fetch the page anew, past the browser's copy of it and the servers', and start over. */
export async function getNewVersion(): Promise<void> {
  const to = freshAddress(location.href, newest ?? String(Date.now()));
  try {
    await fetch(to, { cache: 'reload' });
  } catch {
    // the page is asked for again below
  }
  location.replace(to);
}

/**
 * Before the game starts, when there is nothing to lose: if there is a newer version, load it.
 * True if the page is about to be reloaded, so the game should not start.
 */
export async function updateAtStart(): Promise<boolean> {
  // the address is plain again once the new page has come
  if (location.search.includes(`${ASKED}=`)) history.replaceState(history.state, '', plainAddress(location.href));
  const newer = await Promise.race([ask(), new Promise<boolean>((done) => setTimeout(() => done(false), PATIENCE))]);
  if (!newer || !newest) return false;
  try {
    if (session.getItem(TRIED_KEY) === newest) return false; // it did not help: the main menu still offers it
    session.setItem(TRIED_KEY, newest);
  } catch {
    return false; // without a memory it could reload forever
  }
  void getNewVersion();
  return true;
}

/** Whether a newer version is known to be out. */
export const updateReady = (): boolean => newest !== null;

/** While the main menu is open: `f` is called when a newer version turns up. Returns a function that stops it. */
export function watchUpdates(f: () => void): () => void {
  let on = true;
  const check = () => {
    if (document.hidden || newest || Date.now() - asked < EVERY) return;
    void ask().then((newer) => newer && on && f());
  };
  check();
  const timer = setInterval(check, 60_000);
  document.addEventListener('visibilitychange', check);
  return () => {
    on = false;
    clearInterval(timer);
    document.removeEventListener('visibilitychange', check);
  };
}
