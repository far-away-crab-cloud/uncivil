// Which campaigns are offered for now (December 2026): the Army of the Potomac's for the Union and the Army of Northern Virginia's for the
// Confederacy. The others are not listed at all, and neither are the battles that are in none of these (`battleOffered` in campaigns.ts):
// they come back with the campaign that has them. `only: null` offers them all.
// It imports nothing, so that the browser tests can ask it too.

export const OFFERED: { only: readonly string[] | null } = { only: ['potomac-1', 'potomac-2', 'potomac-3', 'virginia-1', 'virginia-2', 'virginia-3'] };

/** Whether a campaign is left out for now: not listed, and not to be played. The whole war is one of them. */
export const notOffered = (plan: string): boolean => !!OFFERED.only && !OFFERED.only.includes(plan);
