// The pictures of the runner's news (papers.ts says which has which), for src/ui/newspaper.ts to print. sengoku/src/assets/CREDITS.md
// says where each came from. Spelled out one by one so that the build finds and bundles each file.
export const PAPER_FILES: Record<string, string> = {
  'oda-victory': new URL('../assets/papers/oda-victory.jpg', import.meta.url).href,
  'tokugawa-victory': new URL('../assets/papers/tokugawa-victory.jpg', import.meta.url).href,
  'takeda-victory': new URL('../assets/papers/takeda-victory.jpg', import.meta.url).href,
  'hashiba-victory': new URL('../assets/papers/hashiba-victory.jpg', import.meta.url).href,
  'ikeda-victory': new URL('../assets/papers/ikeda-victory.jpg', import.meta.url).href,
  'ishida-victory': new URL('../assets/papers/ishida-victory.jpg', import.meta.url).href,
  'akechi-victory': new URL('../assets/papers/akechi-victory.jpg', import.meta.url).href,
  'imagawa-victory': new URL('../assets/papers/imagawa-victory.jpg', import.meta.url).href,
};
