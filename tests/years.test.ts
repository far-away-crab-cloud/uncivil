// The year of a date, for any war: four figures, or a number with BC or AD after it.
import { describe, expect, it } from 'vitest';
import { briefYear, yearName, yearOf } from '../src/engine/clock';

describe('the year of a date', () => {
  it('is read from four figures, and from a number before or after Christ', () => {
    expect(yearOf('July 1-3, 1863')).toBe(1863);
    expect(yearOf('December 31, 1862 - January 2, 1863')).toBe(1862);
    expect(yearOf('October 1, 331 BC')).toBe(-331);
    expect(yearOf('August 2, 216 BC')).toBe(-216);
    expect(yearOf('September 9, 9 AD')).toBe(9);
    expect(yearOf('some morning')).toBeUndefined();
  });

  it('is written as a date writes it', () => {
    expect(yearName(1863)).toBe('1863');
    expect(yearName(-331)).toBe('331 BC');
    expect(yearName(9)).toBe('9 AD');
  });

  it('is short on a line of battles only where it has four figures', () => {
    expect(briefYear('July 1-3, 1863')).toBe('63');
    expect(briefYear('October 1, 331 BC')).toBe('331 BC');
  });
});
