// The replays kept in the browser, the latest battles of each profile, and replays as files and as codes in bug reports.

import { UNIT_STATS } from './engine/data';
import { ruleList } from './engine/rules';
import { own } from './profiles';
import { PLANS, TASKS, WORKS, type Replay } from './replay';
import { findBattle } from '@setting/scenario/index';
import { ARENA } from './war/arena';
import { SIDES, isSide } from './engine/sides';
import { store } from './store';
import { TITLE } from '@setting/title';
import { filesOf, notOurs } from './war/title';

const KEY = 'uncivil.replays';
/** The oldest go when there are more. */
export const KEPT = 30;
const GAME = `${TITLE.file}-replay`;
const READS = filesOf(TITLE).map((f) => `${f as string}-replay`);
/** What a replay in a bug report starts with. */
const CODE = 'MU1:';

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const isInt = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v);
const ints = (v: unknown): v is number[] => Array.isArray(v) && v.every(isInt);
const isLevel = (v: unknown) => v === 'easy' || v === 'normal' || v === 'hard';

/** Whether a replay from outside is whole, and of a battle this game has. */
export function replayOk(r: unknown): r is Replay {
  if (!isObj(r) || r.v !== 1 || typeof r.battle !== 'string') return false;
  if (r.battle === ARENA ? !isObj(r.arena) || !isObj(r.arena.setup) || !isInt(r.arena.game) || r.arena.game < 0 : !findBattle(r.battle)) return false;
  const map = r.map;
  if (!Array.isArray(map) || !map.length || map.length > 15 || !map.every((row) => typeof row === 'string' && row.length === (map[0] as string).length) || !map[0].length || map[0].length > 22) return false;
  const [w, h] = [map[0].length as number, map.length];
  const on = (x: unknown, y: unknown) => isInt(x) && isInt(y) && x >= 0 && y >= 0 && x < w && y < h;
  const { ids, start, steps } = r;
  if (!Array.isArray(ids) || !ids.every((id) => typeof id === 'string') || !ints(start) || start.length % 3 || start.length / 3 > ids.length) return false;
  if (!start.every((n, i) => i % 3 !== 0 || (on(n, start[i + 1]) && start[i + 2] > 0 && start[i + 2] <= 100))) return false;
  const stepOk = (s: unknown) =>
    Array.isArray(s) && ['a', 'e', 'c', 't', 'd'].includes(s[0] as string) && ints(s[1]) && ints(s[2]) && s[2].length % 2 === 0 &&
    s[2].every((n, i) => n >= 0 && (i % 2 ? n <= 100 : n < ids.length)) &&
    (s[0] !== 'a' || (s[1].length >= 4 && s[1][0] >= 0 && s[1][0] < ids.length && on(s[1][1], s[1][2]) && s[1][3] >= 0 && s[1][3] < 4 && (s[1][4] ?? 0) <= ids.length && (s[1][6] ? s[1][6] > 0 && s[1][6] <= WORKS.length && on(s[1][7], s[1][8]) : true)));
  const unitOk = (n: unknown) => isInt(n) && n >= 0 && n < ids.length;
  const headOk = (h: unknown) =>
    Array.isArray(h) && isInt(h[0]) && isInt(h[1]) && h[1] in PLANS && typeof h[2] === 'string' && isInt(h[3]) && Array.isArray(h[4]) && h[4].every((t) => Array.isArray(t) && unitOk(t[0]) && isInt(t[1]) && t[1] in TASKS && typeof t[2] === 'string');
  const orderOk = (o: unknown) =>
    Array.isArray(o) && isInt(o[0]) && isSide(o[1]) && (o[2] === null || headOk(o[2])) && ints(o[3]) && o[3].length % 2 === 0 && o[3].every((n, i) => (i % 2 ? n === 0 || unitOk(n - 1) : unitOk(n)));
  const specOk = (u: unknown) => isObj(u) && typeof u.id === 'string' && isSide(u.side) && typeof u.type === 'string' && u.type in UNIT_STATS && typeof u.name === 'string' && typeof u.leader === 'string' && on(u.x, u.y);
  const placeOk = (o: unknown) => isObj(o) && on(o.x, o.y) && typeof o.id === 'string' && typeof o.name === 'string' && isSide(o.owner);
  const labelOk = (l: unknown) => isObj(l) && typeof l.x === 'number' && typeof l.y === 'number' && typeof l.text === 'string';
  return (
    Array.isArray(steps) && steps.length < 20000 && steps.every(stepOk) &&
    (r.orders === undefined || (Array.isArray(r.orders) && r.orders.length <= steps.length && r.orders.every(orderOk))) &&
    [...SIDES, 'hotseat', 'watch'].includes(r.mode as string) &&
    isInt(r.seed) && isInt(r.turnLimit) && isInt(r.turn) && isInt(r.when) && typeof r.build === 'string' && isLevel(r.difficulty) &&
    typeof r.annihilation === 'boolean' && Array.isArray(r.advanced) && ruleList(r.advanced).length === r.advanced.length &&
    (r.computer === undefined || isSide(r.computer)) && (r.campaign === undefined || typeof r.campaign === 'string') &&
    (r.changed === undefined || (Array.isArray(r.changed) && r.changed.every((c) => Array.isArray(c) && isInt(c[0]) && isLevel(c[1])))) &&
    (r.extra === undefined || (Array.isArray(r.extra) && r.extra.every(specOk))) &&
    (r.veterans === undefined || (isObj(r.veterans) && Object.values(r.veterans).every((n) => isInt(n)))) &&
    (r.careers === undefined || (isObj(r.careers) && Object.values(r.careers).every((c) => c === 'promoted' || c === 'relieved'))) &&
    isObj(r.fielded) && SIDES.every((s) => typeof (r.fielded as Record<string, unknown>)[s] === 'number') &&
    Array.isArray(r.objectives) && r.objectives.every(placeOk) && Array.isArray(r.labels) && r.labels.every(labelOk) &&
    (r.result === null || (isObj(r.result) && isSide(r.result.winner) && typeof r.result.reason === 'string' && typeof r.result.detail === 'string'))
  );
}

// --- kept in the browser --------------------------------------------------------

/** In the order in which they were kept. */
function read(key = own(KEY)): Replay[] {
  try {
    const v = JSON.parse(store.getItem(key) ?? '[]') as unknown;
    return Array.isArray(v) ? v.filter(replayOk) : [];
  } catch {
    return [];
  }
}

function write(list: Replay[], key = own(KEY)): boolean {
  // when the browser has no more room, the oldest make some
  for (let l = list.slice(-KEPT); l.length; l = l.slice(1)) {
    try {
      store.setItem(key, JSON.stringify(l));
      return true;
    } catch {
      /* try with fewer */
    }
  }
  try {
    store.removeItem(key);
  } catch {
    /* ignore */
  }
  return !list.length;
}

const same = (a: Replay, b: Replay) => a.when === b.when && a.seed === b.seed && a.battle === b.battle;

/** The replays of whoever is playing, the newest first. */
export const replays = (): Replay[] => read().sort((a, b) => b.when - a.when);

export const keepReplay = (r: Replay): boolean => write([...read().filter((o) => !same(o, r)), r]);

export const dropReplay = (r: Replay): boolean => write(read().filter((o) => !same(o, r)));

/** The replays from before there was a profile go with the first one. */
export function moveReplays(id: string) {
  const mine = read(KEY);
  if (mine.length) write(mine, own(KEY, id));
  write([], KEY);
}

export const wipeReplays = (id: string) => void write([], own(KEY, id));

// --- files and codes ------------------------------------------------------------

/** A name for a file about it, without what comes after the dot. */
/** What it is about: the battle, or who met in the arena and in which game of how many. */
const about = ({ battle, arena }: Replay): string => (arena ? `${battle} ${arena.setup.armies.map((a) => a.chief).join(' v ')} game ${arena.game + 1}` : battle);
export const fileName = (r: Replay): string => `${GAME}-${about(r).replace(/[^a-z0-9]+/gi, '-').slice(0, 80)}-${new Date(r.when).toISOString().slice(0, 10)}`;

export const replayFile = (r: Replay): { name: string; text: string } => ({
  name: `${fileName(r)}.json`,
  text: JSON.stringify({ game: GAME, replay: r }),
});

async function squeeze(bytes: Uint8Array<ArrayBuffer>, by: CompressionStream | DecompressionStream): Promise<Uint8Array<ArrayBuffer>> {
  return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(by)).arrayBuffer());
}

/** A replay in a few thousand letters, or null in a browser that cannot do it. */
export async function replayCode(r: Replay): Promise<string | null> {
  try {
    const b = await squeeze(new TextEncoder().encode(JSON.stringify(r)), new CompressionStream('deflate-raw'));
    return CODE + btoa(Array.from(b, (n) => String.fromCharCode(n)).join(''));
  } catch {
    return null;
  }
}

/** What a code holds. It may have been broken over lines, and have words after it that look like more of it: those are left off one by one. */
async function decode(code: string): Promise<unknown> {
  const parts = code.trim().split(/\s+/);
  for (let n = parts.length; n > 0 && n > parts.length - 40; n--) {
    try {
      return JSON.parse(new TextDecoder().decode(await squeeze(Uint8Array.from(atob(parts.slice(0, n).join('')), (c) => c.charCodeAt(0)), new DecompressionStream('deflate-raw'))));
    } catch {
      /* try with less */
    }
  }
  return null;
}

/** Read a replay file, or any text with a code in it: the replay, or what is wrong with it. */
export async function readReplay(text: string): Promise<Replay | string> {
  let v: unknown;
  try {
    const code = text.match(/MU1:([A-Za-z0-9+/=\s]+)/)?.[1];
    if (code) v = await decode(code);
    else {
      const f = JSON.parse(text) as unknown;
      if (isObj(f) && filesOf(TITLE).includes(f.game)) return 'That is a saved game, not a replay. Load it from Profile on the main menu.';
      if (isObj(f) && READS.includes(f.game as string)) v = f.replay;
    }
  } catch {
    /* not one of ours */
  }
  if (!v) return notOurs(TITLE, 'replay');
  return replayOk(v) ? v : 'That replay is damaged, or comes from a newer version of the game.';
}
