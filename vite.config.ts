import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import { alias, joined } from './trees';
import { viteSingleFile } from 'vite-plugin-singlefile';

/**
 * The engine and its screens are in src/; everything that belongs to one war is in a tree of its own beside it, uncivil/ for
 * the American Civil War. Code reaches the other tree by these two names (tsconfig.json and vitest.config.ts have the same pair).
 * A picture or a sound is reached by its path: the build looks no names up in new URL(..., import.meta.url), and a list from
 * import.meta.glob is asked by the path it was written with.
 */
/**
 * What is built: `game`, all eras in one, or the name of a tree for one war alone. `SETTING=macedon npx vite build` builds that one,
 * and so does `npm run dev --setting=macedon`, which needs no way of setting a variable that only some shells have.
 */
const SETTING = process.env.SETTING || process.env.npm_config_setting || 'game';
/**
 * The room this build keeps its saves in (src/store.ts): none for the released game, which so finds what was saved when it was
 * the Civil War alone. `ROOM=uncivil-next` is the next version at /next/, and Rather Ancient alone has its folder's name. A build that is given a room is for trying out, and asks search engines to leave it alone.
 */
const TRIAL = !!process.env.ROOM;
const ROOM = process.env.ROOM ?? (SETTING === 'macedon' ? SETTING : '');

// `npm run build` makes a normal multi-file build in dist/.
// `npm run build:single` makes one self-contained index.html (handy for sharing).
const commit = (process.env.GITHUB_SHA ?? 'local').slice(0, 7);

/** Writes the commit into version.json, which the running game compares with its own (src/ui/update.ts). */
const versionFile: Plugin = {
  name: 'version-file',
  generateBundle() {
    this.emitFile({ type: 'asset', fileName: 'version.json', source: JSON.stringify({ commit }) });
  },
};

/** Files in public/ that the game itself doesn't use: notes on the pictures, and things for search engines and links. */
const NOT_PLAYED = /\.(txt|xml)$|^(social-card\.png|sw\.js)$/;

/** Lists the files of this version in files.json, for playing without a network (src/ui/offline.ts). */
const fileList: Plugin = {
  name: 'file-list',
  generateBundle: {
    order: 'post',
    handler(_options, bundle) {
      const built = Object.keys(bundle).filter((f) => f.startsWith('assets/') && !f.endsWith('.map'));
      const files = ['./', ...built, ...readdirSync('public').filter((f) => !NOT_PLAYED.test(f))];
      this.emitFile({ type: 'asset', fileName: 'files.json', source: JSON.stringify(files) });
    },
  },
};

/** A build for trying out is not for search engines: the released game's page is the one to find. */
const notForSearch: Plugin = {
  name: 'not-for-search',
  transformIndexHtml: (html) => html.replace(/<meta name="robots" content="[^"]*" \/>/, '<meta name="robots" content="noindex, nofollow" />'),
};

/**
 * The page of one war built alone: index.html is that of all eras, so what it says is taken from the war's own tree, if it has a page.
 * page.json has the title, the address, what search engines and shared links read (`head`, by the name of each meta tag, and
 * `data`), and what the game is called when it is installed (`name` and `description`, for public/manifest.webmanifest: it is an app
 * of its own to a browser). about.html is the text under the game.
 */
interface WarPage {
  name: string;
  description: string;
  title: string;
  canonical: string;
  head: Record<string, string>;
  data: object[];
}

const ofWar = (file: string) => fileURLToPath(new URL(`./${SETTING}/${file}`, import.meta.url));
const attribute = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

const warPage: Plugin = {
  name: 'war-page',
  transformIndexHtml(html) {
    if (!existsSync(ofWar('page.json'))) return html;
    const page = JSON.parse(readFileSync(ofWar('page.json'), 'utf8')) as WarPage;
    let out = html;
    // a tag that index.html no longer has would leave the words about all eras on this war's page
    const put = (what: RegExp, by: string) => {
      if (!what.test(out)) throw new Error(`index.html has nothing like ${what}, which ${SETTING}/page.json is to replace`);
      out = out.replace(what, () => by);
    };
    put(/<title>[^<]*<\/title>/, `<title>${attribute(page.title)}</title>`);
    put(/<link rel="canonical" href="[^"]*"/, `<link rel="canonical" href="${page.canonical}"`);
    for (const [name, content] of Object.entries(page.head)) {
      const kind = name.startsWith('og:') ? 'property' : 'name';
      put(new RegExp(`<meta ${kind}="${name}" content="[^"]*"`), `<meta ${kind}="${name}" content="${attribute(content)}"`);
    }
    put(/(<script type="application\/ld\+json">)[\s\S]*?(<\/script>)/, `<script type="application/ld+json">\n${JSON.stringify({ '@context': 'https://schema.org', '@graph': page.data }, null, 2).replace(/</g, '\\u003c')}\n</script>`);
    put(/<main id="about">[\s\S]*?<\/main>/, `<main id="about">\n${readFileSync(ofWar('about.html'), 'utf8')}</main>`);
    put(/\(Un\)Civilization needs JavaScript to play\./, `${page.name} needs JavaScript to play.`);
    return out;
  },
  writeBundle(options) {
    const file = ofWar('page.json');
    const manifest = `${options.dir}/manifest.webmanifest`;
    let page: WarPage;
    let was: Record<string, unknown>;
    try {
      page = JSON.parse(readFileSync(file, 'utf8')) as WarPage;
      was = JSON.parse(readFileSync(manifest, 'utf8')) as Record<string, unknown>;
    } catch {
      return; // a war without a page of its own, or a build without the file
    }
    writeFileSync(manifest, `${JSON.stringify({ ...was, id: './', name: page.name, short_name: page.name, description: page.description }, null, 2)}\n`);
  },
};

/**
 * The plain pages for search engines (scripts/site.ts), once the game is built, and for one war alone its own picture for shared links.
 * This way a build is the whole of it, wherever it is published from. A build for trying out has none.
 */
let outDir = '';
const sitePages: Plugin = {
  name: 'site-pages',
  apply: 'build',
  configResolved(config) {
    outDir = resolve(config.root, config.build.outDir);
  },
  closeBundle() {
    if (existsSync(ofWar('site/social-card.png'))) copyFileSync(ofWar('site/social-card.png'), `${outDir}/social-card.png`);
    const here = (file: string) => fileURLToPath(new URL(file, import.meta.url));
    execFileSync(process.execPath, [here('./node_modules/tsx/dist/cli.mjs'), '--tsconfig', here(SETTING === 'uncivil' ? './tsconfig.json' : `./tsconfig.${SETTING}.json`), here('./scripts/site.ts'), outDir], { stdio: 'inherit' });
  },
};

export default defineConfig(({ mode }) => ({
  base: './',
  resolve: { alias: alias(SETTING) },
  plugins: [...(SETTING === 'game' ? [joined] : []), ...(existsSync(ofWar('page.json')) ? [warPage] : []), ...(TRIAL ? [notForSearch] : []), ...(mode === 'single' ? [viteSingleFile()] : [versionFile, fileList]), ...(!TRIAL && mode !== 'single' ? [sitePages] : [])],
  // the workers are built by themselves, and without this they would know the units of one war only
  worker: { plugins: () => (SETTING === 'game' ? [joined] : []) },
  // the commit the site was built from, for bug reports (GitHub Actions sets GITHUB_SHA)
  define: { __ROOM__: JSON.stringify(ROOM), __WAR__: JSON.stringify(SETTING), __VERSION__: JSON.stringify(process.env.npm_package_version ?? ''), __BUILD__: JSON.stringify(`${commit} ${new Date().toISOString().slice(0, 10)}`) },
  build: {
    outDir: mode === 'single' ? 'dist-single' : SETTING === 'game' ? 'dist' : `dist-${SETTING}`,
    chunkSizeWarningLimit: 2000,
  },
}));
