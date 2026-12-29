// Runs the server on this computer with a throwaway database and a pretend Google, and plays through everything.
//   npm install && npm test
import { spawn } from "node:child_process";
import http from "node:http";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import "../game-rules.js";
const dir = path.dirname(fileURLToPath(import.meta.url)), store = mkdtempSync(path.join(tmpdir(), "bk-game-"));
const wr = process.env.WRANGLER ? [process.execPath, [process.env.WRANGLER]] : ["npx", ["wrangler"]];
const run = a => spawn(wr[0], [...wr[1], ...a], { cwd: dir, env: { ...process.env, CI: "1", WRANGLER_SEND_METRICS: "false" }, shell: process.platform === "win32" });
// mystery organs: every extra clue costs points, a miss still counts as a play, and other star counts are refused
const organ = r => { const s = BKRULES.fresh(); BKRULES.apply(s, { k: "organ", r: 0 }, 9); if (r) BKRULES.apply(s, { k: "organ", r }, 9); return s.pts; };
assert.deepEqual([0, 1, 2, 3, 4, -1, 1.5].map(organ), [10, 15, 20, 30, 10, 10, 10]);
// the pretend Google
const kp = await crypto.subtle.generateKey({ name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" }, true, ["sign", "verify"]);
const jwk = { ...(await crypto.subtle.exportKey("jwk", kp.publicKey)), kid: "test" };
const fake = http.createServer((q, r) => { r.setHeader("content-type", "application/json"); r.end(JSON.stringify({ keys: [jwk] })); }).listen(8799);
const u = x => Buffer.from(typeof x === "string" ? x : JSON.stringify(x)).toString("base64url");
const google = async (sub, o = {}) => { const t = u({ alg: "RS256", kid: "test" }) + "." + u({ iss: "https://accounts.google.com", aud: "test-client", sub, exp: Date.now() / 1000 + 600, email: "someone@example.com", ...o }); return t + "." + Buffer.from(await crypto.subtle.sign("RSASSA-PKCS1-v1_5", kp.privateKey, new TextEncoder().encode(t))).toString("base64url"); };

await new Promise((ok, no) => run(["d1", "execute", "body-kingdom-game", "--local", "--persist-to", store, "--file", "schema.sql"]).on("close", c => (c ? no(new Error("schema failed")) : ok())));
const dev = run(["dev", "--port", "8798", "--persist-to", store, "--var", "GOOGLE_CLIENT_ID:test-client", "--var", "INVITE_ONLY:yes", "--var", "GOOGLE_CERTS:http://127.0.0.1:8799/"]);
let log = ""; dev.stdout.on("data", d => (log += d)); dev.stderr.on("data", d => (log += d));
const call = async (name, body = {}, token, origin = "http://localhost:8000") => { const r = await fetch("http://127.0.0.1:8798/" + name, { method: "POST", headers: { Origin: origin, "Content-Type": "application/json", ...(token ? { Authorization: "Bearer " + token } : {}) }, body: JSON.stringify(body) }); return { s: r.status, ...(await r.json()) }; };
try {
  for (let i = 0; ; i++) { try { await call("me"); break; } catch (e) { if (i > 60) throw e; await new Promise(r => setTimeout(r, 500)); } }
  const day = Math.floor(Date.now() / 864e5);
  assert.equal((await call("me")).s, 401);
  assert.equal((await call("login", {}, null, "https://evil.example")).s, 403);
  for (const o of [{ aud: "other" }, { iss: "evil" }, { exp: 1 }]) assert.equal((await call("login", { credential: await google("1", o) })).s, 401);
  const good = await google("1"); assert.equal((await call("login", { credential: good.slice(0, -6) + "AAAAAA" })).s, 401);
  assert.equal((await call("login", { credential: "x" })).s, 401);
  const a = await call("login", { credential: good, state: { pts: 300, day, wkPts: 300, streak: 2, last: day - 1, c: {} } });
  // only the first player can join without an invite
  assert.equal((await call("login", { credential: await google("2") })).s, 403); assert.equal((await call("login", { credential: await google("2"), invite: "ZZZZZZ" })).s, 403);
  const guest = await call("login", { credential: await google("3"), invite: a.me.code.toLowerCase() }); assert.ok(guest.isNew); assert.equal(guest.sent[0].id, a.me.id); assert.equal(guest.friends.length, 0);
  await call("leave", {}, guest.token);
  const b = await call("login", { credential: await google("2"), invite: a.me.code }); await call("unfriend", { id: a.me.id }, b.token);
  assert.ok(a.isNew && a.token && a.me.state.pts === 300 && BKRULES.nameOk(a.me.name));
  assert.ok(!JSON.stringify(a).includes("example.com") && !JSON.stringify(a).includes("google"));
  const again = await call("login", { credential: await google("1") }); assert.equal(again.isNew, false); assert.equal(again.me.id, a.me.id);
  // points, and no double counting
  const ev = (k, ref, r, d = day) => ({ k, ref: String(ref), r, day: d });
  let x = await call("play", { events: [ev("daily", day, 0), ev("daily", day, 2), ev("daily", day, 0), ev("daily", day, 2)] }, a.token);
  assert.equal(x.me.state.pts, 300 + 10 + 20 + 10); assert.equal(x.me.state.streak, 3);
  x = await call("play", { events: [ev("organ", "", 1), ev("daily", day + 9, 0, day + 9), ev("nope", "", 0), ev("__proto__", "", 0), null, ev("mission", "pizza", 2)] }, a.token); assert.equal(x.me.state.pts, 340);
  await Promise.all(Array.from({ length: 5 }, () => call("play", { events: [ev("organ", "", 0)] }, a.token)));
  x = await call("me", {}, a.token); assert.equal(x.me.state.pts, 390);
  // friends need a yes
  assert.equal((await call("friend", { code: "ZZZZZZ" }, a.token)).s, 404); assert.equal((await call("friend", { code: a.me.code }, a.token)).s, 400);
  assert.equal((await call("duel", { to: b.me.id }, a.token)).s, 400);
  x = await call("friend", { code: b.me.code.toLowerCase() }, a.token); assert.equal(x.sent.length, 1); assert.equal(x.friends.length, 0);
  await call("answer", { id: b.me.id, yes: true }, a.token); assert.equal((await call("me", {}, a.token)).friends.length, 0); // can't say yes for them
  x = await call("answer", { id: a.me.id, yes: true }, b.token); assert.equal(x.friends[0].pts, 390); assert.equal(x.friends[0].streak, 3);
  // challenge
  x = await call("duel", { to: b.me.id }, a.token); const d = x.duels[0]; assert.equal((await call("duel", { to: a.me.id }, b.token)).s, 400);
  x = await call("score", { id: d.id, score: 12 }, a.token); assert.equal(x.me.state.pts, 390);
  x = await call("me", {}, b.token); assert.equal(x.duels[0].theirs, null); assert.equal(x.duels[0].played, true); assert.equal(x.duels[0].seed, d.seed);
  x = await call("score", { id: d.id, score: 9 }, b.token); assert.equal(x.duels[0].theirs, 12); assert.equal(x.me.state.pts, 10);
  await call("score", { id: d.id, score: 15 }, b.token); x = await call("me", {}, a.token); assert.equal(x.me.state.pts, 420); assert.equal(x.duels[0].theirs, 9);
  assert.equal((await call("rename", { name: "Real Person" }, a.token)).s, 400); assert.equal((await call("rename", { name: "Cosmic Otter 42" }, a.token)).me.name, "Cosmic Otter 42");
  // pictures: only codes from the list, friends see them, points stay as they were, and one made before signing in comes along
  const look = "0".repeat(Object.keys(BKRULES.LOOK).length), pts = (await call("me", {}, a.token)).me.state.pts;
  for (const bad of [undefined, 5, "", "<svg>", look + "0", "z" + look.slice(1), look.slice(1) + "-", [look]]) assert.equal((await call("look", { look: bad }, a.token)).s, 400);
  assert.equal((await call("look", { look }, null)).s, 401);
  x = await call("look", { look }, a.token); assert.equal(x.me.state.look, look); assert.equal(x.me.state.pts, pts);
  // one picture a level: the same one again is fine, another one has to wait for the next level
  const look2 = "1" + look.slice(1), lv = BKRULES.levelOf(pts);
  assert.equal(x.me.state.lookLv, lv); assert.equal((await call("look", { look }, a.token)).s, 200); assert.equal((await call("look", { look: look2 }, a.token)).s, 409);
  { const s = { ...BKRULES.fresh(), pts: 300 }; BKRULES.wear(s, look, 9); assert.ok(!BKRULES.lookReady(s, 99)); s.pts = 600; assert.ok(BKRULES.lookReady(s, 9)); s.pts = 1e6; BKRULES.wear(s, look, 9); assert.ok(!BKRULES.lookReady(s, 9) && BKRULES.lookReady(s, 10)); assert.ok(BKRULES.lookReady({ pts: 0, look }, 9)); }
  assert.equal((await call("me", {}, b.token)).friends[0].look, look); assert.equal(x.friends[0].look, undefined);
  x = await call("play", { events: [ev("organ", "", 0)] }, a.token); assert.equal(x.me.state.look, look);
  const c = await call("login", { credential: await google("4"), invite: a.me.code, state: { pts: 0, look } }); assert.equal(c.me.state.look, look);
  assert.equal((await call("me", {}, a.token)).asks[0].look, look); await call("leave", {}, c.token);
  // codes can't be guessed quickly, and that doesn't stop normal play
  let blocked = 0; for (let i = 0; i < 25; i++) if ((await call("friend", { code: "ZZZZZ" + i }, b.token)).s === 429) blocked++;
  assert.ok(blocked > 0); assert.equal((await call("me", {}, b.token)).s, 200);
  await call("logout", {}, again.token); assert.equal((await call("me", {}, again.token)).s, 401);
  await call("leave", {}, a.token); assert.equal((await call("me", {}, a.token)).s, 401); x = await call("me", {}, b.token); assert.equal(x.friends.length + x.duels.length, 0);
  console.log("All game server checks passed.");
} catch (e) { console.error(e); console.error(log.slice(-3000)); process.exitCode = 1; }
finally { dev.kill("SIGINT"); fake.close(); setTimeout(() => process.exit(), 1500); }
