// The map tiles this war draws in place of the engine's (src/ui/mapart.ts): its buildings. A farm in Assyria in 331 BC is of
// mud brick with a flat roof, not a red barn, and a village has no church. macedon/art/build_art.py says where each came from.
export const OWN_TILES: string | null = new URL('../assets/tiles/own.png', import.meta.url).href;
/** Whether the battles of these sides are drawn with them. */
export const drawnWith = (_firstSide: string): boolean => true;
