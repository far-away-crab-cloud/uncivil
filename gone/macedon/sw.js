// The one file left at /macedon/, where Rather Ancient was until it became part of (Un)Civilization.
//
// A browser that has played there has a worker (public/sw.js) that opens the page from the browser's own copy when the
// site has none, so the old game would never go away. Browsers ask for a newer worker at this address by themselves: this
// one drops the copy and then itself. A game that is open in a tab goes on, and saves stay where they are.

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(caches.delete('uncivil-files/macedon/').then(() => self.registration.unregister())));
