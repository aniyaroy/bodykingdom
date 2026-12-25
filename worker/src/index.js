// Body Kingdom "Ask the body" server.
// Turns a player's question into a short mission the map can play.
// The Anthropic API key lives here as a secret, never in the website.
import Anthropic from "@anthropic-ai/sdk";
import { SCHEMA, SYSTEM_PROMPT } from "./prompt.js";

const ALLOWED_ORIGINS = ["https://bodykingdom.org", "https://www.bodykingdom.org", "https://aniyaroy.github.io", "http://localhost:8000"];
const hits = new Map(); // best-effort per-instance rate limit

function cors(origin) {
  const ok = ALLOWED_ORIGINS.includes(origin);
  return {
    "Access-Control-Allow-Origin": ok ? origin : ALLOWED_ORIGINS[0],
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Vary": "Origin",
  };
}
const json = (body, status, origin) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", ...cors(origin) } });

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    if (request.method === "OPTIONS") return new Response(null, { headers: cors(origin) });
    if (request.method !== "POST") return json({ error: "POST only" }, 405, origin);
    if (!ALLOWED_ORIGINS.includes(origin)) return json({ error: "Not allowed" }, 403, origin);

    const ip = request.headers.get("CF-Connecting-IP") || "?";
    const now = Date.now();
    const recent = (hits.get(ip) || []).filter((t) => now - t < 60_000);
    if (recent.length >= 6) return json({ error: "Too many questions. Wait a minute and try again." }, 429, origin);
    recent.push(now);
    hits.set(ip, recent);

    let q = "";
    try { q = String((await request.json()).q || "").trim().slice(0, 300); } catch {}
    if (!q) return json({ error: "Ask a question" }, 400, origin);

    const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
    try {
      const request = {
        model: "claude-sonnet-5-6",
        max_tokens: 16000,
        output_config: { effort: "low", format: { type: "json_schema", schema: SCHEMA } },
        system: [{ type: "text", text: SYSTEM_PROMPT, cache_control: { type: "ephemeral" } }],
        messages: [{ role: "user", content: q }],
      };
      let response;
      try {
        // On a safety decline, the API retries the same request on a fallback model.
        response = await client.beta.messages.create({ ...request, betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" });
      } catch (err) {
        if (!(err instanceof Anthropic.BadRequestError) || !/fallback/i.test(err.message)) throw err;
        response = await client.messages.create(request); // fallbacks not offered for this model
      }
      if (response.stop_reason === "refusal") {
        return json({ ok: false, reply: "Let's stick to questions about how the body works." }, 200, origin);
      }
      if (response.stop_reason === "max_tokens") return json({ error: "The answer was too long. Try a simpler question." }, 502, origin);
      const text = response.content.filter((b) => b.type === "text").map((b) => b.text).join("");
      return json(JSON.parse(text), 200, origin);
    } catch (err) {
      if (err instanceof Anthropic.RateLimitError) return json({ error: "The body is busy. Try again in a moment." }, 429, origin);
      if (err instanceof Anthropic.APIError) {
        // The status code (no details) helps the owner tell a missing key (401) from no credit (400) or a bad model (404).
        console.error("Claude API error", err.status, err.message);
        return json({ error: "The AI could not answer right now.", code: err.status ?? null }, 502, origin);
      }
      if (err instanceof SyntaxError) return json({ error: "The AI gave an answer the map could not read." }, 502, origin);
      throw err;
    }
  },
};
