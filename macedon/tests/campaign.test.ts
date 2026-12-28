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
  it('are shown on a timeline of their own years, with every battle on it', () => {
    const { months, years } = timelineSpan();
    expect(years[0]).toBe('338 BC');
    expect(years).toContain('330 BC');
    for (const plan of PLANS) for (const b of battlesIn(plan.id)) expect(whenFought(b), b.id).toBeLessThan(months);
  });
});
