// Austerlitz, and what every battle of Napoleon's wars has to have: a map that fits, units on ground they can stand on, somebody over each of
// them, pictures for everybody, and a computer that can fight it to its end from both sides.

import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { nextAIAction } from '@core/engine/ai';
import { performAction } from '@core/engine/actions';
import { tempted, TEMPTING } from '@core/engine/belief';
import { TERRAIN } from '@core/engine/data';
import { ADVANCED_RULES, createGame, endTurn, getUnit, holdsAll, parseMap, STANDARD_RULES } from '@core/engine/rules';
import { enterEra } from '@core/engine/sides';
import type { Scenario } from '@core/engine/types';
import { parseAbc } from '@core/audio/abc';
import { everyUnit } from '@core/war/command';
import { linksIn } from '@core/war/placeNames';
import { tryBattle } from '../../tests/playOut';
import * as tunes from '../src/audio/tunes';
import { crabPerformance } from '../src/audio/crabTune';
import { AUSTERLITZ } from '../src/scenario/austerlitz';
import { COMMANDS } from '../src/scenario/chains';
import { BATTLES, CAMPAIGN_STORY } from '../src/scenario/index';
import { QUALITY } from '../src/scenario/knownBrigades';
import { MANNERS } from '../src/scenario/manners';
import { MEN_IN } from '../src/scenario/menCounts';
import { GOALS } from '../src/scenario/medalGoals';
import { PAPERS } from '../src/scenario/papers';
import { PAPER_FILES } from '../src/scenario/paperFiles';
import { everyone } from '../src/scenario/people';
import { everyPlace, faceOf } from '../src/scenario/places';
import { REAL } from '../src/scenario/realLosses';
import { STORIES } from '../src/scenario/stories';
import { BATTLE_PLACES } from '../src/scenario/where';
import { PEOPLES, SET_SHEET } from '../src/ui/armySets';
import { SHEETS } from '../src/ui/portraitSheets';
import { HITS, UNIT_STATS, type UnitType } from '../src/units';

const all = (sc: Scenario) => [...sc.units, ...sc.reinforcements.flatMap((r) => r.units)];
/** What is said in an event, where it does not depend on the battle. */
const said = (e: Scenario['events'][number]) => (typeof e.lines === 'function' ? [] : e.lines);
const twice = (list: string[]) => list.filter((v, i) => list.indexOf(v) !== i);
const rules = { usual: [...STANDARD_RULES], 'every rule': ADVANCED_RULES.map((r) => r.id) };

describe.each(BATTLES.map((b) => [b.title, b] as const))('%s', (_, sc) => {
  it('has a map that fits the board, with every unit on a tile of its own that it can stand on', () => {
    const ground = parseMap(sc);
    expect([sc.width <= 22, sc.height <= 15]).toEqual([true, true]);
    expect(twice(sc.units.map((u) => `${u.x},${u.y}`))).toEqual([]);
    expect(all(sc).filter((u) => !isFinite(TERRAIN[ground[u.y][u.x]].cost[u.type])).map((u) => u.id)).toEqual([]);
    for (const o of sc.objectives) expect('*W', o.name).toContain(sc.map[o.y][o.x]);
  });

  it('knows everybody and everything it names', () => {
    const ids = all(sc).map((u) => u.id);
    expect(twice([...ids, ...sc.events.map((e) => e.id), ...sc.characters.map((c) => c.id)])).toEqual([]);
    expect([...ids].sort()).toEqual(COMMANDS[sc.id].flatMap(everyUnit).sort());
    expect(sc.characters.flatMap((c) => c.units ?? []).filter((u) => !ids.includes(u))).toEqual([]);
    expect(Object.keys(MEN_IN[sc.id] ? Object.fromEntries(MEN_IN[sc.id]) : {}).sort()).toEqual([...ids].sort());
    const faces = SHEETS.flatMap((s) => s.who);
    const speak = [...sc.events.flatMap(said), ...([sc.outro.france, sc.outro.allies].flatMap((o) => (typeof o === "function" ? [] : o)))];
    for (const l of speak) for (const who of [l.speaker, l.to].filter(Boolean)) expect(sc.characters.map((c) => c.id), who).toContain(who);
    for (const l of speak) for (const u of l.units ?? []) expect(ids).toContain(u);
    for (const c of sc.characters.filter((x) => x.side !== 'neutral')) expect(faces, c.id).toContain(c.id);
    for (const known of Object.keys(QUALITY)) expect(BATTLES.flatMap(all).map((u) => `${u.side}:${u.name}`), known).toContain(known);
  });

  it('has what is told before it, after it and about it', () => {
    for (const has of [CAMPAIGN_STORY, GOALS, PAPERS, REAL, BATTLE_PLACES]) expect(has[sc.id]).toBeDefined();
    for (const p of Object.values(PAPERS[sc.id].pictures)) if (p) expect(existsSync(`napoleon/src/assets/papers/${p.file}.jpg`) && p.file in PAPER_FILES, p.file).toBe(true);
    expect(existsSync(`napoleon/src/assets/places/${faceOf(sc.id)!.id}.png`)).toBe(true);
    const labels = sc.labels!.map((l) => l.text);
    for (const p of everyPlace()) for (const l of p.battles.find((b) => b.id === sc.id)?.labels ?? []) expect(labels, p.name).toContain(l);
    const texts = [sc.blurb, ...sc.briefing.france, ...sc.briefing.allies, ...sc.events.flatMap((e) => said(e).map((l) => l.text))];
    for (const text of texts) for (const link of linksIn(text, sc)) expect(link.who, text).toBeDefined();
  });

  it.each(Object.entries(rules))('is fought to its end by the computer: %s', (_name, advanced) => {
    enterEra(sc.firstSide);
    const s = createGame({ ...sc, advanced }, 1805);
    let orders = 0;
    while (!s.result && s.turn < 40) {
      for (let a = nextAIAction(s); a && !s.result; a = nextAIAction(s)) {
        performAction(s, a);
        orders++;
      }
      if (!s.result) endTurn(s);
    }
    expect(s.result).toBeTruthy();
    expect(orders).toBeGreaterThan(sc.units.length * 2); // it did something with everybody
  });
  it('is played by the computer without anything impossible', () => tryBattle(sc, 'the usual rules' as never, 1805));
});

describe('Austerlitz', () => {
  it('is won by the French with both ends of the heights, and not with one', () => {
    const s = createGame(AUSTERLITZ, 1);
    const held = (id: string) => Object.assign(s.objectives.find((o) => o.id === id)!, { owner: 'france', capturePoints: 0 });
    held('pratzeberg');
    expect(holdsAll(s)).toBeNull();
    held('vinohrady');
    expect(holdsAll(s)).toBe('france');
  });

  it('is lost by the French with either Schlapanitz or the Vienna road', () => {
    for (const id of ['schlapanitz', 'vienna-road']) {
      const s = createGame(AUSTERLITZ, 1);
      Object.assign(s.objectives.find((o) => o.id === id)!, { owner: 'allies', capturePoints: 0 });
      expect(holdsAll(s), id).toBe('allies');
    }
  });

  it('lets nobody over the Goldbach but at the bridges and the ford', () => {
    const ground = parseMap(AUSTERLITZ);
    // from the Zuran, on foot, with the crossings closed, nobody gets to the heights
    const seen = new Set(['6,2']);
    for (const todo = [[6, 2]]; todo.length; ) {
      const [x, y] = todo.pop()!;
      for (const [i, j] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
        const t = ground[j]?.[i];
        if (!t || seen.has(`${i},${j}`) || t === 'bridge' || t === 'ford' || !isFinite(TERRAIN[t].cost.fusilier)) continue;
        seen.add(`${i},${j}`);
        todo.push([i, j]);
      }
    }
    expect(seen.has('8,9')).toBe(false);
    expect(seen.has('0,11')).toBe(true);
  });

  it('has Davout on the road from Vienna', () => {
    const s = createGame(AUSTERLITZ, 1);
    while (s.turn < 5) endTurn(s);
    expect(['f_heudelet', 'f_lochet', 'f_kister', 'f_bourcier'].every((id) => getUnit(s, id))).toBe(true);
  });

  it('has a Napoleon whom nobody deceives, and a Tsar who is sure of himself', () => {
    expect(MANNERS[AUSTERLITZ.chief!.france!]).toMatchObject({ sees: 5 });
    expect(MANNERS[AUSTERLITZ.chief!.allies!].confidence).toBeGreaterThan(3);
    // two units alone in a field, one ready to give ground before the other
    const pull = (attacker: string, defender: string) => {
      const s = createGame(AUSTERLITZ, 1);
      const [a, d] = [getUnit(s, attacker)!, getUnit(s, defender)!];
      s.terrain = s.terrain.map((row) => row.map(() => 'plain' as const));
      Object.assign(a, { x: 11, y: 7, facing: 'w' });
      Object.assign(d, { x: 10, y: 7, facing: 'e', yields: true });
      s.units = [a, d];
      s.active = a.side;
      return tempted(s, a, d, a);
    };
    const [french, allied] = (['france', 'allies'] as const).map((side) => AUSTERLITZ.units.find((u) => u.side === side && u.type === 'fusilier')!.id);
    expect([pull(french, allied), pull(allied, french)]).toEqual([0, TEMPTING]);
  });
});

describe('the people, units and tunes', () => {
  it('have a story each, and a place on the sheets', () => {
    for (const p of everyone()) if (!['grenadier', 'drummer-boy'].includes(p.character.id)) expect(STORIES[p.character.id], p.character.id).toBeDefined();
    expect(SET_SHEET.peoples).toEqual(PEOPLES);
    for (const t of Object.keys(UNIT_STATS) as UnitType[]) expect(SET_SHEET.column(t as never), t).toBeGreaterThanOrEqual(0);
  });

  it('has cavalry that charges, guns that stay away from it, and grenadiers who hold', () => {
    for (const t of ['cuirassier', 'dragoon', 'hussar', 'cossack'] as const) expect(HITS[t].charge, t).toBeGreaterThan(0);
    expect([HITS.fieldgun.damage, HITS.horsegun.damage]).toEqual([0, 0]);
    expect(UNIT_STATS.guardsman.nerve).toBeGreaterThan(UNIT_STATS.fusilier.nerve);
  });

  const played = [tunes.TITLE_TUNE, ...tunes.MENU_TUNES, tunes.CAMPAIGN_TUNE, ...tunes.CAMPAIGN_TUNES, tunes.IDLE_TUNE, tunes.DEFEAT_TUNE, tunes.COSTLY_TUNE, ...tunes.MARCHES];
  it.each(played.map((t) => [t.title, t] as const))('%s: every bar is full', (_, t) => {
    const lines = t.abc.split('\n').map((l) => l.trim());
    const head = lines.filter((l) => /^[A-Z]:/.test(l)).join('\n');
    const m = parseAbc(t.abc);
    const beats = (m.meter.num * 4) / m.meter.den;
    const bars = lines.filter((l) => !/^[A-Z]:/.test(l)).join('').split(/\|:|:\||\|/).filter((b) => b.trim());
    expect(bars.slice(m.pickup ? 1 : 0, m.pickup ? -1 : undefined).filter((b) => Math.abs(parseAbc(`${head}\n${b}`).length - beats) > 1e-6)).toEqual([]);
  });

  it('has a boss tune for the crab that fits its length', () => {
    const { cues, length } = crabPerformance();
    expect(cues.length).toBeGreaterThan(300);
    expect(cues.every((c, i) => c.at < length && (!i || c.at >= cues[i - 1].at))).toBe(true);
  });
});
