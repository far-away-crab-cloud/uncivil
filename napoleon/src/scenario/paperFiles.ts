// The pictures of the bulletins (papers.ts says which has which), for src/ui/newspaper.ts to print. napoleon/src/assets/CREDITS.md
// says where each came from. Spelled out one by one so that the build finds and bundles each file.
export const PAPER_FILES: Record<string, string> = {
  'austerlitz-france': new URL('../assets/papers/austerlitz-france.jpg', import.meta.url).href,
  'austerlitz-allies': new URL('../assets/papers/austerlitz-allies.jpg', import.meta.url).href,
};
