// Draws a worksheet from worksheets.js. Used by worksheet.html (to fill in), and by classroom.html (preview, print and answer key).
const SHEET = (() => {
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const abc = i => String.fromCharCode(65 + i);
const list = w => w.parts.flatMap(p => p.q);
const blanks = q => q.rows.map(r => r.map((c, i) => c === '' && i > 0 ? i : -1).filter(i => i >= 0));
// every place a student can write, as "question.row.cell"
const fields = w => list(w).flatMap((q, i) => q.t === 'graph' ? [] : q.t === 'match' ? q.items.map((_, r) => `${i}.${r}`) : q.t === 'table' ? blanks(q).flatMap((b, r) => b.map(c => `${i}.${r}.${c}`)) : [`${i}`]);
const done = (w, a = {}) => fields(w).filter(f => String(a[f] ?? '').trim()).length;

function graph(q, value) { // value(row, col) gives a number or null
  const W = 560, H = 260, l = 46, r = 14, t = 14, b = 30, [lo, hi] = q.y, n = q.x.length;
  const X = i => l + (W - l - r) * (i + .5) / n, Y = v => t + (H - t - b) * (1 - (v - lo) / (hi - lo));
  let s = '';
  for (let v = lo; v <= hi; v += 20) s += `<line class="gl" x1="${l}" x2="${W - r}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${l - 8}" y="${Y(v) + 4}" text-anchor="end">${v}</text>`;
  q.x.forEach((x, i) => { s += `<line class="gl" x1="${X(i)}" x2="${X(i)}" y1="${t}" y2="${H - b}"/><text x="${X(i)}" y="${H - 9}" text-anchor="middle">${esc(x)}</text>`; });
  q.series.forEach(([, c, cells], k) => {
    const p = cells.map(([row, col], i) => { const v = value(row, col); return v === null || v < lo || v > hi ? null : [X(i), Y(v)]; });
    for (let i = 1; i < p.length; i++) if (p[i - 1] && p[i]) s += `<line x1="${p[i - 1][0]}" y1="${p[i - 1][1]}" x2="${p[i][0]}" y2="${p[i][1]}" stroke="${c}" stroke-width="3"${k ? ' stroke-dasharray="7 5"' : ''}/>`;
    for (const d of p) if (d) s += `<circle cx="${d[0]}" cy="${d[1]}" r="5" fill="${c}"/>`;
  });
  return `<div class="gkey"><span>${esc(q.unit)}</span>${q.series.map(([m, c], k) => `<span><i style="border-top:3px ${k ? 'dashed' : 'solid'} ${c}"></i>${esc(m)}</span>`).join('')}</div><svg class="graph" viewBox="0 0 ${W} ${H}" role="img" aria-label="Graph of ${esc(q.unit)}">${s}</svg>`;
}
const num = s => { const m = String(s ?? '').replace(/,/g, '').match(/-?\d+(\.\d+)?/); return m ? +m[0] : null; };

// mode: 'fill' (inputs), 'print' (lines to write on, with any typed answers), 'key' (answers shown)
function html(w, { mode = 'fill', a = {}, key = null } = {}) {
  const all = list(w), K = i => key?.k[i], fill = mode === 'fill', val = f => a[f] ?? '';
  const ans = t => `<span class="ans">${esc(t)}</span>`;
  const line = (f, label) => fill ? `<input type="text" data-a="${f}" value="${esc(val(f))}" aria-label="${esc(label)}" autocomplete="off">` : `<span class="rule">${esc(val(f))}</span>`;
  const body = (q, i) => {
    const k = K(i);
    if (q.t === 'pick') return `<div class="opts" role="radiogroup" aria-label="${esc(q.q)}">${q.o.map((o, j) => fill ? `<label><input type="radio" name="q${i}" data-a="${i}" value="${j}"${val(i) === String(j) ? ' checked' : ''}><span>${esc(o)}</span></label>` : `<div class="opt${(k ? k.a === j : val(i) === String(j)) ? ' yes' : ''}"><i></i>${esc(o)}</div>`).join('')}</div>`;
    if (q.t === 'match') {
      const name = o => q.letters ? abc(o) : q.opts[o];
      const legend = q.letters ? `<ol class="abc">${q.opts.map(o => `<li>${esc(o)}</li>`).join('')}</ol>` : fill || k ? '' : `<p class="choose">Choose from: ${q.opts.map(esc).join(' · ')}</p>`;
      return legend + `<div class="match${q.letters ? ' two' : ''}">${q.items.map((m, r) => { const f = `${i}.${r}`;
        return `<div>${fill ? `<select data-a="${f}" aria-label="${esc(m)}"><option value=""></option>${q.opts.map((o, j) => `<option value="${j}"${val(f) === String(j) ? ' selected' : ''}>${q.letters ? abc(j) + '. ' : ''}${esc(o)}</option>`).join('')}</select>` : k ? ans(name(k.a[r])) : `<span class="rule sm">${val(f) === '' ? '' : esc(name(+val(f)))}</span>`}<span>${esc(m)}</span></div>`; }).join('')}</div>`;
    }
    if (q.t === 'table') {
      const b = blanks(q);
      return `<div class="tb"><table class="${q.long ? 'long' : ''}"><thead><tr>${q.cols.map(c => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${q.rows.map((r, ri) => `<tr>${r.map((c, ci) => { const f = `${i}.${ri}.${ci}`, label = `${r[0]}: ${q.cols[ci]}`;
        if (!ci) return `<th scope="row">${esc(c)}</th>`;
        const at = b[ri].indexOf(ci), l = ` data-l="${esc(q.cols[ci])}"`; if (at < 0) return `<td${l}>${esc(c)}</td>`;
        return `<td${l}>${k ? ans(k.a[ri][at]) : fill ? (q.long ? `<textarea rows="3" data-a="${f}" aria-label="${esc(label)}">${esc(val(f))}</textarea>` : `<input type="text" data-a="${f}" value="${esc(val(f))}" aria-label="${esc(label)}" autocomplete="off">`) : esc(val(f))}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div>`;
    }
    if (q.t === 'graph') { // reads the table it belongs to
      const src = all[q.of], b = blanks(src), get = (r, c) => num(key ? K(q.of).a[r][b[r].indexOf(c)] : a[`${q.of}.${r}.${c}`]);
      return `${fill ? '<p class="how">The graph draws itself as you fill in the table.</p>' : ''}<div data-graph="${i}">${graph(q, get)}</div>${k ? `<p>${ans(k.a)}</p>` : ''}`;
    }
    if (k) return `<p>${ans(k.a)}</p>`;
    if (q.t === 'lines') return fill ? `<textarea rows="${q.n}" data-a="${i}" aria-label="${esc(q.q)}">${esc(val(i))}</textarea>` : val(i) ? `<p class="typed">${esc(val(i))}</p>` : '<div class="write"></div>'.repeat(q.n);
    return line(`${i}`, q.q);
  };
  let i = -1;
  return w.parts.map(p => `<section class="part"><h3>${esc(p.h)}</h3><ol start="${i + 2}">${p.q.map(q => { i++; const k = K(i);
    return `<li class="q"><p class="ask">${esc(q.q)}</p>${q.go && fill ? `<button type="button" class="go" data-go="${i}">${esc(q.go[0])}</button>` : ''}${body(q, i)}${k?.look ? `<p class="look"><b>Look for:</b> ${k.look.map(esc).join('. ')}.</p>` : ''}${k?.see ? `<p class="see"><b>Where:</b> ${esc(k.see)}</p>` : ''}</li>`; }).join('')}</ol></section>`).join('');
}
// a sheet of paper: title, name lines, how to open the simulation, questions
function paper(w, { a, key } = {}) {
  return `<article class="paper${key ? ' answers' : ''}"><header><div><b>Body Kingdom</b><span>${key ? 'Answer key' : 'Worksheet'} · DOK ${w.dok}: ${DOK[w.dok].n} · TEKS ${w.teks.join(', ')}</span></div>${key ? '' : '<div class="who"><span>Name</span><span>Class</span><span>Date</span></div>'}</header>
  <h2>${esc(w.n)}</h2><p>${key ? esc(key.note || '') : `Open <b>bodykingdom.org</b>, press <b>Class</b>, and pick this worksheet. ${esc(w.how)}`}</p>${html(w, { mode: key ? 'key' : 'print', a, key })}${key && w.dok === 3 ? rubric() : ''}</article>`;
}
const rubric = () => `<section class="part rub"><h3>Scoring guide for each analysis question</h3><table><tbody>${RUBRIC.map(([n, t]) => `<tr><th scope="row">${n}</th><td>${esc(t)}</td></tr>`).join('')}</tbody></table></section>`;
function print(inner) {
  let box = document.getElementById('paper'); if (!box) { box = document.createElement('div'); box.id = 'paper'; document.body.append(box); }
  box.innerHTML = inner; window.print();
}
// plain text, for pasting into Google Classroom
function text(w, a) {
  let s = `${w.n} (Body Kingdom, DOK ${w.dok})\n`;
  list(w).forEach((q, i) => { if (q.t === 'graph') return; s += `\n${i + 1}. ${q.q}\n`;
    const v = f => String(a[f] ?? '').trim() || '(blank)';
    if (q.t === 'pick') s += (a[i] === undefined ? '(blank)' : q.o[+a[i]]) + '\n';
    else if (q.t === 'match') q.items.forEach((m, r) => { const x = a[`${i}.${r}`]; s += `${m}: ${x === undefined || x === '' ? '(blank)' : q.opts[+x]}\n`; });
    else if (q.t === 'table') blanks(q).forEach((b, r) => { s += `${q.rows[r][0]}: ${b.map(c => `${q.cols[c]}: ${v(`${i}.${r}.${c}`)}`).join('; ')}\n`; });
    else s += v(i) + '\n'; });
  return s;
}
// answers stay in this browser
const load = () => { try { return JSON.parse(localStorage.getItem('bkWork')) || {}; } catch { return {}; } };
const save = all => { try { localStorage.setItem('bkWork', JSON.stringify(all)); return true; } catch { return false; } };
return { esc, list, fields, done, html, paper, print, text, load, save, rubric, num, graph, blanks };
})();
