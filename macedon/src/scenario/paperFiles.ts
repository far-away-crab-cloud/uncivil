// The pictures of the scrolls (papers.ts says which has which), for src/ui/newspaper.ts to print.
// macedon/src/assets/papers/CREDITS.md says where each came from.

// spelled out one by one so that the build finds and bundles each file
export const PAPER_FILES: Record<string, string> = {
  'gaugamela-macedon': new URL('../assets/papers/gaugamela-macedon.jpg', import.meta.url).href,
  'gaugamela-persia': new URL('../assets/papers/gaugamela-persia.jpg', import.meta.url).href,
  'scouts-macedon': new URL('../assets/papers/scouts-macedon.jpg', import.meta.url).href,
  crab: new URL('../assets/papers/crab.jpg', import.meta.url).href,
};
