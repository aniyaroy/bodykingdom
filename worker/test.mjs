// Runs the server on this computer with a pretend Claude, and checks that repeated questions reuse the saved answer.
//   npm install && npm test
import { spawn } from "node:child_process";
import http from "node:http";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { animalRules, isAnimal } from "./src/animal-prompt.js";
import { earlier, spaceRules, withEarlier } from "./src/space-prompt.js";
import { answerKey, normalize, readAnswer, saveAnswer, saveReport } from "./src/answers.js";

// Which questions count as the same
for (const q of ["What happens when I eat pizza?", "what happens if i eat pizza", "  I eat   PIZZA!! ", "What happens to my body when I eat pizza"]) assert.equal(normalize(q), "i eat pizza");
assert.equal(normalize("What happens if I don’t sleep?"), normalize("what happens when i don't sleep"));
assert.notEqual(normalize("I run 1.5 miles"), normalize("I run 15 miles"));
assert.notEqual(normalize("I eat pizza"), normalize("I don't eat pizza"));
assert.equal(normalize("what happens when"), "what happens when");
assert.notEqual(await answerKey("I eat pizza", ["model-a"]), await answerKey("I eat pizza", ["model-b"]));
assert.match(await answerKey("I eat pizza", []), /^a:[0-9a-f]{64}$/);
// Broken storage never gets in the way
const broken = { get: async () => { throw new Error("down"); }, put: async () => { throw new Error("full"); } };
const warn = console.warn; console.warn = () => {};
assert.equal(await readAnswer(broken, "k"), null);
await saveAnswer(broken, "k", {});
console.warn = warn;
// A report keeps the question and answer, and nothing else
const kept = {}, gone = []; await saveReport({ put: async (k, v) => { kept[k] = v; }, delete: async (k) => { gone.push(k); } }, "k", { q: "a", animal: undefined, text: "b" });
assert.match(Object.keys(kept)[0], /^r:\d{4}-/); assert.deepEqual(JSON.parse(Object.values(kept)[0]), { q: "a", text: "b" }); assert.deepEqual(gone, ["k"]);

// Animals: only real ones, and the rules hold only the parts that are drawn
assert.ok(isAnimal("ant")); for (const k of ["human", "unicorn", "constructor", "", null, {}]) assert.ok(!isAnimal(k));
const ant = animalRules("ant"); assert.match(ant.system, /inside an ant \(Ant\)/);
assert.ok(ant.schema.properties.steps.items.properties.hl.items.enum.includes("crop"));

// Ryan's Universe: its own rules, real places, and earlier questions cut to size
const sp = spaceRules(); assert.match(sp.system, /Ryan's Universe/); assert.ok(sp.schema.properties.go.enum.includes("saturn"));
assert.deepEqual(earlier("x"), []); assert.equal(earlier([1, null, { q: "a", a: "b" }, { q: "c".repeat(999), a: "d" }]).at(-1).q.length, 300); assert.equal(withEarlier("q", []), "q");

// The pretend Claude counts how often it is asked
let asked = 0, lastSystem = "";
const fake = http.createServer(async (req, res) => {
  let body = ""; for await (const c of req) body += c;
  const sent = JSON.parse(body), q = sent.messages[0].content; asked++; lastSystem = sent.system[0].text;
  const ok = !q.includes("France");
  if (lastSystem.includes("Ryan's Universe")) { const a = { ok, answer: "Space " + asked, sure: "Just imagine", go: "saturn", scene: { title: "T", dark: false, actors: [], beats: [] } }; res.setHeader("content-type", "application/json"); return res.end(JSON.stringify({ id: "msg_test", type: "message", role: "assistant", model: "test", content: [{ type: "text", text: JSON.stringify(a) }], stop_reason: "end_turn", stop_sequence: null, usage: { input_tokens: 1, output_tokens: 1 } })); }
  const mission = { ok, reply: "Answer " + asked, name: "Test", sys: "digestive", steps: ok ? [{ t: "Stop", time: "0 seconds", x: "Text", sys: "digestive", hl: ["stomach"], burst: [], rev: false, fx: { hr: 0, br: 0, ox: 0, en: 0, gl: 0, tp: 0, wa: 0 } }] : [] };
  res.setHeader("content-type", "application/json");
  res.end(JSON.stringify({ id: "msg_test", type: "message", role: "assistant", model: "test", content: [{ type: "text", text: JSON.stringify(mission) }], stop_reason: "end_turn", stop_sequence: null, usage: { input_tokens: 1, output_tokens: 1 } }));
}).listen(8797);

const dir = path.dirname(fileURLToPath(import.meta.url));
const dev = spawn("npx", ["wrangler", "dev", "--port", "8796", "--persist-to", mkdtempSync(path.join(tmpdir(), "bk-ask-")), "--var", "ANTHROPIC_API_KEY:test", "--var", "ANTHROPIC_BASE_URL:http://127.0.0.1:8797"], { cwd: dir, env: { ...process.env, CI: "1", WRANGLER_SEND_METRICS: "false" }, shell: process.platform === "win32", detached: process.platform !== "win32" });
let log = ""; dev.stdout.on("data", (d) => (log += d)); dev.stderr.on("data", (d) => (log += d));
const ask = async (q, animal, more) => { const r = await fetch("http://127.0.0.1:8796/", { method: "POST", headers: { Origin: "http://localhost:8000", "Content-Type": "application/json" }, body: JSON.stringify({ q, animal, ...more }) }); return { status: r.status, ...(await r.json()) }; };
try {
  for (let i = 0; ; i++) { try { await ask(""); break; } catch (e) { if (i > 60) throw e; await new Promise((r) => setTimeout(r, 500)); } }
  const first = await ask("What happens when I eat pizza?");
  assert.equal(first.status, 200); assert.equal(asked, 1);
  // Asking again, even in other words and many times, returns the same mission without Claude or the visitor limit
  for (let i = 0; i < 10; i++) assert.deepEqual(await ask(i % 2 ? "i eat pizza" : "what happens if I eat pizza"), first);
  assert.equal(asked, 1);
  // Redirects are not saved
  await ask("capital of France"); await ask("capital of France");
  assert.equal(asked, 3);
  // The same question about an animal is another question, with its own rules and its own saved answer
  const cat = await ask("I eat pizza", "cat");
  assert.equal(cat.animal, "cat"); assert.equal(first.animal, undefined); assert.equal(asked, 4); assert.match(lastSystem, /inside a cat/);
  assert.deepEqual(await ask("i eat pizza?", "cat"), cat); assert.equal(asked, 4);
  assert.equal((await ask("I eat pizza", "unicorn")).status, 400); assert.equal(asked, 4);
  // A report forgets the saved answer without asking Claude, and counts toward the limit
  const rep = await fetch("http://127.0.0.1:8796/", { method: "POST", headers: { Origin: "http://localhost:8000", "Content-Type": "application/json" }, body: JSON.stringify({ report: true, q: "I eat pizza", animal: "cat", text: "Bad" }) });
  assert.deepEqual(await rep.json(), { reported: true }); assert.equal(asked, 4);
  // New questions still count toward 6 a minute, and a saved answer still works after that
  assert.notDeepEqual(await ask("I eat pizza", "cat"), cat); assert.equal(asked, 5);
  assert.equal((await ask("one too many")).status, 429);
  assert.equal(asked, 5);
  assert.deepEqual(await ask("I eat pizza"), first);
  // The visitor limit is per minute, so space questions get a fresh visitor
  const space = (q, more) => fetch("http://127.0.0.1:8796/", { method: "POST", headers: { Origin: "http://localhost:8000", "Content-Type": "application/json", "CF-Connecting-IP": "203.0.113.9" }, body: JSON.stringify({ q, space: true, ...more }) }).then((r) => r.json());
  const s1 = await space("I eat pizza"); assert.equal(s1.space, true); assert.equal(s1.go, "saturn"); assert.equal(asked, 6); // not the body's saved answer
  assert.deepEqual(await space("i eat pizza?"), s1); assert.equal(asked, 6);
  const s2 = await space("i eat pizza", { before: [{ q: "a", a: "b" }] }); assert.notDeepEqual(s2, s1); assert.equal(asked, 7); // leans on another question: never the saved one, and not saved
  assert.deepEqual(await space("I eat pizza"), s1); assert.equal(asked, 7);
  console.log("All good");
} catch (e) { console.error(log); throw e; }
finally { if (process.platform === "win32") spawn("taskkill", ["/pid", String(dev.pid), "/t", "/f"]); else process.kill(-dev.pid); fake.close(); fake.closeAllConnections(); }
