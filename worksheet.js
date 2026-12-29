// worksheet.html#id: one worksheet beside the live body map. The map is index.html?class in a frame.
// The two talk with messages: this page sends { bkGo: place }, the map sends { bkRead: readings } (see classGo and classTell in app.js).
{
const $ = s => document.querySelector(s), { esc } = SHEET, sim = $('#sim');
const READ = [['hr', 'Heart', 'beats/min', 0], ['br', 'Breathing', 'breaths/min', 0], ['ox', 'Oxygen', '%', 0], ['gl', 'Blood sugar', 'mg/dL', 0], ['tp', 'Temperature', '°C', 1]];
let w, a = {}, ready = false, wait = null, sure = 0;

const send = place => sim.contentWindow.postMessage({ bkGo: place }, '*');
// on a phone the body appears first, then moves, so it knows how much room it has
function go(place) { tab('sim'); if (ready) setTimeout(send, 120, place); else wait = place; }
function tab(t) { document.body.dataset.tab = t; for (const b of document.querySelectorAll('[data-tab]')) if (b.tagName === 'BUTTON') b.setAttribute('aria-pressed', b.dataset.tab === t); }

function show() {
  w = WORKSHEETS.find(x => x.id === location.hash.slice(1)); if (!w) { location.replace('classroom.html'); return; }
  a = SHEET.load()[w.id] || {}; document.title = `${w.n} · Body Kingdom`;
  $('#side').innerHTML = `<header><a href="classroom.html#student">All worksheets</a><span id="prog" role="status"></span></header>
  <div id="scroll" class="sheet"><h1>${esc(w.n)}</h1><p class="how">${esc(w.how)}</p><button type="button" class="btn pri" id="start">${esc(w.start[0])}</button>${SHEET.html(w, { a })}
  <section id="hand"><h3>Hand it in</h3><p>Print it, save it as a PDF, or copy your answers and paste them where your teacher asked. Your name is not saved here, so write it on what you hand in.</p><div class="does"><button type="button" class="btn pri" id="print">Print or save as PDF</button><button type="button" class="btn" id="copy">Copy my answers</button><button type="button" class="btn" id="clear">Clear my answers</button></div><textarea id="out" rows="6" readonly hidden aria-label="Your answers as text"></textarea></section></div>
  ${w.read ? `<div id="read" aria-label="Live readings from the body"><div class="hd"><span id="stop">Live readings</span><b id="steady"></b></div><dl>${READ.map(([k, n, u]) => `<div><dt>${n}</dt><dd id="r_${k}">–</dd><small>${u}</small></div>`).join('')}</dl></div>` : ''}`;
  if (w.read) $('#side header').after($('#read'));
  document.body.style.setProperty('--read', w.read ? $('#read').offsetHeight + 'px' : '0px');
  sure = 0; prog(); tab('sheet'); if (ready) send({ home: 1 });
}
function prog() { const n = SHEET.fields(w).length, d = SHEET.done(w, a); $('#prog').textContent = d === n ? 'All filled in' : `${d} of ${n} filled in`; }
function regraph() { SHEET.list(w).forEach((q, i) => { if (q.t === 'graph') $(`[data-graph="${i}"]`).innerHTML = SHEET.graph(q, (r, c) => SHEET.num(a[`${q.of}.${r}.${c}`])); }); }

$('#side').addEventListener('input', e => { const f = e.target.dataset.a; if (f === undefined) return; a[f] = e.target.value; const all = SHEET.load(); all[w.id] = a; if (!SHEET.save(all)) $('#prog').textContent = 'This browser is not saving. Print before you close.'; else prog(); regraph(); });
$('#side').addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.id === 'start') go(w.start[1]);
  if (b.dataset.go) go(SHEET.list(w)[b.dataset.go].go[1]);
  if (b.id === 'print') SHEET.print(SHEET.paper(w, { a }));
  if (b.id === 'copy') { const t = SHEET.text(w, a); try { await navigator.clipboard.writeText(t); b.textContent = 'Copied'; setTimeout(() => { b.textContent = 'Copy my answers'; }, 2500); } catch { const o = $('#out'); o.hidden = false; o.value = t; o.select(); } }
  if (b.id === 'clear') { if (!sure) { sure = 1; b.textContent = 'Press again to clear everything'; setTimeout(() => { sure = 0; if (b.isConnected) b.textContent = 'Clear my answers'; }, 4000); return; } const all = SHEET.load(); delete all[w.id]; SHEET.save(all); show(); }
});
$('#tabs').onclick = e => { const t = e.target.dataset.tab; if (t) tab(t); };
addEventListener('message', e => {
  if (e.source !== sim.contentWindow || !e.data?.bkRead) return; const r = e.data.bkRead;
  if (!ready) { ready = true; if (wait) { send(wait); wait = null; } }
  if (!w?.read) return;
  for (const [k, , , f] of READ) $('#r_' + k).textContent = (+r[k]).toFixed(f);
  $('#read').classList.toggle('moving', !r.steady); $('#steady').textContent = r.steady ? 'steady' : 'changing…';
  $('#stop').textContent = r.stop ? `${r.name}, stop ${r.stop}` : 'Resting';
});
addEventListener('hashchange', show);
show();
}
