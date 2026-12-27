// The words for how a campaign stands, in the list of campaigns and in the whole war.
import { describe, expect, it } from 'vitest';
import { campaignState, fought } from '../src/ui/campaignWords';

describe('How a campaign stands', () => {
  it('is locked while an earlier one has to be finished first, begun or not', () => {
    expect(campaignState({ lockedAfter: 'Army of the Potomac II', begun: false })).toBe('Locked: after Army of the Potomac II');
    expect(campaignState({ lockedAfter: '', begun: false })).toBe('Locked');
    expect(campaignState({ lockedAfter: 'Army of the Potomac I', begun: true })).toBe('Locked: after Army of the Potomac I');
  });

  it('is not started when it is open and no battle of it has been begun', () => {
    expect(campaignState({ begun: false })).toBe('Not started');
    expect(campaignState({ lockedAfter: null, begun: false })).toBe('Not started');
  });

  it('is active once begun, until it is over', () => {
    expect(campaignState({ begun: true })).toBe('Active');
    expect(campaignState({ lockedAfter: null, begun: true, over: null })).toBe('Active');
    expect(campaignState({ begun: true, over: '★ Finished, won' })).toBe('★ Finished, won');
  });

  it('counts its battles the same way before it is begun as after', () => {
    expect(fought(0, 8)).toBe('0/8');
    expect(fought(7, 7)).toBe('7/7');
  });
});
