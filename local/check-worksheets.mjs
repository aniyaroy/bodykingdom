// Checks the classroom answer keys against the simulation: node local/check-worksheets.mjs
// Every “quoted” phrase in worksheet-keys.js must still be on the map, and every answer must fit its question.
// Run it after changing a card, a mission or a worksheet. Live readings (heart, blood sugar...) are not checked here:
// if you change a mission's fx numbers in app.js, look at the worksheets that use that mission.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const need = createRequire(import.meta.url), { WORKSHEETS } = need('../worksheets.js'), { KEYS } = need('../worksheet-keys.js');
const clean = s => s.replace(/<\/?b>/g, '').replace(/\\'/g, "'").replace(/\s+/g, ' ').toLowerCase();
const map = clean(readFileSync(new URL('../app.js', import.meta.url), 'utf8')), bad = [];
let quotes = 0;
for (const w of WORKSHEETS) {
  const qs = w.parts.flatMap(p => p.q), ks = KEYS[w.id]?.k || [];
  if (qs.length !== ks.length) { bad.push(`${w.id}: ${qs.length} questions, ${ks.length} answers`); continue; }
  qs.forEach((q, i) => { const a = ks[i].a, at = `${w.id} question ${i + 1}`;
    if (q.t === 'pick' && !q.o[a]) bad.push(`${at}: no such choice`);
    if (q.t === 'match' && (a.length !== q.items.length || a.some(n => !q.opts[n]))) bad.push(`${at}: answers do not fit the items`);
    if (q.t === 'table') q.rows.forEach((r, j) => { if (r.slice(1).filter(c => c === '').length !== a[j]?.length) bad.push(`${at}: row ${j + 1} does not fit`); });
    if (w.dok === 3 && q.t === 'lines' && !ks[i].look) bad.push(`${at}: no scoring notes`);
    for (const [, s] of (ks[i].see || '').matchAll(/“([^”]+)”/g)) { quotes++; if (!map.includes(clean(s))) bad.push(`${at}: “${s}” is not in app.js`); }
  });
}
for (const d of [1, 2, 3]) if (WORKSHEETS.filter(w => w.dok === d).length !== 5) bad.push(`DOK ${d} does not have 5 worksheets`);
console.log(bad.length ? bad.join('\n') : `All good: ${WORKSHEETS.length} worksheets, ${quotes} quotes found on the map.`);
process.exit(bad.length ? 1 : 0);
