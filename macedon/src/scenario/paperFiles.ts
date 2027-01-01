// The pictures of the scrolls (papers.ts says which has which), for src/ui/newspaper.ts to print.
// macedon/src/assets/papers/CREDITS.md says where each came from.

// spelled out one by one so that the build finds and bundles each file
export const PAPER_FILES: Record<string, string> = {
  'gaugamela-macedon': new URL('../assets/papers/gaugamela-macedon.jpg', import.meta.url).href,
  'gaugamela-persia': new URL('../assets/papers/gaugamela-persia.jpg', import.meta.url).href,
  'scouts-macedon': new URL('../assets/papers/scouts-macedon.jpg', import.meta.url).href,
  'chaeronea-macedon': new URL('../assets/papers/chaeronea-macedon.jpg', import.meta.url).href,
  'chaeronea-greece': new URL('../assets/papers/chaeronea-greece.jpg', import.meta.url).href,
  granicus: new URL('../assets/papers/granicus.jpg', import.meta.url).href,
  'tyre-macedon': new URL('../assets/papers/tyre-macedon.jpg', import.meta.url).href,
  'tyre-tyre': new URL('../assets/papers/tyre-tyre.jpg', import.meta.url).href,
  gates: new URL('../assets/papers/gates.jpg', import.meta.url).href,
  'hydaspes-macedon': new URL('../assets/papers/hydaspes-macedon.jpg', import.meta.url).href,
  'hydaspes-india': new URL('../assets/papers/hydaspes-india.jpg', import.meta.url).href,
  trebia: new URL('../assets/papers/trebia.jpg', import.meta.url).href,
  trasimene: new URL('../assets/papers/trasimene.jpg', import.meta.url).href,
  'cannae-carthage': new URL('../assets/papers/cannae-carthage.jpg', import.meta.url).href,
  'cannae-rome': new URL('../assets/papers/cannae-rome.jpg', import.meta.url).href,
  syracuse: new URL('../assets/papers/syracuse.jpg', import.meta.url).href,
  metaurus: new URL('../assets/papers/metaurus.jpg', import.meta.url).href,
  ilipa: new URL('../assets/papers/ilipa.jpg', import.meta.url).href,
  zama: new URL('../assets/papers/zama.jpg', import.meta.url).href,
  'caesar-victory': new URL('../assets/papers/caesar-victory.jpg', import.meta.url).href,
  'pompey-victory': new URL('../assets/papers/pompey-victory.jpg', import.meta.url).href,
  'gaul-victory': new URL('../assets/papers/gaul-victory.jpg', import.meta.url).href,
  crab: new URL('../assets/papers/crab.jpg', import.meta.url).href,
};
