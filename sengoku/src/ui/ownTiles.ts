// The map tiles these wars draw in place of the engine's (src/ui/mapart.ts): thatched farms, shingled houses and storehouses, and no red barn or church.
// sengoku/art/build_art.py says where each came from.
export const OWN_TILES: Record<string, string> = { japan: new URL('../assets/tiles/own.png', import.meta.url).href };
/** Whose horse fences are of posts and rails, where the engine draws telegraph wire. */
export const OWN_FENCES: readonly string[] = ['japan'];
