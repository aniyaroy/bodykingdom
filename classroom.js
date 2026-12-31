// classroom.html: the list of worksheets in student mode (#student) and teacher mode (#teacher).
{
const $ = s => document.querySelector(s), { esc } = SHEET;
let mode = 'student', open = null, keys = null;
const link = w => `worksheet.html#${w.id}`;
// the answers load only when someone opens teacher mode
const needKeys = () => keys ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'worksheet-keys.js'; s.onload = ok; s.onerror = () => { keys = null; s.remove(); no(); }; document.body.append(s); });

function studentRow(w, work) {
  const n = SHEET.fields(w).length, d = SHEET.done(w, work[w.id]);
  return `<li><a class="ws" href="${link(w)}"><span class="t"><b>${esc(w.n)}</b><span>${esc(w.about)}</span></span><span class="m">${d ? `<em style="--p:${d / n * 100}%"><i></i>${d === n ? 'All filled in' : `${d} of ${n} filled in`}</em>` : `About ${w.min} minutes`}</span><span class="btn pri">${d ? 'Continue' : 'Start'}</span></a></li>`;
}
function teacherRow(w) {
  const on = open === w.id;
  return `<li class="${on ? 'on' : ''}" id="${w.id}"><div class="ws"><span class="t"><b>${esc(w.n)}</b><span>${esc(w.about)}</span></span><span class="m">${w.min} minutes<br>TEKS ${w.teks.join(', ')}</span><button class="btn" data-open="${w.id}" aria-expanded="${on}">${on ? 'Close' : 'See answers'}</button></div>
  ${on ? `<div class="does"><button class="btn pri" data-print="${w.id}">Print worksheet</button><button class="btn" data-key="${w.id}">Print answer key</button><button class="btn" data-copy="${w.id}">Copy student link</button><a class="btn" href="${link(w)}">Try it as a student</a></div>${KEYS[w.id].note ? `<p class="tnote">${esc(KEYS[w.id].note)}</p>` : ''}<div class="sheet answers">${SHEET.html(w, { mode: 'key', key: KEYS[w.id] })}${w.dok === 3 ? SHEET.rubric() : ''}</div>` : ''}</li>`;
}
function draw() {
  const t = mode === 'teacher', work = SHEET.load();
  for (const b of document.querySelectorAll('[data-mode]')) b.setAttribute('aria-pressed', b.dataset.mode === mode);
  $('#intro').innerHTML = t
    ? '<p class="lead">Each worksheet opens beside the live body, so students find every answer by using it. They can type and hand in a PDF, or write on paper. Answers show here only. There is no password, so a curious student could open this side too.</p>'
    : '<p class="lead">Your worksheet opens next to the body. Click organs, play missions and zoom in to find the answers. What you type stays in this browser until you clear it.</p>';
  $('#sheets').innerHTML = [1, 2, 3].map(d => `<section class="dok" style="--c:${DOK[d].c}"><header><h2>${t ? `DOK ${d}: ` : ''}${DOK[d].n}</h2>${t ? `<p>${DOK[d].p}</p><button class="btn" data-all="${d}">Print all 5</button>` : ''}</header><ul>${WORKSHEETS.filter(w => w.dok === d).map(w => t ? teacherRow(w) : studentRow(w, work)).join('')}</ul></section>`).join('');
}
async function route() {
  mode = location.hash === '#teacher' ? 'teacher' : 'student';
  if (mode === 'teacher') try { await needKeys(); } catch { $('#intro').innerHTML = '<p class="lead">The answer keys could not load. Check your connection and reload the page.</p>'; $('#sheets').innerHTML = ''; return; }
  draw();
}
$('#modes').onclick = e => { const b = e.target.closest('[data-mode]'); if (!b) return; if (location.hash === '#' + b.dataset.mode) route(); else location.hash = b.dataset.mode; };
$('#sheets').onclick = async e => {
  const b = e.target.closest('button'); if (!b) return; const { open: o, print, key, copy, all } = b.dataset, w = WORKSHEETS.find(x => x.id === (o || print || key || copy));
  if (o) { open = open === o ? null : o; draw(); const li = document.getElementById(o); li.querySelector('[data-open]').focus({ preventScroll: true }); if (open) li.scrollIntoView({ block: 'start' }); }
  if (print) SHEET.print(SHEET.paper(w));
  if (key) SHEET.print(SHEET.paper(w, { key: KEYS[w.id] }));
  if (all) SHEET.print(WORKSHEETS.filter(x => x.dok === +all).map(x => SHEET.paper(x)).join(''));
  if (copy) { const url = new URL(link(w), location.href).href; try { await navigator.clipboard.writeText(url); b.textContent = 'Link copied'; } catch { b.outerHTML = `<input class="url" readonly value="${esc(url)}" aria-label="Student link">`; } setTimeout(() => { if (b.isConnected) b.textContent = 'Copy student link'; }, 2500); }
};
addEventListener('hashchange', route);
addEventListener('pageshow', e => { if (e.persisted) draw(); }); // coming back from a worksheet: show the new progress
route();
}
