// Getting the new version: the page is asked for by an address the site's servers have no copy of.

import { describe, expect, it } from 'vitest';
import { freshAddress, plainAddress } from '../src/ui/update';

describe('the address a new version is asked for by', () => {
  it('names the version, and keeps what the address already had', () => {
    expect(freshAddress('https://example.test/macedon/', 'abc1234')).toBe('https://example.test/macedon/?v=abc1234');
    expect(freshAddress('https://example.test/?replay=7#top', 'abc1234')).toBe('https://example.test/?replay=7&v=abc1234#top');
  });
  it('does not grow when it is asked for twice', () => {
    expect(freshAddress(freshAddress('https://example.test/', 'abc1234'), 'def5678')).toBe('https://example.test/?v=def5678');
  });
  it('is plain again afterwards', () => {
    expect(plainAddress('https://example.test/macedon/?v=abc1234')).toBe('https://example.test/macedon/');
    expect(plainAddress('https://example.test/?replay=7&v=abc1234#top')).toBe('https://example.test/?replay=7#top');
  });
});
