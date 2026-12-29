// What the Campaigns screen says under the map has to end above its buttons: three lines, in small letters if need be.
import { expect, it } from 'vitest';
import { PLANS } from '@setting/scenario/plans';

it('describes every campaign in three lines or fewer', () => {
  expect(PLANS.length).toBeGreaterThan(1);
  for (const p of PLANS) expect(p.about.length, p.name).toBeLessThanOrEqual(300);
});
