// Body Kingdom "Ask the body" server.
// Turns a player's question into a short mission the map can play: {q} is about the human body, {q, animal} about an animal of the journey,
// and {q, space: true} comes from Ryan's Universe (universe/), whose answers play on its own stage.
// The Anthropic API key lives here as a secret, never in the website.
import Anthropic from "@anthropic-ai/sdk";
import { answerKey, readAnswer, saveAnswer, saveReport } from "./answers.js";
import { animalRules, isAnimal } from "./animal-prompt.js";
import { SCHEMA, SYSTEM_PROMPT } from "./prompt.js";
import { earlier, spaceRules, withEarlier } from "./space-prompt.js";

const MODEL = "claude-sonnet-5-6";
const EFFORT = "low";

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
  async fetch(request, env, ctx) {
    const origin = request.headers.get("Origin") || "";
    if (request.method === "OPTIONS") return new Response(null, { headers: cors(origin) });
    if (request.method !== "POST") return json({ error: "POST only" }, 405, origin);
    if (!ALLOWED_ORIGINS.includes(origin)) return json({ error: "Not allowed" }, 403, origin);

    let q = "", animal, space = false, before = [], report = false, text = "";
    try { const body = await request.json(); q = String(body.q || "").trim().slice(0, 300); animal = body.animal; space = body.space === true; if (space) before = earlier(body.before); report = body.report === true; text = String(body.text || "").slice(0, 4000); } catch {}
    if (!q) return json({ error: "Ask a question" }, 400, origin);
    if (animal !== undefined && !isAnimal(animal)) return json({ error: "That animal is not on the map." }, 400, origin);
    if (space && animal !== undefined) return json({ error: "Ask about one thing at a time." }, 400, origin);
    const { system, schema } = space ? spaceRules() : animal ? animalRules(animal) : { system: SYSTEM_PROMPT, schema: SCHEMA };
    const reply = (answer) => json(space ? { ...answer, space } : animal ? { ...answer, animal } : answer, 200, origin); // the page checks that the answer is about its animal, or about space

    // The same question gets the saved answer. It costs nothing, so it does not count toward the limit below.
    const key = await answerKey(q, [MODEL, EFFORT, system, JSON.stringify(schema)]);
    const saved = report || before.length ? null : await readAnswer(env.ANSWERS, key);
    if (saved) return reply(saved);

    const ip = request.headers.get("CF-Connecting-IP") || "?";
    const now = Date.now();
    const recent = (hits.get(ip) || []).filter((t) => now - t < 60_000);
    if (recent.length >= 6) return json({ error: "Too many questions. Wait a minute and try again." }, 429, origin);
    recent.push(now);
    hits.set(ip, recent);

    if (report) {
      try { await saveReport(env.ANSWERS, key, { q, animal, ...(space && { space }), text }); return json({ reported: true }, 200, origin); }
      catch (err) { console.error("Could not save a report", err); return json({ error: "The report could not be saved." }, 502, origin); }
    }

    const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
    try {
      const request = {
        model: MODEL,
        max_tokens: 16000,
        output_config: { effort: EFFORT, format: { type: "json_schema", schema } },
        system: [{ type: "text", text: system, cache_control: { type: "ephemeral" } }],
        messages: [{ role: "user", content: withEarlier(q, before) }],
      };
      // Sonnet 5.6 only, by choice: no fallback model, so a safety decline gets the reply below.
      const response = await client.messages.create(request);
      if (response.stop_reason === "refusal") {
        if (space) return reply({ ok: false, answer: "I can't answer that one. Try another space question.", sure: "", go: "none", scene: null });
        return reply({ ok: false, reply: `Let's stick to questions about how the ${animal ? "animal's " : ""}body works.` });
      }
      if (response.stop_reason === "max_tokens") return json({ error: "The answer was too long. Try a simpler question." }, 502, origin);
      const text = response.content.filter((b) => b.type === "text").map((b) => b.text).join("");
      const answer = JSON.parse(text);
      // Only real missions are saved. Redirects (off topic, unkind, unsafe) are never stored.
      if (answer.ok && (space ? !before.length : answer.steps.length)) ctx.waitUntil(saveAnswer(env.ANSWERS, key, answer));
      return reply(answer);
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
