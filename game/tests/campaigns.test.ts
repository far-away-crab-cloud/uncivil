// The one list of campaigns: every era's, the oldest first.
import { describe, expect, it } from 'vitest';
import { enterEra } from '@core/engine/sides';
import { battlesIn, campaignList, listLines, spanOf, timelineSpan } from '@core/war/campaigns';
import { capitalsFor } from '@core/war/capitals';
import { WAR } from '@core/war/campaignShape';
import { isOn, wholeMap } from '@core/ui/wholeMap';
import { BATTLES } from '@setting/scenario';

const ANCIENT = ['The Army of Macedon', "The Great King's Army", 'The Legions of Rome', "Hannibal's Army"];
const GAUL = ['Purely Defensive', 'In Three Parts', 'The Die Is Cast', 'The Best Men'];
const CRUSADES = ['The Lionheart', 'Horns of a Dilemma'];
const JAPAN = ['If the Cuckoo Does Not Sing', 'In the Way'];
const NAPOLEON = ['The Grande Armée', 'The Allies'];
const CIVIL = ['I', 'II', 'III'].flatMap((n) => [`Army of the Potomac ${n}`, `Army of Northern Virginia ${n}`]);

describe.each(['persia', 'ayyubid', 'france', 'union'])('the list of campaigns, with the era of %s being played', (side) => {
  it('has them all by the date of their first battle', () => {
    enterEra(side);
    expect(campaignList().map((l) => l.plan.name)).toEqual([...ANCIENT, ...GAUL, ...CRUSADES, ...JAPAN, ...NAPOLEON, ...CIVIL]);
  });
  it('has them under the names of their wars, one or two to a line', () => {
    enterEra(side);
    const lines = (across: number) => listLines(across).map((l) => (typeof l === 'string' ? l : l.map((o) => o.plan.name).join(' | ')));
    expect(lines(1)).toEqual(['Alexander the Great', ...ANCIENT.slice(0, 2), 'Rome and Carthage', ...ANCIENT.slice(2), 'Julius Caesar', ...GAUL, 'The Crusades', ...CRUSADES, "Japan's Warring States", ...JAPAN, "Napoleon's Wars", ...NAPOLEON, 'American Civil War', ...CIVIL]);
    expect(lines(2)[1]).toBe("The Army of Macedon | The Great King's Army");
    expect(lines(2)).toHaveLength(7 + 10);
  });
  it('says when each was, and gives each war a timeline of its own', () => {
    enterEra(side);
    expect([spanOf('potomac-1'), spanOf(campaignList()[0].plan.id)]).toEqual(['Apr 1861 to Sep 1862', 'Aug 338 BC to May 326 BC']);
    expect(timelineSpan('civil-war').years).toEqual(['1861', '1862', '1863', '1864', '1865']);
  });
});

it('the whole of the Civil War is made of its own battles only', () => {
  expect(battlesIn(WAR).map((b) => b.id)).toContain('fort-sumter-1861');
  expect(battlesIn(WAR).some((b) => b.date.includes('BC'))).toBe(false);
});

it('Select battle has them all by date', () => {
  const year = (d: string) => (d.includes('BC') ? -Number(d.match(/(\d+) BC/)![1]) : Number(d.match(/\d{4}/)![0]));
  const years = BATTLES.map((b) => year(b.date));
  expect(years).toEqual([...years].sort((a, b) => a - b));
});

it('the map marks the capitals of the war it shows, and no other', () => {
  const names = (id: string) => capitalsFor([id]).map((c) => c.name);
  expect(names('austerlitz-1805')).toEqual(['Paris', 'Vienna']);
  expect(names('arsuf-1191')).toEqual(['Acre', 'Jerusalem']);
  expect(names('zama-202bc')).toEqual(['Rome', 'Carthage']);
  expect(names('gaugamela-331bc')).toEqual(['Pella', 'Babylon']);
  expect(names('pharsalus-48bc')).toEqual(['Rome']);
  expect(names('bull-run-1861')).toContain('Richmond');
});

it('the small map in the corner opens a map of the same era, with the battles of the campaign on it', () => {
  const opens: Record<string, string> = {};
  for (const { plan } of campaignList()) {
    const battles = battlesIn(plan.id);
    enterEra(battles[0].firstSide);
    const ids = battles.map((b) => b.id);
    opens[plan.name] = wholeMap(ids);
    if (!CIVIL.includes(plan.name)) expect(ids.filter((id) => !isOn(id, wholeMap(ids))), plan.name).toEqual([]);
  }
  const on = (names: string[]) => [...new Set(names.map((n) => opens[n]))];
  expect([on(ANCIENT.slice(0, 2)), on(ANCIENT.slice(2)), on(CRUSADES), on(JAPAN), on(NAPOLEON), on(CIVIL)]).toEqual([['asia'], ['innersea'], ['kingdom'], ['tokai'], ['empire'], ['war']]);
});
