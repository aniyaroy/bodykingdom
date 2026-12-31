// Keeps a copy of the site on the device, so the home screen app opens without a connection.
// The network always comes first and the copy is used only when it fails, so updates show up as fast as without this file.
// Servers (Ask, friends, sign-in) are never touched or saved here.
const NAME = 'body-kingdom';
const PAGES = ['index.html', 'cell.html', 'animal.html', 'help.html', 'story.html', 'architecture.html', 'credits.html', 'privacy.html', 'universe/index.html', 'classroom.html', 'worksheet.html'];
// What the pages load that is not written in their HTML. Everything in the HTML is found below. Other pictures are saved when they are first seen.
const MORE = ['data.json', 'spin-body.bin', 'img/inside/cells/map.json', 'manifest.webmanifest', 'img/animals/thumbs.webp',
  'cell-data.js', 'cell-model.js', 'cell-simple.js', 'vendor/three/three.module.min.js', 'vendor/three/three.core.min.js',
  ...['earth', 'night', 'mars', 'moon', 'venus', 'mercury', 'jupiter', 'io', 'europa', 'ganymede', 'callisto', 'saturn', 'ring', 'titan', 'uranus', 'neptune', 'pluto'].map(n => `universe/tex/${n}.webp`), // Ryan's Universe needs these to start. Its landing maps are saved when they are first seen.
  ...['circulatory', 'digestive', 'endocrine', 'immune', 'integumentary', 'muscular', 'nervous', 'reproductive', 'respiratory', 'sensory', 'skeletal', 'urinary', 'veins'].map(n => `img/${n}.webp`)];

const here = path => new URL(path, registration.scope).href;
const good = r => r.status === 200 && r.type !== 'opaque' && !r.redirected;
const save = async (key, r) => (await caches.open(NAME)).put(key, r);
// one missing file must not stop the rest
const grab = async path => { try { const r = await fetch(here(path), { cache: 'no-cache' }); if (good(r)) { await save(here(path), r.clone()); return r; } } catch { /* saved later, when it is used */ } };

async function fill() {
  const found = new Set(MORE), type = new Set();
  await Promise.all(PAGES.map(async p => {
    const html = await (await grab(p))?.text() || '';
    for (const [, f] of html.matchAll(/(?:src|href)="([\w./-]+\.(?:js|css|png|webp))"/g)) found.add(new URL(f, here(p)).href);
    for (const [css] of html.matchAll(/https:\/\/fonts\.googleapis\.com\/css2[^"]+/g)) type.add(css);
  }));
  await Promise.all([...found, ...type].map(grab));
  // the font files are named in those style sheets, one per alphabet: English is enough
  const files = new Set();
  for (const css of type) for (const [, f] of (await (await caches.match(css))?.text() || '').matchAll(/\/\* latin \*\/[^}]*?url\(([^)]+)\)/g)) files.add(f);
  await Promise.all([...files].map(grab));
}

addEventListener('install', e => { skipWaiting(); e.waitUntil(fill()); });
addEventListener('activate', e => e.waitUntil(clients.claim()));

addEventListener('fetch', e => {
  const url = new URL(e.request.url), font = /^fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (e.request.method !== 'GET' || !(font || url.origin === location.origin)) return;
  if (!font) { url.search = ''; if (url.pathname.endsWith('/')) url.pathname += 'index.html'; }
  url.hash = '';
  const key = url.href, saved = () => caches.match(key);
  e.respondWith((async () => {
    try {
      const r = await fetch(font ? new Request(key, { mode: 'cors', credentials: 'omit' }) : e.request);
      if (good(r)) e.waitUntil(save(key, r.clone()).catch(() => { /* the device is full */ }));
      return r.status >= 500 && await saved() || r;
    } catch (err) {
      const r = await saved() || (e.request.mode === 'navigate' && await caches.match(here('index.html')));
      if (r) return r; throw err;
    }
  })());
});
