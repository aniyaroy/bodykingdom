// Putting Body Kingdom on a phone's home screen: starts sw.js (the copy for playing offline) and offers the install.
// The icon and name are in manifest.webmanifest.
'use strict';
{
const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const app = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
const mem = { get: () => { try { return localStorage.getItem('bkInstall'); } catch { return 'no'; } }, no: () => { try { localStorage.setItem('bkInstall', 'no'); } catch { /* private mode */ } } };

if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => { /* previews and private windows */ }));

// A home screen app can stay open for days. After a long break, start fresh: new version, new mystery.
if (app) { let left = 0; document.addEventListener('visibilitychange', () => { if (document.hidden) left = Date.now(); else if (left && Date.now() - left > 6 * 36e5) location.reload(); }); }

// Android and desktop Chrome hand over a ready-made install question. iPhones have none, so they get the steps.
let ask = null;
const helpBtn = document.getElementById('installBtn');
const show = () => { if (helpBtn) helpBtn.hidden = app || !(ask || ios); strip(); };
addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; show(); });
addEventListener('appinstalled', () => { ask = null; document.getElementById('inst')?.remove(); show(); });

async function install() {
  if (!ask) return steps();
  const q = ask; ask = null; q.prompt(); await q.userChoice; document.getElementById('inst')?.remove(); show();
}
function steps() {
  const d = document.createElement('dialog'); d.id = 'instSteps'; d.setAttribute('aria-labelledby', 'instT');
  d.innerHTML = `<h2 id="instT">Add it to your home screen</h2><ol>
    <li>Tap <b>Share</b> <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3.5M8 7l4-4 4 4M8 10H5.5v11h13V10H16"/></svg>. In Safari it may be behind the <b>…</b> button.</li>
    <li>Scroll down and tap <b>Add to Home Screen</b>.</li>
    <li>If you see <b>Open as Web App</b>, leave it on. Tap <b>Add</b>.</li></ol>
    <p>The app counts its own points, so add it before you play a lot here.</p><button class="btn pri">Got it</button>`;
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('button')) d.close(); });
  d.addEventListener('keydown', e => e.stopPropagation());
  d.addEventListener('close', () => d.remove());
  document.body.append(d); d.showModal();
}

// The offer on the body map: phones only, and never again after the X.
let ready = false;
function strip() {
  if (!ready || app || !(ask || ios) || mem.get() === 'no' || document.getElementById('inst') || !document.getElementById('map') || !matchMedia('(max-width:860px) and (pointer:coarse)').matches) return;
  const s = document.createElement('section'); s.id = 'inst'; s.className = 'pn'; s.setAttribute('aria-label', 'Add to home screen');
  s.innerHTML = '<img src="img/icon-192.png" alt="" width="48" height="48"><p><b>Get the app</b><span>Free, on your home screen</span></p><button class="btn pri">Add</button><button class="x" aria-label="No thanks">×</button>';
  s.querySelector('.pri').onclick = install;
  s.querySelector('.x').onclick = () => { mem.no(); s.remove(); };
  document.body.append(s);
}
addEventListener('load', () => setTimeout(() => { ready = true; strip(); }, 4000));
if (helpBtn) helpBtn.onclick = install;
show();
}
