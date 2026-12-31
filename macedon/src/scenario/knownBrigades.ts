// Units who were better or worse than others of their kind in every battle of theirs, by side and name: steps from a regular unit, from -3 to 3
// (src/engine/veterans.ts). Whoever was so in one battle only is in that battle's file, under `quality`. The numbers are this game's judgment of
// what Arrian tells: the Companions never gave way, and the Greeks in Persian pay fought on after the king had fled (3.16). The hypaspists
// and the Bactrians are as good as their kind.
export const QUALITY: Record<string, number> = {
  'macedon:Royal Squadron': 1,
  'macedon:Companions': 1,
  'macedon:Agrianians': 2,
  'macedon:Thessalians': 1,
  'persia:Greek Mercenaries, Right': 1,
  'persia:Greek Mercenaries, Left': 1,
  // the legions of Cannae, who had been waiting for it, and the men whom Hannibal kept for last (Polybius 15.11 and 15.14)
  'macedon:Hastati, Fifth Legion': 1,
  'macedon:Principes, Fifth Legion': 1,
  "persia:Hannibal's Veterans, Right": 1,
  "persia:Hannibal's Veterans, Middle": 1,
  "persia:Hannibal's Veterans, Left": 1,
};
