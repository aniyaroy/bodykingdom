// Body Kingdom game server: sign-in, points, friends and challenges.
// Points follow ../../game-rules.js, the same file the website uses.
import "../../game-rules.js";
const R = globalThis.BKRULES;

const ALLOWED_ORIGINS = ["https://bodykingdom.org", "https://www.bodykingdom.org", "https://aniyaroy.github.io", "http://localhost:8000"];
const MAX_FRIENDS = 50, MAX_OPEN_DUELS = 10, SESSION_DAYS = 90, DAY = 864e5;
const hits = new Map(); // best-effort limit per visitor

class Oops extends Error { constructor(status, msg) { super(msg); this.status = status; } }
const today = () => Math.floor(Date.now() / DAY);
const headers = origin => ({
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0],
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
  "Vary": "Origin",
});
const b64 = s => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
const hash = async s => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))].map(x => x.toString(16).padStart(2, "0")).join("");
const random = (alphabet, n) => { // alphabets here have 32 letters, so every letter is equally likely
  return [...crypto.getRandomValues(new Uint8Array(n))].map(x => alphabet[x % 32]).join("");
};
const LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no I, O, 0 or 1

// ---------- sign in with Google ----------
// Google checks the password and gives the browser a signed note. Here we check Google's signature on it.
let certs = { keys: [], until: 0, asked: 0 };
async function googleKey(kid, env) {
  // An unknown key can mean Google changed its keys, or a made-up note. Look again at most once every 10 seconds.
  if (Date.now() > certs.until || (!certs.keys.some(k => k.kid === kid) && Date.now() - certs.asked > 10_000)) {
    const r = await fetch(env.GOOGLE_CERTS || "https://www.googleapis.com/oauth2/v3/certs");
    if (!r.ok) throw new Oops(502, "Google sign-in is not answering. Try again in a moment.");
    certs = { keys: (await r.json()).keys, until: Date.now() + 36e5, asked: Date.now() };
  }
  return certs.keys.find(k => k.kid === kid);
}
async function googleId(token, env) {
  const bad = new Oops(401, "Google sign-in did not work. Try again.");
  if (!env.GOOGLE_CLIENT_ID) throw new Oops(500, "Sign-in is not set up yet.");
  let head, body, sig; const parts = String(token).split(".");
  try { head = JSON.parse(new TextDecoder().decode(b64(parts[0]))); body = JSON.parse(new TextDecoder().decode(b64(parts[1]))); sig = b64(parts[2]); } catch { throw bad; }
  if (head.alg !== "RS256") throw bad;
  const jwk = await googleKey(head.kid, env); if (!jwk) throw bad;
  const key = await crypto.subtle.importKey("jwk", { kty: jwk.kty, n: jwk.n, e: jwk.e }, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
  const good = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, sig, new TextEncoder().encode(parts[0] + "." + parts[1]));
  const now = Date.now() / 1000;
  if (!good || body.aud !== env.GOOGLE_CLIENT_ID || !["accounts.google.com", "https://accounts.google.com"].includes(body.iss) || !(body.exp > now - 60) || !body.sub) throw bad;
  return String(body.sub);
}

// ---------- players ----------
const rowState = p => JSON.parse(p.state);
// Change a player's state safely: if another device changed it meanwhile, read it again and retry.
async function change(db, id, fn) {
  for (let i = 0; i < 6; i++) {
    const p = await db.prepare("SELECT state, ver FROM players WHERE id = ?").bind(id).first();
    if (!p) return;
    const s = JSON.parse(p.state); fn(s);
    const r = await db.prepare("UPDATE players SET state = ?, ver = ver + 1 WHERE id = ? AND ver = ?").bind(JSON.stringify(s), id, p.ver).run();
    if (r.meta.changes) return;
  }
  throw new Oops(503, "Busy. Try again.");
}
const card = p => { const s = rowState(p); return { id: p.id, name: p.name, pts: s.pts, wk: s.wk, wkPts: s.wkPts, streak: s.streak, last: s.last, ...lookOf(s) }; };
const lookOf = s => (R.lookOk(s.look) ? { look: s.look } : {}); // the drawn picture, a short code kept with the points
async function everything(db, id) {
  const [me, fr, du] = await db.batch([
    db.prepare("SELECT * FROM players WHERE id = ?").bind(id),
    db.prepare("SELECT f.a, f.ok, p.* FROM friends f JOIN players p ON p.id = CASE WHEN f.a = ?1 THEN f.b ELSE f.a END WHERE f.a = ?1 OR f.b = ?1").bind(id),
    db.prepare("SELECT d.*, p.name FROM duels d JOIN players p ON p.id = CASE WHEN d.a = ?1 THEN d.b ELSE d.a END WHERE d.a = ?1 OR d.b = ?1 ORDER BY d.id DESC LIMIT 40").bind(id),
  ]);
  const m = me.results[0];
  return {
    me: { id: m.id, name: m.name, code: m.code, state: rowState(m) },
    friends: fr.results.filter(f => f.ok).map(card),
    asks: fr.results.filter(f => !f.ok && f.a !== id).map(f => ({ id: f.id, name: f.name, ...lookOf(rowState(f)) })),
    sent: fr.results.filter(f => !f.ok && f.a === id).map(f => ({ id: f.id, name: f.name })),
    duels: du.results.map(d => {
      const mine = d.a === id ? d.a_score : d.b_score, theirs = d.a === id ? d.b_score : d.a_score;
      return { id: d.id, with: d.a === id ? d.b : d.a, name: d.name, seed: d.seed, byMe: d.a === id, mine, played: theirs !== null, theirs: mine === null ? null : theirs };
    }),
  };
}
const friendRow = (db, x, y) => db.prepare("SELECT * FROM friends WHERE (a = ?1 AND b = ?2) OR (a = ?2 AND b = ?1)").bind(x, y).first();
const byCode = (db, code) => db.prepare("SELECT id FROM players WHERE code = ?").bind(String(code || "").toUpperCase().replace(/[^A-Z0-9]/g, "")).first();
const int = v => { if (!Number.isInteger(v)) throw new Oops(400, "Bad request"); return v; };

const routes = {
  async login(db, _, body, env) {
    const gid = await googleId(body.credential, env);
    let p = await db.prepare("SELECT id FROM players WHERE google_id = ?").bind(gid).first(), isNew = false;
    if (!p) {
      isNew = true;
      // With INVITE_ONLY, a new player needs another player's code. Only the very first player does not.
      const host = await byCode(db, body.invite);
      if (env.INVITE_ONLY === "yes" && !host && (await db.prepare("SELECT 1 FROM players LIMIT 1").first()))
        throw new Oops(403, body.invite ? "No player has that invite code. Check it and try again." : "You need an invite to join. Ask a friend who plays for their code, type it in, then sign in again.");
      const s = R.fresh();
      // Points earned on this device before signing in come along, up to a limit.
      const old = body.state;
      if (old && Number.isInteger(old.pts) && old.pts > 0) {
        s.pts = Math.min(old.pts, 5000); s.day = Math.min(today() + 1, Math.max(0, old.day | 0)); s.wk = R.weekOf(s.day); s.wkPts = Math.min(s.pts, Math.max(0, old.wkPts | 0));
        s.last = Math.min(s.day, Math.max(0, old.last | 0)); s.streak = Math.min(365, Math.max(0, old.streak | 0));
        if (old.c && typeof old.c === "object") for (const [k, v] of Object.entries(old.c).slice(0, 80)) if (/^[A-Za-z0-9:#+]{1,30}$/.test(k) && Number.isInteger(v)) s.c[k] = Math.max(0, Math.min(99, v));
      }
      if (R.lookOk(old?.look)) R.wear(s, old.look, today()); // a picture made before signing in
      await db.prepare("INSERT INTO players (google_id, name, code, state, created) VALUES (?, ?, ?, ?, ?) ON CONFLICT (google_id) DO NOTHING")
        .bind(gid, R.nameOk(body.name) ? String(body.name) : R.makeName(), random(LETTERS, 6), JSON.stringify(s), Date.now()).run();
      p = await db.prepare("SELECT id FROM players WHERE google_id = ?").bind(gid).first();
      if (host && host.id !== p.id) await db.prepare("INSERT OR IGNORE INTO friends (a, b) VALUES (?, ?)").bind(p.id, host.id).run(); // ask to be friends; they still have to say yes
    }
    const token = random(LETTERS, 40);
    await db.batch([
      db.prepare("DELETE FROM sessions WHERE expires < ?").bind(Date.now()),
      db.prepare("INSERT INTO sessions (hash, player, expires) VALUES (?, ?, ?)").bind(await hash(token), p.id, Date.now() + SESSION_DAYS * DAY),
    ]);
    return { token, isNew, ...(await everything(db, p.id)) };
  },
  async me() {},
  async play(db, me, body) {
    const evs = Array.isArray(body.events) ? body.events.slice(0, 60) : [];
    if (evs.length) await change(db, me, s => {
      for (const e of evs) if (e && typeof e === "object" && Number.isInteger(e.day) && Math.abs(e.day - today()) <= 1) R.apply(s, { k: String(e.k), ref: e.ref, r: e.r }, e.day);
    });
  },
  async rename(db, me, body) {
    if (!R.nameOk(body.name)) throw new Oops(400, "Pick one of the suggested names.");
    await db.prepare("UPDATE players SET name = ? WHERE id = ?").bind(String(body.name), me).run();
  },
  async look(db, me, body) { // the profile picture: only a code made of the choices in game-rules.js, never an image
    if (!R.lookOk(body.look)) throw new Oops(400, "That picture did not work. Try again.");
    await change(db, me, s => {
      if (!R.lookReady(s, today() + 1)) { // + 1: it can be tomorrow where the player is
        if (s.look === body.look) return; // sent twice
        throw new Oops(409, "You already made a picture at this level.");
      }
      R.wear(s, body.look, today());
    });
  },
  async friend(db, me, body) {
    const p = await byCode(db, body.code);
    if (!p) throw new Oops(404, "No player has that code. Check it and try again.");
    if (p.id === me) throw new Oops(400, "That is your own code. Send it to a friend.");
    const f = await friendRow(db, me, p.id);
    if (f && f.ok) throw new Oops(400, "You are already friends.");
    if (f && f.a === p.id) { await db.prepare("UPDATE friends SET ok = 1 WHERE a = ? AND b = ?").bind(p.id, me).run(); return; }
    const n = await db.prepare("SELECT COUNT(*) AS n FROM friends WHERE a = ?1 OR b = ?1").bind(me).first();
    if (n.n >= MAX_FRIENDS) throw new Oops(400, `You can have up to ${MAX_FRIENDS} friends.`);
    await db.prepare("INSERT OR IGNORE INTO friends (a, b) VALUES (?, ?)").bind(me, p.id).run();
  },
  async answer(db, me, body) {
    const id = int(body.id);
    await db.prepare(body.yes ? "UPDATE friends SET ok = 1 WHERE a = ? AND b = ?" : "DELETE FROM friends WHERE a = ? AND b = ? AND ok = 0").bind(id, me).run();
  },
  async unfriend(db, me, body) {
    const id = int(body.id);
    await db.batch(["friends", "duels"].map(t => db.prepare(`DELETE FROM ${t} WHERE (a = ?1 AND b = ?2) OR (a = ?2 AND b = ?1)`).bind(me, id)));
  },
  async duel(db, me, body) {
    const to = int(body.to), f = await friendRow(db, me, to);
    if (!f || !f.ok) throw new Oops(400, "You can only challenge friends.");
    const n = await db.prepare("SELECT COUNT(*) AS n, SUM((a = ?1 AND b = ?2) OR (a = ?2 AND b = ?1)) AS same FROM duels WHERE (a = ?1 OR b = ?1) AND (a_score IS NULL OR b_score IS NULL)").bind(me, to).first();
    if (n.same) throw new Oops(400, "You two already have a challenge going. Finish that one first.");
    if (n.n >= MAX_OPEN_DUELS) throw new Oops(400, "You have a lot of challenges open. Finish some first.");
    const seed = crypto.getRandomValues(new Uint32Array(1))[0] >>> 1;
    await db.prepare("INSERT INTO duels (a, b, seed, created) VALUES (?, ?, ?, ?)").bind(me, to, seed, Date.now()).run();
  },
  async score(db, me, body) {
    const id = int(body.id), score = int(body.score);
    if (score < 0 || score > R.ORGANS_PER_ROUND * 3) throw new Oops(400, "Bad request");
    const d = await db.prepare("SELECT * FROM duels WHERE id = ?1 AND (a = ?2 OR b = ?2)").bind(id, me).first();
    if (!d) throw new Oops(404, "That challenge is gone.");
    const col = d.a === me ? "a_score" : "b_score";
    const r = await db.prepare(`UPDATE duels SET ${col} = ? WHERE id = ? AND ${col} IS NULL RETURNING a_score, b_score`).bind(score, id).first();
    if (!r || r.a_score === null || r.b_score === null) return; // already counted, or the friend still has to play
    const pay = (mine, theirs) => (mine > theirs ? R.DUEL.win : mine === theirs ? R.DUEL.tie : R.DUEL.lose);
    for (const [who, mine, theirs] of [[d.a, r.a_score, r.b_score], [d.b, r.b_score, r.a_score]]) await change(db, who, s => { R.roll(s, Math.max(s.day, today())); R.add(s, pay(mine, theirs)); });
  },
  async logout(db, me, body, env, token) { await db.prepare("DELETE FROM sessions WHERE hash = ?").bind(token).run(); return { ok: true }; },
  async leave(db, me) { // delete everything about this player
    await db.batch([
      db.prepare("DELETE FROM sessions WHERE player = ?").bind(me),
      db.prepare("DELETE FROM friends WHERE a = ?1 OR b = ?1").bind(me),
      db.prepare("DELETE FROM duels WHERE a = ?1 OR b = ?1").bind(me),
      db.prepare("DELETE FROM players WHERE id = ?").bind(me),
    ]);
    return { ok: true };
  },
};

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "", h = headers(origin);
    const json = (x, status = 200) => new Response(JSON.stringify(x), { status, headers: h });
    if (request.method === "OPTIONS") return new Response(null, { headers: h });
    if (request.method !== "POST") return json({ error: "POST only" }, 405);
    if (!ALLOWED_ORIGINS.includes(origin)) return json({ error: "Not allowed" }, 403);
    const now = Date.now(), ip = request.headers.get("CF-Connecting-IP") || "?";
    const recent = (hits.get(ip) || []).filter(t => now - t < 60_000);
    const name = new URL(request.url).pathname.slice(1), guess = name === "login" || name === "friend" ? "guess " + ip : ""; // where codes could be guessed
    const tries = guess ? (hits.get(guess) || []).filter(t => now - t < 60_000) : [];
    if (recent.length >= 120 || tries.length >= 20) return json({ error: "Slow down a little and try again." }, 429);
    recent.push(now); hits.set(ip, recent); if (guess) { tries.push(now); hits.set(guess, tries); } if (hits.size > 5000) hits.clear();
    try {
      if (!Object.hasOwn(routes, name)) throw new Oops(404, "Not found");
      const text = await request.text(); if (text.length > 20_000) throw new Oops(413, "Too much");
      let body; try { body = JSON.parse(text || "{}"); } catch { throw new Oops(400, "Bad request"); }
      if (!body || typeof body !== "object") throw new Oops(400, "Bad request");
      if (name === "login") return json(await routes.login(env.DB, null, body, env));
      const token = await hash((request.headers.get("Authorization") || "").replace(/^Bearer /, ""));
      const ses = await env.DB.prepare("SELECT player FROM sessions WHERE hash = ? AND expires > ?").bind(token, now).first();
      if (!ses) throw new Oops(401, "Please sign in again.");
      return json((await routes[name](env.DB, ses.player, body, env, token)) || (await everything(env.DB, ses.player)));
    } catch (err) {
      if (err instanceof Oops) return json({ error: err.message }, err.status);
      console.error(err);
      return json({ error: "Something went wrong. Try again." }, 500);
    }
  },
};
