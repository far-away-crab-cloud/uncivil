// The map tiles this war draws in place of the engine's (src/ui/mapart.ts): its buildings. A farm in Assyria in 331 BC is of
// mud brick with a flat roof, not a red barn, and a village has no church. macedon/art/build_art.py says where each came from.
/** The sheets of tiles, by a name for whose they are, and the one that the battles of these sides are drawn with: null for the engine's own. */
export const OWN_TILES: Record<string, string> = { ancient: new URL('../assets/tiles/own.png', import.meta.url).href };
export const ownTilesOf = (_firstSide: string): string | null => 'ancient';
/** Whose horse fences are of posts and rails, where the engine draws telegraph wire. */
export const OWN_FENCES: readonly string[] = [];
