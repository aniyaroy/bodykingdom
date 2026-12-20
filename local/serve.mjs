// Body Kingdom local mode: plays the game on your own computer and answers
// "Ask the body" questions with the Claude Code CLI, using your own Claude
// subscription. For personal testing only: it listens on this computer alone.
//
//   node local/serve.mjs        then open http://localhost:8787
//
// Needs Node 20+ and Claude Code installed and signed in (run `claude` once).
import http from "node:http";
import { spawn } from "node:child_process";
import { readFile, writeFile, mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SCHEMA, SYSTEM_PROMPT } from "../worker/src/prompt.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PORT = Number(process.env.PORT) || 8787;
const CLAUDE = process.env.CLAUDE_BIN || (process.platform === "win32" ? "claude.cmd" : "claude");
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".json": "application/json", ".webp": "image/webp", ".css": "text/css", ".png": "image/png", ".svg": "image/svg+xml" };

const promptFile = path.join(await mkdtemp(path.join(tmpdir(), "body-kingdom-")), "system-prompt.txt");
await writeFile(promptFile, SYSTEM_PROMPT);
const schema = JSON.stringify(SCHEMA);

function askClaude(question) {
  return new Promise((resolve, reject) => {
    const args = ["-p", "--output-format", "json", "--json-schema", schema, "--system-prompt-file", promptFile,
      "--tools", "", "--strict-mcp-config", "--no-session-persistence"];
    const child = spawn(CLAUDE, args, { cwd: tmpdir(), shell: process.platform === "win32" });
    let out = "", err = "";
    const timer = setTimeout(() => { child.kill(); reject(new Error("Claude took too long")); }, 180_000);
    child.stdout.on("data", (d) => (out += d));
    child.stderr.on("data", (d) => (err += d));
    child.on("error", (e) => { clearTimeout(timer); reject(e); });
    child.on("close", (code) => {
      clearTimeout(timer);
      if (code !== 0) return reject(new Error(err.trim() || `claude exited with ${code}`));
      try {
        const r = JSON.parse(out);
        if (r.is_error) return reject(new Error(r.result || "Claude returned an error"));
        if (r.structured_output) return resolve(r.structured_output);
        const text = String(r.result || "");
        resolve(JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1)));
      } catch (e) { reject(new Error("Could not read Claude's answer")); }
    });
    child.stdin.end(question);
  });
}

const send = (res, status, type, body) => { res.writeHead(status, { "Content-Type": type }); res.end(body); };

http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  if (req.method === "POST" && url.pathname === "/ask") {
    let body = "";
    for await (const chunk of req) { body += chunk; if (body.length > 10_000) break; }
    let q = "";
    try { q = String(JSON.parse(body).q || "").trim().slice(0, 300); } catch {}
    if (!q) return send(res, 400, "application/json", JSON.stringify({ error: "Ask a question" }));
    const started = Date.now();
    console.log(`Asking Claude: ${q}`);
    try {
      const answer = await askClaude(q);
      console.log(`  answered in ${((Date.now() - started) / 1000).toFixed(1)}s: ${answer.name || answer.reply}`);
      return send(res, 200, "application/json", JSON.stringify(answer));
    } catch (e) {
      console.error(`  failed: ${e.message}`);
      return send(res, 502, "application/json", JSON.stringify({ error: "Claude could not answer: " + e.message.slice(0, 200) }));
    }
  }
  if (req.method !== "GET") return send(res, 405, "text/plain", "GET or POST /ask");
  const rel = decodeURIComponent(url.pathname === "/" ? "/index.html" : url.pathname);
  const file = path.join(ROOT, path.normalize(rel));
  if (!file.startsWith(ROOT + path.sep) || /[\\/](\.|node_modules|worker|local)/.test(file.slice(ROOT.length)))
    return send(res, 404, "text/plain", "Not found");
  try {
    let data = await readFile(file);
    if (rel === "/index.html") data = data.toString().replace(/<meta name="bk-ai" content="[^"]*">/, '<meta name="bk-ai" content="/ask">');
    send(res, 200, TYPES[path.extname(file)] || "application/octet-stream", data);
  } catch { send(res, 404, "text/plain", "Not found"); }
}).listen(PORT, "127.0.0.1", () => {
  console.log(`Body Kingdom is running at http://localhost:${PORT}`);
  console.log("Ask the body uses your Claude subscription through the Claude Code CLI. Press Ctrl+C to stop.");
});
