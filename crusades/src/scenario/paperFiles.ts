// The pictures of the chronicle (papers.ts says which has which), for src/ui/newspaper.ts to print. crusades/src/assets/CREDITS.md
// says where each came from. Spelled out one by one so that the build finds and bundles each file.
export const PAPER_FILES: Record<string, string> = {
  'kingdom': new URL('../assets/papers/kingdom.jpg', import.meta.url).href,
  'arsuf-crusader': new URL('../assets/papers/arsuf-crusader.jpg', import.meta.url).href,
  'arsuf-ayyubid': new URL('../assets/papers/arsuf-ayyubid.jpg', import.meta.url).href,
};
