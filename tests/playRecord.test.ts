import { afterEach, expect, test, vi } from 'vitest';
import { createGame } from '../src/engine/rules';
import { published, versionOf } from '../src/playRecord';
import { countryOf, LOG_MAX, playId, playRecord, sendPlayRecord, sendVisit, visitRecord, type Played, type Where } from '../src/playRecord';
import { BATTLES } from '@setting/scenario/index';
import { getPlayRecords, reloadOptions, setPlayRecords } from '../src/ui/settings';

const where: Where = { profile: 'Sam', id: '0123456789', zone: 'Europe/Berlin', language: 'de-DE', browser: 'a browser', version: '1.2.3 abc' };
const battle = (mode = 'union'): Played => ({ state: createGame(BATTLES.find((b) => b.id === 'bull-run-1861')!, 1), mode, campaign: 'Army of the Potomac I', how: `${mode} campaign` });

afterEach(() => {
  vi.unstubAllGlobals();
  setPlayRecords(true);
});

test('a time zone names its country, an old name for a zone too, and anything else is unknown', () => {
  expect(countryOf('Europe/Berlin')).toBe('DE Germany');
  expect(countryOf('America/Chicago')).toBe('US United States');
  expect(countryOf('Asia/Calcutta')).toBe(countryOf('Asia/Kolkata'));
  expect(countryOf('Asia/Kolkata')).toBe('IN India');
  expect(countryOf('UTC')).toBe('unknown');
  expect(countryOf('')).toBe('unknown');
});

test('the number made up for a browser stays the same', () => {
  const id = playId();
  expect(id).toMatch(/^[0-9a-f]{10}$/);
  expect(playId()).toBe(id);
});

test('the record of a battle that begins says who plays what, and has no log', () => {
  const r = playRecord('start', battle(), where);
  expect(r).toMatchObject({ profile: 'Sam', id: '0123456789', country: 'DE Germany', version: '1.2.3 abc', campaign: 'Army of the Potomac I', battle: 'First Bull Run (bull-run-1861)', side: 'Union', result: 'started', log: '' });
  expect(r.details).toContain('Started as: union campaign');
  expect(r.details).toContain('Turn: 1 of 14');
  expect(r.details).toContain('Henry House Hill held by confederate (20/20)');
  expect(r.details).toContain('Time zone: Europe/Berlin; language: de-DE');
  expect(playRecord('start', battle(), { ...where, profile: '' }).profile).toBe('(no profile)');
});

test('the record of a battle taken up again says on which turn, and has no log', () => {
  const played = battle();
  played.state.turn = 6;
  expect(playRecord('resume', played, where)).toMatchObject({ battle: 'First Bull Run (bull-run-1861)', side: 'Union', result: 'resumed on turn 6 of 14', log: '' });
});

test('the record of its end says how it went for whoever led an army, or that it was left', () => {
  const played = battle('confederate');
  played.state.turn = 9;
  expect(playRecord('end', played, where).result).toBe('left on turn 9 of 14');
  played.state.result = { winner: 'union', reason: 'objective', detail: '' };
  expect(playRecord('end', played, where).result).toBe('lost: objective taken, turn 9 of 14');
  expect(playRecord('end', { ...played, mode: 'union' }, where).result).toBe('won: objective taken, turn 9 of 14');
  expect(playRecord('end', { ...played, mode: 'watch' }, where)).toMatchObject({ side: 'watching', result: 'Union won: objective taken, turn 9 of 14' });
  played.state.crabbed = true;
  expect(playRecord('end', played, where).result).toBe('lost: objective taken, turn 9 of 14, with a crab');
});

test('the log fits a spreadsheet cell: the replay first, then the end of the log', () => {
  const played = battle();
  played.state.log = ['one', 'two', 'three'];
  expect(playRecord('end', played, where).log).toBe('one\ntwo\nthree');
  expect(playRecord('end', { ...played, replay: 'CODE' }, where).log).toBe('Replay: CODE\n\none\ntwo\nthree');
  played.state.log = Array.from({ length: 3000 }, (_, i) => `line ${i}: a unit moved somewhere and fired at something`);
  const { log } = playRecord('end', { ...played, replay: 'x'.repeat(20000) }, where);
  expect(log.length).toBeLessThanOrEqual(LOG_MAX);
  expect(log.startsWith(`Replay: ${'x'.repeat(20000)}\n\n(the first `)).toBe(true);
  expect(log.endsWith('line 2999: a unit moved somewhere and fired at something')).toBe(true);
  // a replay too long for the cell is left out, and the log has the room
  expect(playRecord('end', { ...played, replay: 'x'.repeat(LOG_MAX) }, where).log.startsWith('(the first ')).toBe(true);
});

function online(host = 'uncivil.zaptillion.net', webdriver = false) {
  const sent = vi.fn((_url: string, _init: { method: string; mode: string; body: URLSearchParams; keepalive: boolean }) => Promise.resolve(new Response()));
  vi.stubGlobal('fetch', sent);
  vi.stubGlobal('navigator', { webdriver, language: 'en-GB', userAgent: 'a browser' });
  vi.stubGlobal('location', { hostname: host, protocol: 'https:' });
  return sent;
}

test('a record goes to the form from the published game, every part of it under a question of its own', () => {
  const sent = online();
  sendPlayRecord('start', battle(), true);
  expect(sent).toHaveBeenCalledTimes(1);
  const [url, init] = sent.mock.calls[0];
  expect(url).toMatch(/^https:\/\/docs\.google\.com\/forms\/d\/e\/[\w-]+\/formResponse$/);
  expect(init).toMatchObject({ method: 'POST', mode: 'no-cors', keepalive: true });
  const fields = [...init.body.entries()];
  expect(fields).toHaveLength(10);
  expect(new Set(fields.map(([name]) => name)).size).toBe(10);
  expect(fields.every(([name]) => /^entry\.\d+$/.test(name))).toBe(true);
  expect(fields.map(([, value]) => value)).toContain('First Bull Run (bull-run-1861)');
  // the long record of the end is not kept alive past the page: browsers refuse that over 64 KB
  sendPlayRecord('end', battle(), true);
  expect(sent.mock.calls[1][1].keepalive).toBe(false);
  sendPlayRecord('resume', battle(), true);
  expect(sent.mock.calls[2][1].keepalive).toBe(true);
});

test('nothing is sent when the player has turned it off, from a copy on one\'s own computer, or by the browser tests', () => {
  let sent = online();
  sendPlayRecord('start', battle(), false);
  expect(sent).not.toHaveBeenCalled();
  for (const host of ['localhost', '127.0.0.1', '[::1]']) {
    sent = online(host);
    sendPlayRecord('start', battle(), true);
    expect(sent).not.toHaveBeenCalled();
  }
  sent = online('uncivil.zaptillion.net', true);
  sendPlayRecord('start', battle(), true);
  expect(sent).not.toHaveBeenCalled();
});

test('a failure to send is nobody\'s trouble', () => {
  online();
  vi.stubGlobal('fetch', () => Promise.reject(new Error('offline')));
  expect(() => sendPlayRecord('start', battle(), true)).not.toThrow();
  vi.stubGlobal('fetch', () => {
    throw new Error('no fetch');
  });
  expect(() => sendPlayRecord('start', battle(), true)).not.toThrow();
});

test('opening the game sends one record, without a battle, however often the main menu is shown', () => {
  expect(visitRecord(where)).toMatchObject({ profile: 'Sam', id: '0123456789', country: 'DE Germany', campaign: '', battle: '', side: '', result: 'opened the game', log: '' });
  expect(visitRecord(where).details).toContain('A battle waits to be resumed: no');
  const sent = online();
  sendVisit(true);
  sendVisit(true);
  expect(sent).toHaveBeenCalledTimes(1);
  expect([...sent.mock.calls[0][1].body.values()]).toContain('opened the game');
});

test('sending is on until the player turns it off, and that is remembered', () => {
  expect(getPlayRecords()).toBe(true);
  setPlayRecords(false);
  reloadOptions();
  expect(getPlayRecords()).toBe(false);
});

test('the released game and another war\'s published game do, a build for trying out does not', () => {
  expect(published('', 'uncivil')).toBe(true);
  expect(published('macedon', 'macedon')).toBe(true);
  expect(published('uncivil-next', 'uncivil')).toBe(false);
  expect(published('macedon-next', 'macedon')).toBe(false);
});

test('another war\'s rows begin with its name', () => {
  expect(versionOf('', '1.1.4', 'abc1234 2026-12-28')).toBe('1.1.4 abc1234 2026-12-28');
  expect(versionOf('macedon', '1.1.4', 'abc1234 2026-12-28')).toBe('macedon 1.1.4 abc1234 2026-12-28');
});
