// The campaign: its battles in the order they were fought, and the years its timeline names.

import { describe, expect, it } from 'vitest';
import { battlesIn, PLANS, timelineSpan, whenFought } from '@core/war/campaigns';

describe('the campaigns', () => {
  it('have their battles in the order they were fought', () => {
    for (const plan of PLANS) {
      const when = battlesIn(plan.id).map(whenFought);
      expect(when, plan.id).toEqual([...when].sort((a, b) => a - b));
    }
  });
  it('are shown on a timeline of the years of their war, with every battle on it', () => {
    for (const plan of PLANS.filter((p) => p.battles)) {
      const { from, months, years } = timelineSpan(plan.of);
      // (Japan's wars take the longest, 1560 to 1600; a wrong date would make it far more)
      expect(years.length, plan.id).toBeLessThan(45);
      for (const b of battlesIn(plan.id)) {
        expect(whenFought(b), b.id).toBeGreaterThanOrEqual(from);
        expect(whenFought(b), b.id).toBeLessThan(from + months);
      }
    }
    const { years } = timelineSpan('asia');
    expect(years[0]).toBe('338 BC');
    expect(years).toContain('330 BC');
  });
});
