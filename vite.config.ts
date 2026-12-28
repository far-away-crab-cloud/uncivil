import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

/**
 * The engine and its screens are in src/; everything that belongs to one war is in a tree of its own beside it, uncivil/ for
 * the American Civil War. Code reaches the other tree by these two names (tsconfig.json and vitest.config.ts have the same pair).
 * A picture or a sound is reached by its path: the build looks no names up in new URL(..., import.meta.url), and a list from
 * import.meta.glob is asked by the path it was written with.
 */
/**
 * Which war is built: the name of its tree. `SETTING=macedon npx vite build` builds the other one (tsconfig.macedon.json checks its
 * types), and so does `npm run dev --setting=macedon`, which needs no way of setting a variable that only some shells have.
 */
const SETTING = process.env.SETTING || process.env.npm_config_setting || 'uncivil';
/**
 * The room this build keeps its saves in (src/store.ts): none for the released game. `ROOM=uncivil-next` is the next version
 * at /next/, and another war has its folder's name. A build with a room also asks search engines to leave it alone.
 */
const ROOM = process.env.ROOM ?? (SETTING === 'uncivil' ? '' : SETTING);
const TREES = {
  '@setting': fileURLToPath(new URL(`./${SETTING}/src`, import.meta.url)),
  '@core': fileURLToPath(new URL('./src', import.meta.url)),
};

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
 * The page of a war that is not the Civil War: index.html is the Civil War's, so its title and the text under the game are
 * taken from the war's own page.json (`title`, and `about` as HTML). Without that file the page is left as it is.
 * What the game is called when it is installed (public/manifest.webmanifest) is the Civil War's too: `name` and
 * `description` of page.json take its place in the build, and it is an app of its own to a browser, not the Civil War's.
 */
interface WarPage {
  title: string;
  about: string;
  name: string;
  description: string;
}

const warPage: Plugin = {
  name: 'war-page',
  transformIndexHtml(html) {
    const file = fileURLToPath(new URL(`./${SETTING}/page.json`, import.meta.url));
    if (!existsSync(file)) return html;
    const page = JSON.parse(readFileSync(file, 'utf8')) as WarPage;
    return html
      .replace(/<title>[^<]*<\/title>/, `<title>${page.title}</title>`)
      .replace(/<main id="about">[\s\S]*?<\/main>/, `<main id="about">${page.about}</main>`)
      .replace(/Most Uncivil needs JavaScript to play\./, 'This game needs JavaScript to play.');
  },
  writeBundle(options) {
    const file = fileURLToPath(new URL(`./${SETTING}/page.json`, import.meta.url));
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

export default defineConfig(({ mode }) => ({
  base: './',
  resolve: { alias: TREES },
  plugins: [...(SETTING === 'uncivil' ? [] : [warPage]), ...(ROOM ? [notForSearch] : []), ...(mode === 'single' ? [viteSingleFile()] : [versionFile, fileList])],
  // the commit the site was built from, for bug reports (GitHub Actions sets GITHUB_SHA)
  define: { __ROOM__: JSON.stringify(ROOM), __WAR__: JSON.stringify(SETTING), __VERSION__: JSON.stringify(process.env.npm_package_version ?? ''), __BUILD__: JSON.stringify(`${commit} ${new Date().toISOString().slice(0, 10)}`) },
  build: {
    outDir: mode === 'single' ? 'dist-single' : SETTING === 'uncivil' ? 'dist' : `dist-${SETTING}`,
    chunkSizeWarningLimit: 2000,
  },
}));
