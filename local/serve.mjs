// Body Kingdom local mode: plays the game on your own computer and answers
// "Ask the body" questions with the Claude Code CLI, using your own Claude
// subscription. For personal testing only: it listens on this computer alone.
//
//   node local/serve.mjs        then open http://localhost:8787
//
// Needs Node 20+ and Claude Code installed and signed in (run `claude` once).
import http from "node:http";
import { spawn, spawnSync } from "node:child_process";
import { readFile, writeFile, mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { animalRules, isAnimal } from "../worker/src/animal-prompt.js";
import { SCHEMA, SYSTEM_PROMPT } from "../worker/src/prompt.js";
import { earlier, spaceRules, withEarlier } from "../worker/src/space-prompt.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PORT = Number(process.env.PORT) || 8787;
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".json": "application/json", ".webp": "image/webp", ".css": "text/css", ".png": "image/png", ".svg": "image/svg+xml", ".webmanifest": "application/manifest+json" };

// Find the claude command. On Windows it can be claude.exe (native installer)
// or claude.cmd (npm); a .cmd file has to go through the shell.
function findClaude() {
  if (process.env.CLAUDE_BIN) return process.env.CLAUDE_BIN;
  if (process.platform !== "win32") return "claude";
  const found = spawnSync("where", ["claude"], { encoding: "utf8" });
  const hits = (found.stdout || "").split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  return hits.find((h) => /\.exe$/i.test(h)) || hits.find((h) => /\.(cmd|bat)$/i.test(h)) || "claude";
}
const CLAUDE = findClaude();
const NEEDS_SHELL = process.platform === "win32" && !/\.exe$/i.test(CLAUDE);
// Quote for cmd.exe. Only simple arguments go through it: the rules, the
// answer format and the question are sent in a file and on stdin, not as arguments.
const quote = (a) => (NEEDS_SHELL ? `"${a}"` : a);

// The answer format goes in the system prompt instead of --json-schema,
// because Windows' shell breaks JSON passed as an argument.
const promptDir = await mkdtemp(path.join(tmpdir(), "body-kingdom-"));
async function promptFile(animal, space) { // one for the body, one for space, and one for each animal
  const { system, schema } = space ? spaceRules() : animal ? animalRules(animal) : { system: SYSTEM_PROMPT, schema: SCHEMA }, file = path.join(promptDir, `${space ? "space" : animal || "body"}.txt`);
  await writeFile(file, `${system}

Reply with ONLY one JSON object, no other text and no code fences, matching this JSON Schema:
${JSON.stringify(schema)}`);
  return file;
}

function runClaude(args, input, timeoutMs) {
  return new Promise((resolve, reject) => {
    const child = spawn(NEEDS_SHELL ? `"${CLAUDE}"` : CLAUDE, args.map(quote), { cwd: tmpdir(), shell: NEEDS_SHELL, windowsHide: true });
    let out = "", err = "";
    const timer = setTimeout(() => { child.kill(); reject(new Error("Claude took too long")); }, timeoutMs);
    child.stdout.on("data", (d) => (out += d));
    child.stderr.on("data", (d) => (err += d));
    child.on("error", (e) => { clearTimeout(timer); reject(e.code === "ENOENT" ? new Error("could not find the claude command") : e); });
    child.on("close", (code) => {
      clearTimeout(timer);
      if (code !== 0) return reject(new Error((err.trim() || out.trim() || `claude exited with code ${code}`).slice(0, 400)));
      resolve(out);
    });
    child.stdin.end(input);
  });
}

async function askClaude(question, animal, space) {
  const out = await runClaude(["-p", "--output-format", "json", "--system-prompt-file", await promptFile(animal, space),
    "--tools", "", "--strict-mcp-config", "--no-session-persistence"], question, 180_000);
  let r;
  try { r = JSON.parse(out); } catch { throw new Error("Claude's reply was not JSON: " + out.slice(0, 200)); }
  if (r.is_error) throw new Error(String(r.result || "Claude returned an error"));
  if (r.structured_output) return r.structured_output;
  const text = String(r.result || "");
  const a = text.indexOf("{"), b = text.lastIndexOf("}");
  if (a < 0 || b < a) throw new Error("Claude did not return a mission: " + text.slice(0, 200));
  const mission = JSON.parse(text.slice(a, b + 1));
  if (typeof mission.ok !== "boolean" || !(space ? typeof mission.answer === "string" : Array.isArray(mission.steps))) throw new Error("Claude's mission was missing parts");
  return mission;
}

const send = (res, status, type, body) => { res.writeHead(status, { "Content-Type": type }); res.end(body); };

http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  // Only this game's own page may use it: not another website open in the same browser, or another name pointed at this computer.
  const own = [`localhost:${PORT}`, `127.0.0.1:${PORT}`];
  if (!own.includes(req.headers.host) || (req.headers.origin && !own.includes(req.headers.origin.replace(/^http:\/\//, "")))) return send(res, 403, "text/plain", "Not allowed");
  if (req.method === "POST" && url.pathname === "/ask") {
    let body = "";
    for await (const chunk of req) { body += chunk; if (body.length > 10_000) break; }
    let q = "", animal, space = false, before = [];
    try { const sent = JSON.parse(body); q = String(sent.q || "").trim().slice(0, 300); animal = isAnimal(sent.animal) ? sent.animal : undefined; space = sent.space === true; before = earlier(sent.before); } catch {}
    if (!q) return send(res, 400, "application/json", JSON.stringify({ error: "Ask a question" }));
    const started = Date.now();
    console.log(`Asking Claude: ${q}`);
    try {
      const answer = { ...(await askClaude(space ? withEarlier(q, before) : q, animal, space)), ...(animal && { animal }), ...(space && { space }) };
      console.log(`  answered in ${((Date.now() - started) / 1000).toFixed(1)}s: ${answer.name || answer.reply || answer.scene?.title}`);
      return send(res, 200, "application/json", JSON.stringify(answer));
    } catch (e) {
      console.error(`  failed: ${e.message}`);
      return send(res, 502, "application/json", JSON.stringify({ error: "Claude could not answer: " + e.message.slice(0, 200) }));
    }
  }
  if (req.method !== "GET") return send(res, 405, "text/plain", "GET or POST /ask");
  const rel = decodeURIComponent(url.pathname.replace(/\/$/, "/index.html"));
  const file = path.join(ROOT, path.normalize(rel));
  if (!file.startsWith(ROOT + path.sep) || /[\\/](\.|node_modules|worker|local|game-server)/.test(file.slice(ROOT.length)))
    return send(res, 404, "text/plain", "Not found");
  try {
    let data = await readFile(file);
    if (["/index.html", "/animal.html", "/universe/index.html"].includes(rel)) data = data.toString().replace(/<meta name="bk-ai" content="[^"]*">/, '<meta name="bk-ai" content="/ask">');
    send(res, 200, TYPES[path.extname(file)] || "application/octet-stream", data);
  } catch { send(res, 404, "text/plain", "Not found"); }
}).listen(PORT, "127.0.0.1", async () => {
  console.log(`Body Kingdom is running at http://localhost:${PORT}`);
  console.log(`Using Claude Code at: ${CLAUDE}`);
  try {
    const v = await runClaude(["--version"], "", 30_000);
    console.log(`Claude Code ${v.trim()} found. Ask the body uses your Claude subscription. Press Ctrl+C to stop.`);
  } catch (e) {
    console.error(`\nPROBLEM: Claude Code didn't start (${e.message}).`);
    console.error("Install it from https://claude.com/claude-code, run `claude` once to sign in, then start this again.");
    console.error("If it's installed somewhere unusual, set CLAUDE_BIN to its full path.\n");
  }
});
