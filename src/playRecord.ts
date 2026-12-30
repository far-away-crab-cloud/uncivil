// What the game tells its maker about how it is played: one record when the game is opened, one when a battle begins, one each time it is
// taken up again, and one when it ends, sent to a Google Form as the bug reports are (src/ui/bugReport.ts). It shows how many open the game,
// which battles are played, which are left unfinished, and how they end.
//
// A record carries the profile's name, a number made up once for this browser, the country that the computer's clock is set
// for, the battle and how it went, and at the end the game log and the replay. No address is looked up, and nothing the
// player typed is sent but the profile's name. The Options have a switch for it (Send play records).
// Nothing is sent from a copy run on one's own computer, nor by the browser tests.

import { getDifficulty } from './engine/difficulty';
import { shareLeft, wholePercent } from './engine/rules';
import type { GameState, WinReason } from './engine/types';
import { battleAside, currentProfile, profiles } from './profiles';
import { ZONES } from './zones';
import { SIDE, SIDES, forEvery, isSide, type Side } from './engine/sides';
import { ROOM, store, WAR } from './store';

declare const __BUILD__: string;
declare const __VERSION__: string;

/** The form, without its last part (/viewform). Empty: no record is sent. */
const FORM = 'https://docs.google.com/forms/d/e/1FAIpQLSemZ-nZHEn4pmt7GrsF0dCwa4swy9kmmmwbUOHSyG_DbNt3ew';
/** The form's questions, each named as the record's part is. The form must stay published to anyone with the link, as the bug reports' is. */
const ENTRY: Record<keyof PlayRecord, string> = {
  profile: 'entry.2076964852',
  id: 'entry.1913590510',
  country: 'entry.209776246',
  version: 'entry.212100209',
  campaign: 'entry.1272742521',
  battle: 'entry.147106338',
  side: 'entry.1105818217',
  result: 'entry.1602843994',
  details: 'entry.1918391794',
  log: 'entry.857493258',
};

/** When a record is sent: as a battle begins, when one that was left is taken up again, and when it is over or given up. */
export type RecordKind = 'start' | 'resume' | 'end';

export interface PlayRecord {
  profile: string;
  id: string;
  country: string;
  version: string;
  campaign: string;
  battle: string;
  side: string;
  /** 'opened the game' at the main menu; 'started' as a battle begins, 'resumed' with the turn when it is taken up again; at its end how it went, or that it was left. */
  result: string;
  details: string;
  log: string;
}

/** A battle, and how it is being played. */
export interface Played {
  state: GameState;
  /** Who leads: a side, 'hotseat' for two players, 'watch' for the computer on both sides. */
  mode: string;
  /** The campaign's name, if the battle is part of one. */
  campaign?: string;
  /** How it was started, in the words of the bug report: the mode, the rules and the rest. */
  how?: string;
  /** The replay as a code, to watch the battle again (src/replays.ts). */
  replay?: string | null;
}

/** What the browser says about where and what it is. */
export interface Where {
  profile: string;
  id: string;
  zone: string;
  language: string;
  browser: string;
  version: string;
}

/** A spreadsheet cell holds 50,000 characters: the log and the replay together stay under that. */
export const LOG_MAX = 45000;

let countries: Map<string, string> | null = null;

/** The country a time zone is in, as "DE Germany", or 'unknown'. A guess at where the player is: it is where their clock is set for. */
export function countryOf(zone: string): string {
  countries ??= new Map(
    ZONES.trim()
      .split('\n')
      .flatMap((line) => {
        const [code, name, zones] = line.split('|');
        return zones.split(',').map((z): [string, string] => [z, `${code} ${name}`]);
      }),
  );
  return countries.get(zone) ?? 'unknown';
}

const ID_KEY = 'uncivil.playId';

/** A number made up for this browser, the same for all its profiles: it tells two players of one name apart, and says nothing else. */
export function playId(): string {
  try {
    const kept = store.getItem(ID_KEY);
    if (kept && /^[0-9a-f]{10}$/.test(kept)) return kept;
    const id = Array.from(crypto.getRandomValues(new Uint8Array(5)), (b) => b.toString(16).padStart(2, '0')).join('');
    store.setItem(ID_KEY, id);
    return id;
  } catch {
    return 'none';
  }
}

function here(): Where {
  let zone = '';
  try {
    zone = Intl.DateTimeFormat().resolvedOptions().timeZone ?? '';
  } catch {
    // an old browser: the country stays unknown
  }
  const nav = typeof navigator === 'undefined' ? null : navigator;
  const size = typeof screen === 'undefined' ? '' : `; screen ${screen.width}x${screen.height}, window ${innerWidth}x${innerHeight}`;
  return {
    profile: currentProfile()?.name ?? '',
    id: playId(),
    zone,
    language: nav?.language ?? '',
    browser: `${nav?.userAgent ?? ''}${size}`,
    version: versionOf(ROOM, typeof __VERSION__ === 'string' ? __VERSION__ : '', typeof __BUILD__ === 'string' ? __BUILD__ : ''),
  };
}

const LED: Record<string, string> = { ...forEvery((s) => SIDE[s].name), hotseat: 'two players', watch: 'watching' };
const ENDED: Record<WinReason, string> = { objective: 'objective taken', turnLimit: 'time ran out', rout: 'an army broke', annihilation: 'an army wiped out', lesson: 'lesson done' };

/** How the battle went, from the side of whoever led one army against the computer. */
function resultOf({ state, mode }: Played): string {
  const turn = `turn ${state.turn} of ${state.scenario.turnLimit}`;
  const crab = state.crabbed ? ', with a crab' : '';
  if (!state.result) return `left on ${turn}${crab}`;
  const { winner, reason } = state.result;
  const who = isSide(mode) ? (winner === mode ? 'won' : 'lost') : `${LED[winner]} won`;
  return `${who}: ${ENDED[reason]}, ${turn}${crab}`;
}

/** The end of the log, with the replay in front of it, as much as a spreadsheet cell holds. */
function logOf({ state, replay }: Played): string {
  const code = replay && replay.length < LOG_MAX - 5000 ? `Replay: ${replay}\n\n` : '';
  const room = LOG_MAX - code.length;
  const lines = [...state.log];
  let size = lines.reduce((n, l) => n + l.length + 1, 0);
  let cut = 0;
  while (size > room - 60 && lines.length > 1) {
    size -= lines.shift()!.length + 1;
    cut++;
  }
  return `${code}${cut ? `(the first ${cut} lines of the log are left out)\n` : ''}${lines.join('\n')}`.slice(0, LOG_MAX);
}

/** The record of a battle that has begun, or of one that is over or given up. */
export function playRecord(kind: RecordKind, played: Played, where: Where = here()): PlayRecord {
  const { state, mode, campaign = '', how = '' } = played;
  const { scenario } = state;
  const left = (side: Side) => wholePercent(shareLeft(state, side));
  const details = [
    `Started as: ${how || mode}`,
    `Difficulty: ${getDifficulty()}`,
    `Turn: ${state.turn} of ${scenario.turnLimit}`,
    `Left: ${SIDES.map((s) => `${SIDE[s].name} ${left(s)}%`).join(', ')}`,
    `Objectives: ${state.objectives.map((o) => `${o.name} held by ${o.owner} (${o.capturePoints}/20)`).join('; ') || 'none'}`,
    `Time zone: ${where.zone || 'unknown'}; language: ${where.language || 'unknown'}`,
    `Browser: ${where.browser}`,
  ].join('\n');
  return {
    profile: where.profile || '(no profile)',
    id: where.id,
    country: countryOf(where.zone),
    version: where.version,
    campaign,
    battle: `${scenario.title} (${scenario.id})`,
    side: LED[mode] ?? mode,
    result: kind === 'end' ? resultOf(played) : kind === 'resume' ? `resumed on turn ${state.turn} of ${scenario.turnLimit}` : 'started',
    details,
    log: kind === 'end' ? logOf(played) : '',
  };
}

/** Whether a build in this room is a published game: the released one, which has no room, or another war's, whose room is its folder. A build for trying out (/next/) has a room of another name. */
export const published = (room: string, war: string): boolean => !room || room === war;

/** The version as a record gives it: another war's begins with its folder, so that the rows of two wars can be told apart. */
export const versionOf = (room: string, version: string, build: string): string => `${room} ${version} ${build}`.trim();

/** Whether records go out from here: from the game as it is published, with a form to send them to. */
export function recordsGoOut(): boolean {
  if (!FORM || Object.values(ENTRY).some((e) => !e)) return false;
  if (typeof navigator === 'undefined' || navigator.webdriver) return false; // the browser tests
  if (typeof location === 'undefined' || /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) || location.protocol === 'file:') return false; // a copy on one's own computer
  if (!published(ROOM, WAR)) return false; // a build for trying out, not a published game
  return true;
}

/** Post a record, if the player lets the game and it is the published game. It never waits, and a failure is nobody's trouble. */
function post(make: () => PlayRecord, allowed: boolean, keepalive: boolean): void {
  if (!allowed || !recordsGoOut()) return;
  try {
    const record = make();
    const body = new URLSearchParams();
    for (const key of Object.keys(ENTRY) as (keyof PlayRecord)[]) body.set(ENTRY[key], record[key]);
    // Google Forms takes a plain form post; the answer cannot be read from here.
    void fetch(`${FORM}/formResponse`, { method: 'POST', mode: 'no-cors', body, keepalive }).catch(() => {});
  } catch {
    // never in the way of the game
  }
}

/** Send the record of a battle. A short one still goes out if the page is being closed; the long one of its end is over the limit for that. */
export function sendPlayRecord(kind: RecordKind, played: Played, allowed: boolean): void {
  post(() => playRecord(kind, played), allowed, kind !== 'end');
}

/** The record that the game was opened: who, where and with what, and no battle. */
export function visitRecord(where: Where = here()): PlayRecord {
  let waiting = false;
  let count = 0;
  try {
    waiting = !!battleAside();
    count = profiles().length;
  } catch {
    // unknown, then
  }
  const details = [
    `Difficulty: ${getDifficulty()}`,
    `Profiles in this browser: ${count}`,
    `A battle waits to be resumed: ${waiting ? 'yes' : 'no'}`,
    `Time zone: ${where.zone || 'unknown'}; language: ${where.language || 'unknown'}`,
    `Browser: ${where.browser}`,
  ].join('\n');
  return { profile: where.profile || '(no profile)', id: where.id, country: countryOf(where.zone), version: where.version, campaign: '', battle: '', side: '', result: 'opened the game', details, log: '' };
}

let visited = false;

/** Send that record: once each time the page is loaded, when the main menu first shows. */
export function sendVisit(allowed: boolean): void {
  if (visited) return;
  visited = true;
  post(() => visitRecord(), allowed, true);
}
