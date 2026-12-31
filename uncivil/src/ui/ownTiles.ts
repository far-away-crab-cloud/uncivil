// The map tiles this war draws in place of the engine's (src/ui/mapart.ts): none. The engine's buildings are this war's.
/** The sheets of tiles, by a name for whose they are, and the one that the battles of these sides are drawn with: null for the engine's own. */
export const OWN_TILES: Record<string, string> = {};
export const ownTilesOf = (_firstSide: string): string | null => null;
/** Whose horse fences are of posts and rails, where the engine draws telegraph wire. */
export const OWN_FENCES: readonly string[] = [];
