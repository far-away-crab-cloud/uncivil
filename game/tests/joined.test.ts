// The game of all eras: a battle of any is played by its own rules, whatever was played before it, and what was saved in the two
// games it was made of can be read.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { nextAIAction } from '@core/engine/ai';
import { performAction } from '@core/engine/actions';
import { TERRAIN, UNIT_STATS } from '@core/engine/data';
import { createGame, endTurn } from '@core/engine/rules';
import { ALL_SIDES, enterEra, FIRST, SECOND, SIDES } from '@core/engine/sides';
import type { Scenario } from '@core/engine/types';
import { fileName, readReplay } from '@core/replays';
import type { Replay } from '@core/replay';
import { readSave } from '@core/saves';
import { peopleOf } from '@core/war/peoples';
import { farFights } from '@setting/audio/tuneSets';
import { BATTLES, findBattle, TUTORIAL } from '@setting/scenario';
import { FRAMES } from '@setting/scenario/flags';
import { PLANS } from '@setting/scenario/plans';
import { TITLE } from '@setting/title';
import { PEOPLES, SET_SHEETS } from '@setting/ui/armySets';
import { FRONT_PAGES, PAPER } from '@setting/ui/frontPictures';
import { PICTURES } from '@setting/ui/pictures';
import { UNIT_NOTES } from '@setting/ui/unitNotes';
import { SIDES as ANCIENT } from '../../macedon/src/sides';
import { SIDES as SENGOKU } from '../../sengoku/src/sides';
import { SIDES as CRUSADES } from '../../crusades/src/sides';
import { SIDES as NAPOLEON } from '../../napoleon/src/sides';
import { SIDES as CIVIL } from '../../uncivil/src/sides';

const every = [TUTORIAL, ...BATTLES];
const battle = (id: string): Scenario => {
  const b = findBattle(id);
  if (!b) throw new Error(`no ${id}`);
  return b;
};

describe('a battle', () => {
  it('has an id of its own among those of all eras', () => {
    expect(new Set(every.map((b) => b.id)).size).toBe(every.length);
    expect(new Set(PLANS.map((p) => p.id)).size).toBe(PLANS.length);
    for (const s of [...ANCIENT, ...CRUSADES, ...SENGOKU, ...NAPOLEON, ...CIVIL]) expect(ALL_SIDES).toContain(s);
  });

  it.each(every.map((b) => [b.id, b] as const))('%s brings its own era, whichever was played before', (_, b) => {
    const own = [ANCIENT, CRUSADES, SENGOKU, NAPOLEON, CIVIL].find((pair) => (pair as readonly string[]).includes(b.firstSide))!;
    enterEra(own === CIVIL ? 'persia' : 'union');
    const s = createGame(b, 1);
    expect(SIDES).toEqual(own);
    expect([FIRST, SECOND]).toEqual([...own]);
    for (const u of [...s.units, ...b.reinforcements.flatMap((r) => r.units)]) {
      expect(own as readonly string[], u.id).toContain(u.side);
      expect(UNIT_NOTES[u.type], u.type).toBeTruthy();
    }
  });

  it('is fought on the same ground as any other, under the names of its era', () => {
    createGame(battle('gaugamela-331bc'), 1);
    const ancient = TERRAIN.mud;
    createGame(battle('bull-run-1861'), 1);
    expect([ancient.label, TERRAIN.mud.label]).toEqual(['Soft ground', 'Deep mud']);
    expect({ ...ancient, label: '' }).toEqual({ ...TERRAIN.mud, label: '' });
  });

  it.each(['gaugamela-331bc', 'montgisard-1177', 'hattin-1187', 'jerusalem-1187', 'acre-1189', 'arsuf-1191', 'jaffa-1192', 'rivoli-1797', 'pyramids-1798', 'marengo-1800', 'friedland-1807', 'borodino-1812', 'waterloo-1815', 'austerlitz-1805', 'bull-run-1861', 'zama-202bc'])('%s is played by the computer for two turns, after one of another era', (id) => {
    const s = createGame(battle(id), 7);
    let orders = 0;
    for (let half = 0; half < 4; half++) {
      for (let a = nextAIAction(s); a; a = nextAIAction(s)) {
        performAction(s, a);
        orders++;
      }
      endTurn(s);
    }
    expect(orders).toBeGreaterThan(20);
  });
});

describe('the files of the two games it was made of', () => {
  const save = (game: string) => JSON.stringify({ game, version: 2, saved: '', campaign: null, medals: null, honors: null, battle: null });
  it.each(['most-uncivil', 'rather-ancient', TITLE.file])('a save of %s is read', (game) => {
    expect(readSave(save(game))).toMatchObject({ version: 2 });
  });
  it('that of any other game is not', async () => {
    expect(readSave(save('chess'))).toBe("That file isn't an (Un)Civilization save.");
    expect(await readReplay('{"game":"chess-replay","replay":{}}')).toContain('(Un)Civilization');
  });
  it.each(['most-uncivil', 'rather-ancient'])('a save of %s is told apart from a replay', async (game) => {
    expect(await readReplay(save(game))).toContain('saved game');
  });
  it('writes files under its own name', () => {
    expect(fileName({ v: 1, when: 0, battle: 'zama-202bc' } as Replay)).toBe('uncivilization-replay-zama-202bc-1970-01-01');
  });
});

describe('the joined sheets of pictures (game/art/join.py)', () => {
  const size = (name: string) => {
    const b = readFileSync(`game/src/assets/${name}.png`);
    return [b.readUInt32BE(16), b.readUInt32BE(20)];
  };
  it('have a place for everything that is looked up on them', () => {
    expect(size('medals')).toEqual([(PICTURES.medalOrder.length + 1) * 44, 192]);
    expect(size('campaigns')).toEqual([PICTURES.campaignMedalOrder.length * 44, 192]);
    expect(size('honors')).toEqual([(Math.max(...Object.values(PICTURES.warMedals ?? {})) + 1) * 64, 64]);
    expect(size('flags')[1]).toBe(PEOPLES.length * 20);
    expect(size('standards')[1]).toBeGreaterThanOrEqual(Math.ceil(FRAMES.length / 10) * 100);
    expect(size('silhouettes')).toEqual([Object.keys(UNIT_STATS).length * 64, 32]);
    const [w, h] = size('narrator');
    expect(w).toBe(4 * 66);
    for (const [name, at] of Object.entries(PAPER)) expect((Math.floor(at / 4) + 1) * 48, name).toBeLessThanOrEqual(h);
    for (const pages of Object.values(FRONT_PAGES)) for (const p of pages) expect(PAPER[p], p).toBeDefined();
    // each era's own begin where the sheets of those before it end
    let at = 0;
    for (const [sheet, first] of [['macedon', 'crusades-'], ['crusades', 'sengoku-'], ['sengoku', 'napoleon-'], ['napoleon', 'civil-']]) {
      at += (readFileSync(`${sheet}/src/assets/portraits/notices.png`).readUInt32BE(20) / 48) * 4;
      expect(Math.min(...Object.entries(PAPER).filter(([p]) => p.startsWith(first)).map(([, n]) => n)), first).toBe(at);
    }
  });
  it('have a soldier and a flag for each side of every battle', () => {
    for (const b of every)
      for (const s of [b.firstSide, ...ALL_SIDES.filter((x) => b.units.some((u) => u.side === x))]) {
        const people = peopleOf(b, s);
        expect(PEOPLES, people).toContain(people);
        expect(SET_SHEETS.filter((sheet) => sheet.peoples.includes(people)), people).toHaveLength(1);
      }
  });
});

describe('what is heard far away on the menus', () => {
  const heard = (side: (typeof ALL_SIDES)[number]) => {
    enterEra(side);
    return farFights(false);
  };
  it('goes by the era that is shown: no guns for the ancients, and no elephants for anybody else', () => {
    expect(heard(ANCIENT[0])).toEqual({ withoutGuns: 1, elephants: true });
    expect(heard(CRUSADES[0])).toEqual({ withoutGuns: 1, elephants: false });
    for (const side of [NAPOLEON[0], CIVIL[0]]) expect(heard(side)).toEqual({ withoutGuns: 0, elephants: false });
  });
  it('is from every era on the main menu', () => {
    const { withoutGuns, elephants } = farFights(true);
    expect(withoutGuns).toBeGreaterThan(0);
    expect(withoutGuns).toBeLessThan(1);
    expect(elephants).toBe(true);
  });
});
