// Where the game keeps things in the browser. Every build served from one address shares that address's storage, so a build
// that is not the released game gets a room of its own: the next version at /next/, another war in its folder. Their saves,
// options and replays then never meet the released game's.

declare const __ROOM__: string;

/** The room of this build: empty for the released game, whose keys are as they always were. `ROOM=...` at build time names another (vite.config.ts). */
export const ROOM = typeof __ROOM__ === 'string' ? __ROOM__ : '';
declare const __WAR__: string;
/** The folder of the war this build is of: 'uncivil', or another war's. */
export const WAR = typeof __WAR__ === 'string' ? __WAR__ : '';

/** Every key the game stores under begins with this. */
const OURS = 'uncivil.';

/** The key as it is stored: in another room, the room's name takes the place of the game's. */
export const roomKey = (key: string, room = ROOM): string => (room && key.startsWith(OURS) ? `${room}.${key.slice(OURS.length)}` : key);

const within = (of: () => Storage) => ({
  getItem: (key: string): string | null => of().getItem(roomKey(key)),
  setItem: (key: string, value: string): void => of().setItem(roomKey(key), value),
  removeItem: (key: string): void => of().removeItem(roomKey(key)),
});

/** localStorage, in this build's room. The game uses no other way to it. */
export const store = within(() => localStorage);
/** sessionStorage, the same. */
export const session = within(() => sessionStorage);

/** The name of the offline cache of the game served at `path` (public/sw.js has the same rule): the game at the top of a site keeps the name it always had. */
export const cacheName = (path: string): string => (path === '/' ? 'uncivil-files' : `uncivil-files${path}`);
