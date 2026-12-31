// The small pictures the narrator speaks through, in the order of NOTICES in crusades/art/build_art.py.
export const PAPER = {
  trumpeter: 0, spearman: 1, crossbow: 2, knight: 3, templar: 4, lions: 5, bandaged: 6, cart: 7,
  hospitaller: 8, lionheart: 9, turkoman: 10, mamluk: 11, nubian: 12, camel: 13, kettledrum: 14, pavilion: 15,
  boyking: 16, cross: 17,
};

/** The pictures of each battle, one a turn, round and round. */
export const FRONT_PAGES: Record<string, (keyof typeof PAPER)[]> = {
  'montgisard-1177': ['boyking', 'mamluk', 'templar', 'camel', 'cross', 'turkoman', 'knight', 'kettledrum', 'spearman', 'nubian', 'crossbow', 'pavilion', 'bandaged'],
  'hattin-1187': ['cross', 'mamluk', 'crossbow', 'turkoman', 'templar', 'camel', 'spearman', 'kettledrum', 'hospitaller', 'nubian', 'knight', 'pavilion', 'bandaged'],
  'jerusalem-1187': ['cross', 'pavilion', 'nubian', 'crossbow', 'kettledrum', 'bandaged', 'spearman', 'mamluk', 'hospitaller', 'turkoman', 'camel', 'knight', 'templar'],
  'acre-1189': ['pavilion', 'trumpeter', 'camel', 'templar', 'kettledrum', 'mamluk', 'knight', 'bandaged', 'turkoman', 'hospitaller', 'spearman', 'nubian', 'crossbow'],
  'jaffa-1192': ['pavilion', 'crossbow', 'trumpeter', 'mamluk', 'spearman', 'turkoman', 'bandaged', 'kettledrum', 'knight', 'camel', 'hospitaller', 'nubian', 'templar'],
  'arsuf-1191': ['trumpeter', 'crossbow', 'turkoman', 'hospitaller', 'camel', 'spearman', 'nubian', 'knight', 'mamluk', 'cart', 'templar', 'pavilion', 'lions', 'kettledrum', 'lionheart', 'bandaged'],
};
export const FRONT_ANY: (keyof typeof PAPER)[] = ['trumpeter'];
