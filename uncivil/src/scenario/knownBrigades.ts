// The brigades that were known for standing, or for not standing. src/engine/morale.ts gives them their own Nerve.

/** Brigades with a Nerve of their own, by their lineage (src/engine/veterans.ts). */
export const KNOWN: Record<string, number> = {
  'union:Iron Brigade': 8,
  'union:The Iron Brigade': 8,
  'union:Black Hat Brigade': 8,
  'union:Irish Brigade': 8,
  'union:Vermont Brigade': 8,
  'union:U.S. Regulars': 8,
  'union:The Regulars': 8,
  'union:Lightning Brigade': 8,
  'confederate:Stonewall Brigade': 8,
  'confederate:Texas Brigade': 8,
  'confederate:Orphan Brigade': 8,
  'confederate:The Orphan Brigade': 8,
  'confederate:Louisiana Tigers': 8,
  'confederate:VMI Cadets': 7,
  'confederate:Georgia Militia': 3,
  'confederate:N.C. Junior Reserves': 3,
};
