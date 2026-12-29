// Points, levels, the animal journey, friends and sign-in.
// Rules are in game-rules.js, the animals in animals.js. app.js calls BKGAME.event(...) when something is played,
// and this file calls BKMAP (made in app.js) to start a game.
//
// <meta name="bk-game"> in index.html decides how friends work:
//   empty          points and levels on this device only, no friends page
//   demo           a preview with made-up friends, nothing leaves the browser
//   https://...    the address of the server in game-server/, with <meta name="bk-google"> for Sign in with Google
'use strict'; // keeps functions such as open() inside this block, so they don't replace the browser's window.open that Google sign-in needs
{
const R = BKRULES, meta = n => (document.querySelector(`meta[name="${n}"]`)?.content || '').trim();
const API = meta('bk-game'), GOOGLE = meta('bk-google'), DEMO = API === 'demo', SOCIAL = !!API;
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const num = n => Math.round(n).toLocaleString('en-US'), plural = (n, w) => `${num(n)} ${w}${n === 1 ? '' : 's'}`;
const today = () => { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };

// ---------- what this browser remembers ----------
// state: points (see game-rules.js), seen: last level celebrated, token: signed in, all: last answer from the server, queue: not sent yet
let G = {};
try { G = JSON.parse(localStorage.getItem('bkGame')) || {}; } catch (e) {}
G = { state: R.fresh(), seen: 1, token: null, all: null, queue: [], ...G };
G.seen = Math.min(G.seen, R.levelOf(G.state.pts)); // in case the level rules changed since the last visit
const save = () => { try { localStorage.setItem('bkGame', JSON.stringify(G)); } catch (e) {} };
const level = () => R.levelOf(G.state.pts);

// ---------- earning points ----------
let held = false, gained = 0, why = '', toastT = 0, bubble = null;
function event(k, ref = '', r = 0) {
  const ev = { k, ref: String(ref), r }, got = R.apply(G.state, ev, today());
  if (!got.gain) return;
  if (G.token) { G.queue.push({ ...ev, day: today() }); clearTimeout(event.t); event.t = setTimeout(flush, 900); }
  save(); chip();
  gained += got.gain; why = got.bonus ? `${G.state.streak} days in a row: +${got.bonus} bonus` : R.KINDS[k].name;
  clearTimeout(toastT); toastT = setTimeout(toast, 250);
}
function toast() {
  BKSOUND.play('points', gained > R.PLAY ? 1 : 0);
  bubble?.remove(); bubble = document.createElement('div'); bubble.className = 'gain'; bubble.setAttribute('role', 'status');
  bubble.innerHTML = `<b>+${num(gained)}</b><span>${esc(why)}</span>`; document.body.append(bubble); gained = 0;
  const me = bubble; setTimeout(() => me.remove(), 2600); setTimeout(celebrate, 700);
}
// A round is being played. Level-ups still pop up right away, but without the buttons that would leave the round.
function hold(on) { held = on; if (!on && level() > G.seen) setTimeout(celebrate, 700); }
// Something covers the game, so its timers should wait.
const busy = () => !!document.querySelector('.lvup, #game.show');

// ---------- pictures ----------
const thumb = i => `background-position:${(i % 8) / 7 * 100}% ${Math.floor(i / 8) / 6 * 100}%`;
const hex = (i, cls = '') => `<i class="hx ${cls}" style="${thumb(i)}"></i>`;
const pic = i => `img/animals/${ANIMALS[i].k}.webp`;
const toNext = pts => { const l = R.levelOf(pts); return l >= R.LEVELS ? { l, part: 1, left: 0 } : { l, part: (pts - R.need[l - 1]) / (R.need[l] - R.need[l - 1]), left: R.need[l] - pts }; };
function chip() {
  const b = document.getElementById('lvl'), t = toNext(G.state.pts), a = ANIMALS[t.l - 1]; if (!b) return;
  b.innerHTML = `${hex(t.l - 1)}<span><b>Level <em>${t.l}</em></b><small>${esc(a.n)}</small><u style="--p:${t.part * 100}%"></u></span>`;
  b.setAttribute('aria-label', `Level ${t.l}, ${a.n}, ${num(G.state.pts)} points. Open your journey.`);
  b.classList.toggle('ping', !!(G.token && G.all && (G.all.asks.length || G.all.duels.some(d => d.mine === null))));
}

// ---------- level up ----------
function celebrate() {
  const l = level(); if (l <= G.seen || document.querySelector('.lvup')) return;
  const from = G.seen, a = ANIMALS[l - 1]; G.seen = l; save(); BKSOUND.play('level');
  const d = document.createElement('div'); d.className = 'lvup'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Level up');
  const passed = ANIMALS.slice(from, l - 1).map((_, i) => hex(from + i)).slice(-8).join('');
  d.innerHTML = `<div class="lvcard"><div class="lvpic" style="background-image:url(${pic(l - 1)})"></div><div class="lvtxt"><span class="hd">Level up · level ${l} of ${R.LEVELS}</span><h2>${esc(a.n)}</h2><p>${esc(a.brain)}</p>${SOCIAL && lookOf(G.state) && R.lookReady(G.state, today()) ? '<p>You can also change your profile picture once.</p>' : ''}${passed ? `<div class="lvpass"><small>You also passed</small>${passed}</div>` : ''}<div class="gbtns"><button class="btn pri" data-a="ok">Keep playing</button>${!held && inside(l - 1) ? `<a class="btn" href="animal.html#${a.k}">Look inside</a>` : ''}${held ? '' : '<button class="btn" data-a="see">See my journey</button>'}</div></div></div>`;
  document.body.append(d); const back = document.activeElement;
  const born = Date.now(), early = () => Date.now() - born < 1000; // a click or key meant for the game must not close it unseen
  const shut = () => { d.remove(); back?.focus?.(); };
  d.onclick = e => { if (early()) return; const b = e.target.closest('[data-a]'); if (b || e.target === d) { shut(); if (b?.dataset.a === 'see') open('journey'); } };
  d.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape' && !early()) shut(); });
  d.querySelector('.pri').focus();
}

// ---------- talking to the server ----------
let message = '';
async function call(name, body = {}) {
  if (DEMO) return demo(name, body);
  const r = await fetch(API.replace(/\/$/, '') + '/' + name, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(G.token ? { Authorization: 'Bearer ' + G.token } : {}) }, body: JSON.stringify(body) });
  const x = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(x.error || 'Something went wrong. Try again.'); e.status = r.status; throw e; }
  return x;
}
function take(x) { // the server's numbers win, plus whatever has not been sent yet
  if (!x?.me) return;
  const { look: mine, lookLv, lookDay } = lookOf(G.state) ? G.state : {}, was = { look: mine, lookLv, lookDay }; if (mine && !lookOf(x.me.state)) G.lookNew = 1; // a picture made here that the server does not have yet
  G.all = x; G.state = x.me.state; if (mine && G.lookNew) Object.assign(G.state, was); for (const e of G.queue) R.apply(G.state, e, e.day);
  R.roll(G.state, today()); save(); chip();
}
// Pictures (see avatar.js) sit next to the points in the player's state, so they need no sign-in and come along at the first one.
const lookOf = p => (R.lookOk(p?.look) ? p.look : '');
// G.lookNew: the server still needs it. If sending fails, the picture is safe in this browser and the next visit tries again.
function sendLook() {
  line = line.then(async () => {
    const look = lookOf(G.state); if (!G.token || !look || !G.lookNew) return;
    try { await flush(); const x = await call('look', { look }); if (lookOf(G.state) === look) delete G.lookNew; take(x); if (!mk) draw(); }
    catch (e) {
      if (e.status === 401) signedOut();
      if (e.status === 409) { delete G.lookNew; delete G.state.look; try { take(await call('me')); if (!mk) draw(); } catch (e) {} } // made at this level on another device, so that one stays
    }
  });
}
let sending = null;
function flush() {
  if (!G.token || !G.queue.length) return Promise.resolve();
  return sending ||= (async () => {
    const n = Math.min(60, G.queue.length);
    try { const x = await call('play', { events: G.queue.slice(0, n) }); G.queue.splice(0, n); take(x); }
    catch (e) { if (e.status === 401) signedOut(); } // offline: keep the queue and try again later
    finally { sending = null; }
  })();
}
function signedOut() { G.token = null; G.all = null; G.queue = []; save(); chip(); }
let line = Promise.resolve(); // one request at a time, in order
const act = (name, body, done) => (line = line.then(() => send(name, body, done)));
async function send(name, body, done) {
  message = '';
  try { await flush(); const x = await call(name, body); take(x); if (done) done(x); }
  catch (e) { if (e.status === 401 && name !== 'login') signedOut(); message = e.status || DEMO ? e.message : 'The game server cannot be reached. Try again in a moment.'; }
  draw();
}
const refresh = () => G.token && act('me');

// ---------- the preview's made-up friends ----------
function demo(name, b) {
  const day = today(), wk = R.weekOf(day), D = G.demo ||= { name: R.makeName(), code: 'K7RX4M', friends: [ // the letters and digits in look are a picture, see avatar.js
    { id: 2, name: 'Lunar Panther 58', pts: 3010, wk, wkPts: 640, streak: 9, last: day, look: '6080b90710004' }, { id: 3, name: 'Sneaky Toucan 24', pts: 610, wk, wkPts: 210, streak: 2, last: day - 1, look: '11a4243300012' }, { id: 4, name: 'Cosmic Narwhal 77', pts: 11800, wk, wkPts: 455, streak: 31, last: day, look: '4659z10005009' }],
    asks: [{ id: 5, name: 'Turbo Penguin 31', look: '2341800d33801' }], duels: [{ id: 1, with: 3, name: 'Sneaky Toucan 24', seed: 4821, byMe: false, mine: null, played: true, their: 9 }], n: 2 };
  const no = t => { throw new Error(t); };
  if (name === 'login') { D.in = 1; }
  if (name === 'rename') D.name = b.name;
  if (name === 'friend') no('This preview only has made-up friends. Real codes work once the game server is on.');
  if (name === 'answer') { const f = D.asks.find(f => f.id === b.id); D.asks = D.asks.filter(x => x !== f); if (b.yes && f) D.friends.push({ ...f, pts: 1430, wk, wkPts: 180, streak: 4, last: day }); }
  if (name === 'unfriend') { D.friends = D.friends.filter(f => f.id !== b.id); D.duels = D.duels.filter(d => d.with !== b.id); }
  if (name === 'duel') { if (D.duels.some(d => d.with === b.to && d.mine === null)) no('You two already have a challenge going. Finish that one first.'); const f = D.friends.find(f => f.id === b.to); D.duels.unshift({ id: D.n++, with: f.id, name: f.name, seed: Math.floor(Math.random() * 1e9), byMe: true, mine: null, played: true, their: 6 + Math.floor(Math.random() * 8) }); }
  const s = JSON.parse(JSON.stringify(G.state));
  if (name === 'score') { const d = D.duels.find(d => d.id === b.id); if (d && d.mine === null) { d.mine = b.score; R.roll(s, day); R.add(s, d.mine > d.their ? R.DUEL.win : d.mine === d.their ? R.DUEL.tie : R.DUEL.lose); } }
  if (name === 'leave') { delete G.demo; return { ok: true }; }
  if (name === 'logout') return { ok: true };
  if (name === 'play') return { me: { id: 1, name: D.name, code: D.code, state: s }, ...bits() };
  function bits() { return { friends: D.friends, asks: D.asks, sent: [], duels: D.duels.map(d => ({ ...d, theirs: d.mine === null ? null : d.their })) }; }
  return { token: 'demo', me: { id: 1, name: D.name, code: D.code, state: s }, ...bits() };
}
// in the preview the points are already in G.state, so nothing waits in the queue
if (DEMO) { flush = () => { G.queue = []; return Promise.resolve(); }; }

// ---------- the full-screen page ----------
let box = null, tab = 'journey', pickL = 1, who = null, opener = null, sure = false, nm = null; // nm: the name being put together, as [word, creature, number]
const TABS = () => [['journey', 'Journey'], ...(SOCIAL ? [['friends', 'Friends']] : []), ['you', SOCIAL ? 'You' : 'Points']];
function open(t = 'journey') {
  if (!window.BKMAP) { location.href = 'index.html#journey'; return; } // on animal.html the journey opens on the main page
  opener ||= document.activeElement; tab = t; pickL = level(); who = null; sure = false; nm = null; message = ''; stopMake();
  if (!box) {
    box = document.createElement('section'); box.id = 'game'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Your journey and friends'); document.body.append(box);
    box.addEventListener('click', click); box.addEventListener('submit', submit);
    box.addEventListener('input', e => { if (e.target.id === 'ginv') invite = e.target.value.trim(); if (nm && e.target.dataset.nm) { nm[e.target.dataset.nm] = e.target.value; box.querySelector('.gname b').textContent = nm.join(' '); } });
    box.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') close(); });
    new ResizeObserver(() => box.classList.contains('show') && tab === 'journey' && trail()).observe(box);
  }
  box.classList.add('show'); document.body.classList.add('gaming'); draw(); box.querySelector('.gx').focus(); if (tab === 'journey') toMe(); refresh();
}
function close() { stopMake(); box?.classList.remove('show'); document.body.classList.remove('gaming'); opener?.focus?.(); opener = null; if (level() > G.seen) hold(held); }
function draw() {
  if (!box?.classList.contains('show')) return;
  const t = toNext(G.state.pts), n = G.all ? G.all.asks.length + G.all.duels.filter(d => d.mine === null).length : 0;
  const keep = box.querySelector('.gtrail')?.scrollTop, keepMk = box.querySelector('.gopts')?.scrollTop;
  box.innerHTML = `<header class="gtop"><nav class="seg" aria-label="Pages">${TABS().map(([k, l]) => `<button data-tab="${k}" aria-pressed="${k === tab}">${l}${k === 'friends' && n && G.token ? `<em>${n}</em>` : ''}</button>`).join('')}</nav>
   <div class="gsum">${hex(t.l - 1)}<div><b>Level ${t.l} · ${esc(ANIMALS[t.l - 1].n)}</b><u style="--p:${t.part * 100}%"></u><small>${plural(G.state.pts, 'point')}${t.left ? ` · ${num(t.left)} more to ${esc(ANIMALS[t.l].n)}` : ' · you made it to the top'}</small></div></div>
   <button class="gx btn" data-a="close">Back to the body</button></header><div class="gbody ${tab}${mk ? ' making' : ''}">${{ journey, friends, you }[tab]()}</div>`;
  if (tab === 'journey') { trail(); if (keep) box.querySelector('.gtrail').scrollTop = keep; }
  if (mk) { tick(); if (keepMk) box.querySelector('.gopts').scrollTop = keepMk; }
  if (box.querySelector('#gsi')) googleButton();
}
function hero(i, extra) { return `<article class="ghero"><img src="${pic(i)}" style="object-position:${ANIMALS[i].x ?? 50}% 45%" alt="${esc(ANIMALS[i].n)}">${extra}</article>`; }
const facts = a => `<dl><dt>Brain</dt><dd>${esc(a.brain)}</dd><dt>Body</dt><dd>${esc(a.body)}</dd><dt>Nerve cells</dt><dd>${esc(a.nerves)}</dd></dl>`;
const LIC = { CC0: 'https://creativecommons.org/publicdomain/zero/1.0/', 'CC-BY': 'https://creativecommons.org/licenses/by/4.0/', 'CC-BY-SA': 'https://creativecommons.org/licenses/by-sa/4.0/' };
const credit = a => a.photo ? `<small class="gcred">Photo: <a href="https://www.inaturalist.org/photos/${a.photo}" target="_blank" rel="noopener">${esc(a.by)}</a>, <a href="${LIC[a.lic]}" target="_blank" rel="noopener">${a.lic.replace('CC-', 'CC ')}</a>, cropped</small>` : a.k === 'amoeba' ? '<small class="gcred">Drawn for Body Kingdom, with added color</small>' : '<small class="gcred">The body on your map. Anatomy: BodyParts3D, CC BY 4.0</small>';

// ---- journey ----
// The button that opens an animal in animal.html. It opens for animals the player has reached (all of them when <meta name="bk-unlock"> is "all").
const inside = i => INSIDE_READY.includes(ANIMALS[i].k), opened = i => i < level() || meta('bk-unlock') === 'all';
function lookInside(i) {
  const a = ANIMALS[i];
  if (a.k === 'human') return i < level() ? '<button class="btn pri" data-a="close">Explore the body</button>' : '';
  return opened(i) ? `<a class="btn pri gin" href="animal.html#${a.k}">Look inside: organs and cells</a>` : `<p class="note">Reach level ${i + 1} to look inside this one.</p>`;
}
function journey() {
  const i = pickL - 1, a = ANIMALS[i], l = level(), left = R.need[i] - G.state.pts;
  const answers = pts => { const n = Math.ceil(pts / R.RIGHT); return `${num(n)} right answer${n === 1 ? '' : 's'}`; };
  const st = pickL < l ? 'Passed' : pickL > l ? `${answers(left)} to go` : l < R.LEVELS ? `You are here, ${answers(R.need[l] - G.state.pts)} to level ${l + 1}` : 'You are here';
  return hero(i, `<div class="gcap"><span class="hd">Level ${pickL} of ${R.LEVELS} · ${st}</span><h2>${esc(a.n)}</h2>${lookInside(i)}${facts(a)}${credit(a)}</div>`) +
    `<div class="gside"><div class="gtrail"><div class="gmap"></div><p class="note">The order is just for fun. Nobody can really line animals up by how smart they are, because each one is smart in its own way.</p></div></div>`;
}
function trail() {
  const m = box.querySelector('.gmap'); if (!m) return;
  const w = m.clientWidth, cols = Math.max(3, Math.min(8, Math.floor(w / 112))), dx = w / cols, dy = 128, l = level();
  const at = i => { const r = Math.floor(i / cols), c = i % cols; return [(r % 2 ? cols - 1 - c : c) * dx + dx / 2, r * dy + 52 + Math.sin(i * 1.9) * 9]; };
  const pts = ANIMALS.map((_, i) => at(i)), path = k => pts.slice(0, k).map(p => p.map(v => v.toFixed(1)).join()).join(' ');
  m.style.height = Math.ceil(ANIMALS.length / cols) * dy + 10 + 'px';
  m.innerHTML = `<svg width="${w}" height="100%" aria-hidden="true"><polyline points="${path(ANIMALS.length)}"/><polyline class="done" points="${path(l)}"/></svg>` +
    ANIMALS.map((a, i) => `<button class="gn${i + 1 > l ? ' lock' : i + 1 === l ? ' now' : ''}" data-lv="${i + 1}" aria-pressed="${i + 1 === pickL}" style="left:${pts[i][0]}px;top:${pts[i][1]}px" aria-label="Level ${i + 1}, ${esc(a.n)}${i + 1 > l ? ', not reached yet' : ''}${inside(i) && opened(i) ? ', open to look inside' : ''}">${hex(i)}${inside(i) && opened(i) ? '<em class="gsee" aria-hidden="true"></em>' : ''}<b>${i + 1}</b><span>${esc(a.n)}</span></button>`).join('');
}
const toMe = () => { const t = box.querySelector('.gtrail'), n = box.querySelector('.gn.now'); if (t && n) t.scrollTop = Math.max(0, n.offsetTop - t.clientHeight / 2); };

// ---- friends ----
const inviteCode = () => (location.hash.match(/^#friend-([A-Za-z0-9]{6})$/) || [])[1] || '';
const face = (p, i) => (lookOf(p) ? `<i class="gface">${BKAVATAR.svg(p.look, 'face')}${hex(i)}</i>` : hex(i)); // the picture with the animal on its corner
function signIn() {
  return hero(level() - 1, `<div class="gcap"><span class="hd">Play with friends</span><h2>Sign in to add friends</h2><p>See which animal each friend has reached, compare points every week, and challenge them to the same five mystery organs.</p>
   ${DEMO ? '<button class="btn pri" data-a="demoin">Sign in with Google (preview)</button><p class="note">This is a preview, so the button skips Google and the friends are made up. Nothing leaves this browser.</p>' : `<label class="ginv">Invite code from a friend<input id="ginv" maxlength="8" autocomplete="off" autocapitalize="characters" spellcheck="false" value="${esc(invite)}"></label><div id="gsi"></div><p class="note">You only need the code the first time you sign in.</p>`}
   ${message ? `<p class="gmsg" role="alert">${esc(message)}</p>` : ''}
   <p class="note">Google checks your password, and we never see it. We save an account number from Google, your points and your friends. We do not save your real name, email or photo. Friends see a made-up name and the little person you make. <a href="privacy.html">Privacy page</a></p></div>`);
}
let invite = inviteCode(); // typed on the sign-in page, or from an invite link
const wkPts = p => R.weekNow(p, today());
function friends() {
  if (!G.token || !G.all) return signIn();
  const x = G.all, me = { id: x.me.id, name: x.me.name, me: 1, ...G.state }, all = [me, ...x.friends].sort((a, b) => wkPts(b) - wkPts(a) || b.pts - a.pts), p = all.find(p => p.id === who) || me, l = R.levelOf(p.pts), a = ANIMALS[l - 1], stk = R.streakNow(p, today());
  const row = (p, i) => { const l = R.levelOf(p.pts); return `<button class="fr${p.me ? ' me' : ''}" data-who="${p.id}" aria-pressed="${p.id === (who ?? me.id)}"><em>${i + 1}</em>${face(p, l - 1)}<span><b>${esc(p.name)}${p.me ? ' (you)' : ''}</b><small>Level ${l} · ${esc(ANIMALS[l - 1].n)}${R.streakNow(p, today()) > 1 ? ` · ${R.streakNow(p, today())} day streak` : ''}</small></span><strong>${num(wkPts(p))}</strong></button>`; };
  const open = x.duels.filter(d => d.mine === null), rest = x.duels.filter(d => d.mine !== null).slice(0, 6), max = R.ORGANS_PER_ROUND * 3;
  const busyWith = x.duels.some(d => d.with === p.id && (d.mine === null || d.theirs === null));
  const out = d => d.theirs === null ? 'Waiting for them to play' : d.mine > d.theirs ? `You won, +${R.DUEL.win}` : d.mine === d.theirs ? `A tie, +${R.DUEL.tie}` : `They won, you got +${R.DUEL.lose}`;
  return hero(l - 1, `<div class="gcap"><div class="gwho">${lookOf(p) ? `<div class="gdoll" role="img" aria-label="Profile picture of ${esc(p.name)}">${BKAVATAR.svg(p.look)}</div>` : ''}<div><span class="hd">${p.me ? 'What your friends see' : 'Friend'}</span><h2>${esc(p.name)}</h2><p class="gis">Level ${l} · ${esc(a.n)}</p></div></div>
    <div class="gstats"><div><b>${num(p.pts)}</b><span>points</span></div><div><b>${num(wkPts(p))}</b><span>this week</span></div><div><b>${stk}</b><span>day streak</span></div><div><b>${p.last >= today() ? 'Yes' : 'No'}</b><span>solved today's mystery</span></div></div>
    ${p.me ? '<div class="gbtns">' + (!G.turn && !R.lookReady(G.state, today()) ? '' : '<button class="btn" data-a="pic">' + (lookOf(p) ? 'Change picture' : 'Make my picture') + '</button>') + '<button class="btn" data-a="name">Change name</button></div>' : `<div class="gbtns"><button class="btn pri" data-duel="${p.id}"${busyWith ? ' disabled' : ''}>${busyWith ? 'Challenge open' : 'Challenge'}</button><button class="btn" data-unf="${p.id}">${sure === p.id ? 'Yes, remove this friend' : 'Remove friend'}</button></div>`}${credit(a)}</div>`) +
   `<div class="gside"><div class="gscroll">${DEMO ? '<p class="note">Preview: these friends are made up.</p>' : ''}${message ? `<p class="gmsg" role="alert">${esc(message)}</p>` : ''}
    ${x.asks.map(f => `<div class="gask">${lookOf(f) ? `<i class="gface">${BKAVATAR.svg(f.look, 'face')}</i>` : ''}<b>${esc(f.name)}</b> wants to be your friend.<span class="gbtns"><button class="btn pri" data-yes="${f.id}">Accept</button><button class="btn" data-no="${f.id}">No thanks</button></span></div>`).join('')}
    ${open.map(d => `<div class="gask">${d.byMe ? `Your challenge to <b>${esc(d.name)}</b> is ready.` : `<b>${esc(d.name)}</b> challenged you.`} Five mystery organs, same ones for both.<span class="gbtns"><button class="btn pri" data-go="${d.id}">Play</button></span></div>`).join('')}
    <h3>This week</h3><div class="frs">${all.map(row).join('')}</div>
    ${rest.length ? `<h3>Challenges</h3>${rest.map(d => `<div class="gdu"><span><b>${esc(d.name)}</b><small>${out(d)}</small></span><strong>${d.mine}${d.theirs === null ? '' : ` : ${d.theirs}`}<small> of ${max}</small></strong></div>`).join('')}` : ''}
    <h3>Add a friend</h3><form class="gadd"><input id="gcode" name="code" maxlength="8" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Friend code" aria-label="Friend code" value="${esc(inviteCode())}"><button class="btn pri">Add</button></form>
    ${x.sent.length ? `<p class="note">Waiting for a yes from ${x.sent.map(f => esc(f.name)).join(', ')}.</p>` : ''}
    <p>Your code is <b class="gcode">${esc(x.me.code)}</b></p><button class="btn" data-a="invite">Copy invite link</button><p class="note">Share it only with people you know. They still need your yes, or you need theirs.</p></div></div>`;
}

// ---- you ----
// Players pick from the lists in game-rules.js and never type, so no real or rude names get in. The server checks this too.
function nameBox(name) {
  if (!nm) return `<div class="gname"><b>${esc(name)}</b><button class="btn" data-a="name">Change name</button></div><p class="note">This is the name your friends see. It is made up, so nobody shares a real one.</p>`;
  const pick = (i, label, list) => `<label>${label}<select data-nm="${i}">${list.map(w => `<option${w === nm[i] ? ' selected' : ''}>${w}</option>`).join('')}</select></label>`;
  return `<form class="gnew"><div class="gname"><b aria-live="polite">${esc(nm.join(' '))}</b></div>
    <div class="gpick">${pick(0, 'First word', R.FIRSTS)}${pick(1, 'Second word', R.LASTS)}${pick(2, 'Number', Array.from({ length: 90 }, (_, i) => String(i + 10)))}</div>
    <div class="gbtns"><button class="btn pri">Save name</button><button type="button" class="btn" data-a="dice">Surprise me</button><button type="button" class="btn" data-a="noname">Cancel</button></div></form>`;
}
// The picture maker. Everything is picked from drawings, never uploaded, so no real faces get in.
const GROUPS = { Face: ['skin', 'face'], Hair: ['hair', 'hairColor'], Tops: ['top', 'topColor'], Bottoms: ['legs', 'legColor'], Shoes: ['shoes'], Hats: ['hat', 'hatColor'], Extras: ['extra'], Background: ['back'] };
const PART = { skin: 'Skin', face: 'Face', hair: 'hair', hairColor: 'Hair color', top: 'Tops and outfits', topColor: 'Color', legs: 'Bottoms', legColor: 'Color', shoes: 'Shoes', hat: 'Hats', hatColor: 'Hat color', extra: 'Something extra', back: 'Background color' };
const CROP = { top: 'body', legs: 'body', shoes: 'body', extra: '' }; // which part of the person a choice shows, the head if not listed
// Each player gets one timed turn, and the next one with the next level (R.lookReady). G.turn is the turn being played, { look, end }.
// It is saved in the browser, so the clock keeps going when the player leaves, reloads or comes back later.
let mk = null, late = false, lapse = 0; // mk: the maker is on screen, { group, clock }. late: the last picture was saved by the clock
const secondsLeft = () => Math.max(0, Math.ceil((G.turn.end - Date.now()) / 1000));
function startMake() {
  if (!G.turn && !R.lookReady(G.state, today())) return;
  stopMake(); nm = null; message = ''; tab = 'you';
  G.turn ||= { look: lookOf(G.state) || BKAVATAR.random(), end: Date.now() + R.LOOK_SECONDS * 1000 }; save();
  mk = { group: 'Face', clock: setInterval(tick, 200) }; draw(); box.querySelector('[data-mg]')?.focus();
}
function stopMake() { if (mk) clearInterval(mk.clock); mk = null; late = false; turnCheck(); } // the maker leaves the screen, the clock goes on
function turnCheck() { // save the picture when the time runs out while the maker is not on screen
  clearTimeout(lapse); if (!G.turn) return;
  if (!secondsLeft()) finish(G.turn.look, true); else lapse = setTimeout(() => { if (!mk) { turnCheck(); if (box) draw(); } }, G.turn.end - Date.now() + 50);
}
function tick() {
  if (!G.turn) return;
  const left = secondsLeft(), b = box.querySelector('.gclock'); if (!left) return doneMake(true);
  if (!b || b.dataset.s === String(left)) return;
  b.dataset.s = left; b.style.setProperty('--p', left / R.LOOK_SECONDS * 100 + '%'); b.classList.toggle('low', left <= 10); b.querySelector('b').textContent = left;
  if (left === 30 || left === 10) box.querySelector('.gsay').textContent = `${left} seconds left`;
}
function finish(look, byClock) { delete G.turn; clearTimeout(lapse); R.wear(G.state, look, today()); G.lookNew = 1; late = byClock; save(); sendLook(); }
function doneMake(byClock, look = G.turn.look) {
  clearInterval(mk.clock); mk = null; finish(look, byClock); BKSOUND.play('points', 1);
  draw(); box.querySelector('.gpic')?.focus();
}
function maker() {
  const A = BKAVATAR, o = A.read(G.turn.look), parts = GROUPS[mk.group], under = mk.group === 'Bottoms' && o.top >= A.FULL;
  const tile = (k, i) => { const on = `data-mk="${k}:${i}" aria-pressed="${o[k] === i}" aria-label="${esc(A.name(k, i))}" title="${esc(A.name(k, i))}"`;
    return A.COLORS[k] ? `<button class="gsw" ${on} style="background:${A.COLORS[k][i][1]}"></button>` : `<button class="gtile" ${on}>${A.svg(A.write({ ...o, ...(k === 'hair' ? { hat: 0 } : {}), [k]: i }), CROP[k] ?? 'face')}</button>`; };
  return `<div class="gmake"><div class="gstage"><div class="gdoll big" role="img" aria-label="Your picture so far">${A.svg(G.turn.look)}</div>
     <div class="gclock"><b>${R.LOOK_SECONDS}</b><span>seconds left</span><u></u></div><span class="gsay" role="status"></span>
     <div class="gbtns"><button class="btn pri" data-a="picok">Save picture</button><button class="btn" data-a="picdice">Surprise me</button>${lookOf(G.state) ? '<button class="btn" data-a="picno">Keep my old one</button>' : ''}</div></div>
    <div class="gparts"><div class="ggroups" role="group" aria-label="Parts of the picture">${Object.keys(GROUPS).map(n => `<button class="btn" data-mg="${n}" aria-pressed="${n === mk.group}">${n}</button>`).join('')}</div>
     <div class="gopts">${under ? `<p class="note">The ${esc(A.name('top', o.top).toLowerCase())} covers these. Pick another top to see them.</p>` : ''}${parts.flatMap(k => (A.SETS[k] || [['', Array.from({ length: R.LOOK[k] }, (_, i) => i)]]).map(([set, list]) => `<h3>${set ? `${set} ${PART[k].toLowerCase()}` : PART[k]}</h3><div class="gset" role="group" aria-label="${set || PART[k]}">${list.map(i => tile(k, i)).join('')}</div>`)).join('')}</div></div></div>`;
}
function picBox() {
  const look = lookOf(G.state), l = level(), ready = R.lookReady(G.state, today()), n = l < R.LEVELS ? Math.ceil((R.need[l] - G.state.pts) / R.RIGHT) : 0;
  const rule = `You get one turn of ${R.LOOK_SECONDS} seconds, and the clock keeps going if you leave.`;
  const text = G.turn ? 'Your clock is still going!' : !look ? `Make a little person for your profile, with lots of clothes to choose from. ${rule}` : ready ? `You can change your picture. ${rule}`
    : `${SOCIAL ? 'This is what friends see on your profile.' : 'This is your little person.'} ${n ? `You can change it when you reach level ${l + 1}, about ${plural(n, 'right answer')} away.` : 'You can change it again tomorrow.'}`;
  return `<h3>Profile picture</h3><div class="gpic" tabindex="-1">${look ? `<div class="gdoll" role="img" aria-label="Your profile picture">${BKAVATAR.svg(look)}</div>` : ''}<div>${late ? '<p class="gmsg" role="status">Time is up! We saved your picture as it was.</p>' : ''}
    <p>${text}</p>${G.turn || ready ? `<button class="btn${look && !G.turn ? '' : ' pri'}" data-a="pic">${G.turn ? 'Keep going' : look ? 'Change my picture' : 'Make my picture'}</button>` : ''}</div></div>`;
}
function you() {
  if (mk) return maker();
  const x = G.all?.me, K = R.KINDS, row = k => `<tr><th scope="row">${K[k].name}</th><td>${R.PLAY}</td><td>${k === 'mission' ? '' : K[k].stars ? [...K[k].stars].reverse().join(', ') : R.RIGHT}</td></tr>`;
  return `<div class="gscroll gyou">${message ? `<p class="gmsg" role="alert">${esc(message)}</p>` : ''}${picBox()}
   ${G.token && x ? `<h3>Player</h3>${nameBox(x.name)}` : SOCIAL ? '<h3>Player</h3><p>Your points are saved in this browser. Sign in to keep them on every device and add friends.</p><button class="btn pri" data-tab="friends">Sign in</button>' : '<p>Your points are saved in this browser.</p>'}
   <h3>How to get points</h3><table><thead><tr><th scope="col">Game</th><th scope="col">For playing</th><th scope="col">If you get it right</th></tr></thead><tbody>${['daily', 'organ', 'past', 'quest', 'mission'].map(row).join('')}</tbody></table>
   <p>In Mystery organs you get ${R.KINDS.organ.stars[2]} points with one clue, ${R.KINDS.organ.stars[1]} with two and ${R.KINDS.organ.stars[0]} with all three. A wrong answer costs as much as a clue. After two you get four choices, and you can keep trying.</p>
   <p>${R.PER_LEVEL} right answers worth ${R.RIGHT} points take you up one level. Wrong answers still count, but if every answer is wrong it takes ${R.PER_LEVEL * R.RIGHT / R.PLAY}. Solve the Mystery of the day on days in a row for up to +${R.STREAK_MAX} extra each day.${SOCIAL ? ` Winning a challenge gives +${R.DUEL.win}.` : ''}</p>
   <p class="note">Each game gives points for a set number of plays a day. After that you can keep playing for fun.</p>
   ${G.token && x ? `<h3>Account</h3><div class="gbtns"><button class="btn" data-a="out">Sign out</button><button class="btn" data-a="leave">${sure === 'leave' ? 'Yes, delete everything' : 'Delete my account'}</button></div>${sure === 'leave' ? '<p class="gmsg">This deletes your points, friends and challenges for good.</p>' : ''}` : ''}</div>`;
}
let gsi = null;
function googleButton() {
  if (!GOOGLE) { box.querySelector('#gsi').textContent = 'Sign-in is not set up yet.'; return; }
  gsi ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.onload = () => { google.accounts.id.initialize({ client_id: GOOGLE, callback: r => login(r.credential) }); ok(); }; s.onerror = () => { gsi = null; no(); }; document.head.append(s); });
  gsi.then(() => { const el = box.querySelector('#gsi'); if (el && !el.firstChild) google.accounts.id.renderButton(el, { theme: 'filled_black', size: 'large', text: 'signin_with' }); }).catch(() => { const el = box.querySelector('#gsi'); if (el) el.textContent = 'Google sign-in could not load. Check your connection and try again.'; });
}
const login = credential => act('login', { credential, state: G.state, invite }, x => { if (inviteCode()) history.replaceState(null, '', location.pathname); G.token = x.token; G.queue = []; G.seen = Math.max(G.seen, level()); save(); chip(); sendLook(); });

const copy = async (text, btn, done) => { const old = btn.textContent; try { await navigator.clipboard.writeText(text); btn.textContent = done; } catch (e) { btn.textContent = text; return; } setTimeout(() => (btn.textContent = old), 1800); };
const home = () => location.origin.startsWith('http') && !DEMO ? location.origin + location.pathname : 'https://bodykingdom.org/';
function click(e) {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.lv) { pickL = +d.lv; draw(); return; }
  if (d.unf) { const id = +d.unf; if (sure === id) { sure = false; who = null; act('unfriend', { id }); } else { sure = id; draw(); } return; }
  if (d.a === 'leave') { if (sure === 'leave') { sure = false; act('leave', {}, () => { signedOut(); delete G.turn; delete G.lookNew; G.state = R.fresh(); G.seen = 1; save(); chip(); }); } else { sure = 'leave'; draw(); } return; }
  sure = false;
  if (d.mk) { const [k, i] = d.mk.split(':'); G.turn.look = BKAVATAR.write({ ...BKAVATAR.read(G.turn.look), [k]: +i }); save(); draw(); box.querySelector(`[data-mk="${d.mk}"]`).focus(); }
  else if (d.mg) { mk.group = d.mg; box.querySelector('.gopts').scrollTop = 0; draw(); box.querySelector(`[data-mg="${d.mg}"]`).focus(); }
  else if (d.a === 'pic') startMake();
  else if (d.a === 'picok') doneMake(false);
  else if (d.a === 'picdice') { G.turn.look = BKAVATAR.random(); save(); draw(); box.querySelector('[data-a=picdice]').focus(); }
  else if (d.a === 'picno') doneMake(false, lookOf(G.state)); // this ends the turn too
  else if (d.tab) { tab = d.tab; nm = null; stopMake(); pickL = level(); message = ''; draw(); if (tab === 'journey') toMe(); box.querySelector(`[data-tab=${tab}]`).focus(); }
  else if (d.who) { who = +d.who; draw(); box.querySelector('.ghero').scrollIntoView({ block: 'nearest' }); }
  else if (d.duel) act('duel', { to: +d.duel });
  else if (d.yes || d.no) act('answer', { id: +(d.yes || d.no), yes: !!d.yes });
  else if (d.go) { const du = G.all.duels.find(x => x.id === +d.go); if (du) { close(); BKMAP.organs({ id: du.id, seed: du.seed, name: du.name }); } }
  else if (d.a === 'close') close();
  else if (d.a === 'demoin') login('demo');
  else if (d.a === 'name') { nm = G.all.me.name.split(' '); tab = 'you'; message = ''; draw(); box.querySelector('[data-nm]').focus(); }
  else if (d.a === 'dice') { nm = R.makeName().split(' '); draw(); box.querySelector('[data-a=dice]').focus(); }
  else if (d.a === 'noname') { nm = null; message = ''; draw(); box.querySelector('[data-a=name]').focus(); }
  else if (d.a === 'invite') copy(`Be my friend on Body Kingdom! ${home()}#friend-${G.all.me.code}`, b, 'Copied');
  else if (d.a === 'out') { call('logout').catch(() => {}); signedOut(); delete G.turn; delete G.lookNew; G.state = R.fresh(); G.seen = 1; save(); chip(); draw(); }
}
function submit(e) {
  e.preventDefault();
  if (nm) { act('rename', { name: nm.join(' ') }, () => { nm = null; }).then(() => box.querySelector('[data-a=name]')?.focus()); return; }
  const c = e.target.code.value.trim(); if (c) act('friend', { code: c }, () => { if (inviteCode()) history.replaceState(null, '', location.pathname); });
}

// after a challenge round
function duelDone(id, score) { open('friends'); act('score', { id, score }, () => { who = null; }); }
function share(btn, stars) {
  const text = `Body Kingdom, Mystery of the day: ${'★'.repeat(stars)}${'☆'.repeat(5 - stars)}\nI am level ${level()}, ${ANIMALS[level() - 1].n}. Can you guess what the body is doing?\n${home()}`;
  if (navigator.share && matchMedia('(pointer:coarse)').matches) navigator.share({ text }).catch(() => {}); else copy(text, btn, 'Copied');
}

R.roll(G.state, today());
window.BKGAME = { event, hold, busy, open, level, duelDone, share, ready() {
  document.getElementById('lvl').onclick = () => open(document.getElementById('lvl').classList.contains('ping') ? 'friends' : 'journey');
  turnCheck(); chip(); if (G.token) flush().then(() => call('me')).then(x => { take(x); sendLook(); }).catch(e => e.status === 401 && signedOut());
  if (SOCIAL && inviteCode()) open('friends');
  if (location.hash === '#journey') { history.replaceState(null, '', location.pathname); open('journey'); } // back from animal.html
  addEventListener('online', flush);
} };
}
