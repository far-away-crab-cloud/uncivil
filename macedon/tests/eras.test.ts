// The Archives by name and era: an army, a person or a place of one is never listed under another.
import { expect, it } from 'vitest';
import { BATTLES, TUTORIAL } from '../src/scenario/index';
import { formations } from '../src/scenario/orderOfBattle';
import { everyone } from '../src/scenario/people';
import { everyPlace } from '../src/scenario/places';
import { PLANS } from '../src/scenario/plans';
import { ERAS, eraOf, livedIn } from '@core/war/eras';

it('has an era for every war of the campaigns, and a campaign for every battle', () => {
  expect(new Set(PLANS.flatMap((p) => p.of ?? []))).toEqual(new Set(ERAS.map((e) => e.id)));
  for (const b of BATTLES) expect(PLANS.filter((p) => p.of && p.battles?.includes(b.id)).length, b.id).toBeGreaterThan(0);
  expect(eraOf(TUTORIAL.id)).toBe(ERAS[0].id);
});

it('says when each era was', () => {
  expect(ERAS.map((e) => e.name)).toEqual(['Macedon - Alexander (338-326 BC)', 'Rome - Punic Wars (218-202 BC)', 'Rome - Julius Caesar (58-48 BC)']);
});

it('has every formation and every place in one era only', () => {
  for (const f of formations()) expect(new Set(f.outings.map((o) => eraOf(o.battle.id))).size, f.key).toBe(1);
  for (const p of everyPlace()) expect(new Set(p.battles.map((b) => eraOf(b.id))).size, p.id).toBe(1);
});

it('has everybody of the battles in an era', () => {
  for (const p of everyone()) expect(ERAS.some((e) => livedIn(e.id, p)), p.character.id).toBe(true);
  const alone = (era: string) => everyone().filter((p) => livedIn(era, p)).map((p) => p.character.id);
  expect(alone('hannibal')).toContain('hannibal');
  expect(alone('hannibal')).not.toContain('alexander');
  expect(alone('asia')).not.toContain('scipio');
});
