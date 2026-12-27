// How a campaign stands, in a word or two, wherever campaigns are listed: the same words everywhere.

/**
 * `lockedAfter` names the campaign that has to be finished first, or is '' where there is no room for the name;
 * `over` says how a finished one ended.
 */
export function campaignState(at: { lockedAfter?: string | null; begun: boolean; over?: string | null }): string {
  if (at.lockedAfter != null) return at.lockedAfter ? `Locked: after ${at.lockedAfter}` : 'Locked';
  if (!at.begun) return 'Not started';
  return at.over ?? 'Active';
}

/** The battles of a campaign that have been fought, of all it has: 0/8 before it is begun. */
export const fought = (done: number, of: number): string => `${done}/${of}`;
