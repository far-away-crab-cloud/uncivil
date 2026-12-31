// The brigades that were known for standing, or for not standing, in every battle of theirs: steps from a regular unit, from -3 to 3, by their
// lineage (src/engine/veterans.ts). Whoever was so in one battle only, or has another name there, is in that battle's file, under `quality`.

export const QUALITY: Record<string, number> = {
  'union:Iron Brigade': 2,
  'union:The Iron Brigade': 2,
  'union:Black Hat Brigade': 2,
  'union:Irish Brigade': 2,
  'union:Vermont Brigade': 2,
  'union:U.S. Regulars': 2,
  'union:The Regulars': 2,
  'union:Lightning Brigade': 2,
  'confederate:Stonewall Brigade': 2,
  'confederate:Texas Brigade': 2,
  'confederate:Orphan Brigade': 2,
  'confederate:The Orphan Brigade': 2,
  'confederate:Louisiana Tigers': 2,
  'confederate:VMI Cadets': 1,
  'confederate:Georgia Militia': -3,
  'confederate:N.C. Junior Reserves': -3,
};
