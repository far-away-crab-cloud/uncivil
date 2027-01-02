// The address of a screen of the game: "/?show=units&era=crusades&side=ayyubid&open=mounted-bowmen". While one of these screens is open its
// address stands in the browser, so whoever wants to share it copies that; the title screen follows it (README.md, Links into the game).

import { erasOfTune, tunesIn } from './audio/allTunes';
import { slug } from './battleLink';
import { UNIT_STATS } from './engine/data';
import { STRATEGIES } from './engine/strategies';
import type { UnitType } from './engine/types';
import { notOffered } from '@setting/scenario/openPlans';
import { everyone } from '@setting/scenario/people';
import { everyPlace } from '@setting/scenario/places';
import { PLANS } from '@setting/scenario/plans';
import { eraOf, ERAS, eraShown, livedIn, showEra, sidesOf } from './war/eras';
import { FORMATIONS } from './war/arena';
import { fielded } from './war/fielded';

/** The screens that have an address, as it names them, and the scene of each. */
export const SCREENS = {
  people: 'people', units: 'units', places: 'places', strategies: 'strategies', music: 'music', sounds: 'sounds', armies: 'formations', news: 'newspapers', campaigns: 'campaigns',
} as const;
export type Screen = keyof typeof SCREENS;

/** What a screen shows: `side` is the name of a tab, and `open` the id of the one thing that is open or chosen. An era of null is all of them. */
export interface Shown {
  era?: string | null;
  side?: string | null;
  open?: string | null;
}

/** A formation among the strategies, of which one may have the same id. */
export const formationId = (id: string): string => `formation-${id}`;

/** What can be open on each screen, by id: the name it has in an address, and the eras it belongs to. */
const THINGS: Record<Screen, () => { id: string; name: string; eras: () => readonly string[] }[]> = {
  people: () => everyone().map((p) => ({ id: p.character.id, name: p.character.name, eras: () => ERAS.filter((e) => livedIn(e.id, p)).map((e) => e.id) })),
  units: () => (Object.keys(UNIT_STATS) as UnitType[]).map((id) => ({ id, name: UNIT_STATS[id].label, eras: () => ERAS.filter((e) => fielded(e.id).has(id)).map((e) => e.id) })),
  places: () => everyPlace().map((p) => ({ id: p.id, name: p.name, eras: () => p.battles.flatMap((b) => eraOf(b.id) ?? []) })),
  // (the formations are on a tab of the same screen)
  strategies: () => [...STRATEGIES, ...Object.entries(FORMATIONS).map(([id, f]) => ({ id: formationId(id), name: f.name }))].map((s) => ({ id: s.id, name: s.name, eras: () => [] })),
  music: () => tunesIn(null).map((t) => ({ id: t.id, name: t.title, eras: () => erasOfTune(t.id) })),
  campaigns: () => PLANS.filter((p) => !notOffered(p.id)).map((p) => ({ id: p.id, name: p.name, eras: () => [] })),
  sounds: () => [],
  armies: () => [],
  news: () => [],
};

/** What comes after the game's address to open it on a screen. A name that two things share is written as the id. */
export function screenLink(screen: Screen, { era, side, open }: Shown = {}): string {
  const to = new URLSearchParams({ show: screen });
  if (era !== undefined && ERAS.length && screen !== 'strategies' && screen !== 'campaigns') to.set('era', era ?? 'all');
  if (side) to.set('side', slug(side));
  if (open) {
    const all = THINGS[screen]();
    const name = slug(all.find((x) => x.id === open)?.name ?? open);
    to.set('open', all.filter((x) => slug(x.name) === name || x.id === name).length === 1 ? name : open);
  }
  return `?${to}`;
}

/** The screen that an address asks for, or null for none, or one that the game does not have. What it does not know about the rest is left out. `search` is the part of the address from the question mark. */
export function askedScreen(search: string): ({ screen: Screen } & Shown) | null {
  const asked = new URLSearchParams(search);
  const get = (name: string) => asked.get(name)?.trim().toLowerCase() ?? '';
  const screen = get('show') as Screen;
  if (!Object.hasOwn(SCREENS, screen)) return null;
  const all = get('open') ? THINGS[screen]() : [];
  const thing = all.find((x) => x.id.toLowerCase() === get('open')) ?? all.find((x) => slug(x.name) === get('open'));
  const wanted = get('era');
  const named = ERAS.find((e) => e.id === wanted || slug(e.short) === wanted)?.id;
  // without an era, it is that of what is to be open, or the first that has the side
  const side = get('side') && slug(get('side'));
  const era = wanted === 'all' ? null : (named ?? thing?.eras()[0] ?? (side ? ERAS.find((e) => sidesOf(e.id).some((s) => slug(s) === side))?.id : undefined));
  return { screen, ...(era === undefined ? {} : { era }), ...(side ? { side } : {}), ...(thing ? { open: thing.id } : {}) };
}

let waiting: ({ screen: Screen } & Shown) | null = null;

/** The scene that the page's address asks for, with its era picked. That scene then takes the rest (`takeShown`). */
export function takeAskedScreen(): string | null {
  waiting = askedScreen(location.search);
  if (!waiting) return null;
  if (waiting.era !== undefined) showEra(waiting.era);
  return SCREENS[waiting.screen];
}

/** What the address asked this screen to show, once: whoever comes back to it finds it as they left it. */
export function takeShown(screen: Screen): Shown | null {
  const mine = waiting?.screen === screen ? waiting : null;
  waiting = null;
  return mine;
}

/** For a screen that is about to start again, as when a phone is turned: what it shows now is what it takes next. */
export function keepShown(screen: Screen, { side, open }: Shown): void {
  waiting = { screen, side: side && slug(side), open };
}

const PARTS = ['show', 'era', 'side', 'open'];
function put(search: string) {
  const url = new URL(location.href);
  for (const p of PARTS) url.searchParams.delete(p);
  for (const [k, v] of new URLSearchParams(search)) url.searchParams.set(k, v);
  if (url.href === location.href) return;
  try {
    history.replaceState(history.state, '', url);
  } catch {
    // a browser allows only so many changes a minute: the next one puts it right
  }
}

/** Keeps the browser's address that of what this screen shows, until the player leaves it. */
export function tellAddress(scene: { events: { once(event: string, fn: () => void): unknown } }, screen: Screen, shown: () => Omit<Shown, 'era'> = () => ({})): () => void {
  const tell = () => put(screenLink(screen, { era: eraShown(), ...shown() }));
  scene.events.once('shutdown', () => put(''));
  tell();
  return tell;
}
