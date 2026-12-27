// Writes worker/src/animals.json: what the Ask server knows about each animal (its drawn parts and their words).
// Run it after changing the inside-*.js files or the drawings:  node pipeline/animals/catalog.mjs
// The Ask server has to be deployed again afterwards.
import { readFileSync, writeFileSync } from "node:fs";

const root = new URL("../../", import.meta.url), read = (f) => readFileSync(new URL(f, root), "utf8");
const files = [...read("animal.html").matchAll(/<script src="(inside-[\w-]+\.js|animals\.js)"/g)].map((m) => m[1]);
const { ANIMALS, INSIDE, SYS } = new Function(files.map(read).join("\n") + "\nreturn { ANIMALS, INSIDE, SYS };")();

const out = {};
for (const { k, n } of ANIMALS) {
  const a = INSIDE[k]; if (!a) continue;
  const drawn = JSON.parse(read(`img/inside/${k}/map.json`)).organs;
  const organs = Object.fromEntries(Object.entries(a.o).filter(([o]) => drawn[o]).map(([o, w]) => [o, { n: w.n, s: a.sys?.[w.s] || SYS[w.s][0], t: w.t, ...(w.c ? { cell: 1 } : {}) }]));
  out[k] = { n, a: a.a, t: a.t, no: a.no, organs };
}
writeFileSync(new URL("worker/src/animals.json", root), JSON.stringify(out, null, 1) + "\n");
console.log(`${Object.keys(out).length} animals`);
