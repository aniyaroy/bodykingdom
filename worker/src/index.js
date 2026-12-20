// Body Kingdom "Ask the body" server.
// Turns a player's question into a short mission the map can play.
// The Anthropic API key lives here as a secret, never in the website.
import Anthropic from "@anthropic-ai/sdk";
import catalog from "./catalog.json";

const SYSTEM_IDS = catalog.systems.map((s) => s.id);
const ORGAN_KEYS = Object.keys(catalog.organs);
const ROUTES = catalog.routes;

const STEP = {
  type: "object",
  additionalProperties: false,
  required: ["t", "time", "x", "sys", "hl", "burst", "rev", "fx"],
  properties: {
    t: { type: "string", description: "Stop title, 1 to 4 words" },
    time: { type: "string", description: "When this happens, e.g. '0 seconds', '2 hours', 'day 3'" },
    x: { type: "string", description: "One to three short sentences a 12-year-old understands" },
    sys: { type: "string", enum: SYSTEM_IDS },
    hl: { type: "array", items: { type: "string", enum: ORGAN_KEYS }, description: "0 to 4 organs to highlight" },
    burst: { type: "array", items: { type: "string", enum: ROUTES }, description: "0 to 6 routes to light up" },
    rev: { type: "boolean", description: "true to run the burst routes backwards" },
    fx: {
      type: "object",
      additionalProperties: false,
      required: ["hr", "br", "ox", "en", "gl", "tp", "wa"],
      properties: {
        hr: { type: "number", description: "change in heart rate, bpm" },
        br: { type: "number", description: "change in breaths per minute" },
        ox: { type: "number", description: "change in blood oxygen %" },
        en: { type: "number", description: "change in stored energy, kcal" },
        gl: { type: "number", description: "change in blood sugar, mg/dL" },
        tp: { type: "number", description: "change in temperature, deg C" },
        wa: { type: "number", description: "change in body water %" },
      },
    },
  },
};

const SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["ok", "reply", "name", "sys", "steps"],
  properties: {
    ok: { type: "boolean", description: "false if the question is not about the body or not suitable" },
    reply: { type: "string", description: "One friendly sentence shown before the mission, or the reason when ok is false" },
    name: { type: "string", description: "Mission name, 1 to 3 words" },
    sys: { type: "string", enum: SYSTEM_IDS, description: "Main system" },
    steps: { type: "array", items: STEP, description: "3 to 7 stops in time order; empty when ok is false" },
  },
};

const SYSTEM_PROMPT = `You are the narrator of Body Kingdom, an educational game for middle school students (about ages 11 to 14) that shows the human body as a living map. A player types something that happens to a body ("I eat broccoli", "what happens when I get stung by a bee", "how do I hear music"). You turn it into a short mission: 3 to 7 stops that follow what really happens, in order, through the body's systems.

Write for a curious 12-year-old: plain words, short sentences, real science, real organ names. Be accurate; this follows the Texas grade 7 science standards and an OpenStax Anatomy and Physiology level of truth, simplified. Anatomy and reproduction are fine to explain factually. Do not give medical advice or diagnoses; for anything about being sick or hurt, explain what the body does and, where it fits, say to tell a parent or doctor. If the question is not about the body, is unkind, sexual, about self-harm, or unsafe, set ok to false, steps to empty, and use reply to steer kindly back to body questions.

Map rules:
- Only use organ keys and route names from the lists below. Pick organs that are actually involved. Use an empty list rather than a wrong organ.
- Vitals in fx are changes from the last stop, and they should roughly cancel out by the end unless the event really changes them. Keep them realistic (heart rate changes within about -30 to +90, temperature within about -1 to +2).
- Route naming: art_X are arteries carrying blood from the heart to X; ven_X are veins carrying blood back to the heart; pul_l/pul_r go between heart and lungs; air_* are airways from the nose and mouth down to the lungs; food_eso, food_stomach, food_si and food_colon follow food through the gut; nutri_portal carries absorbed food from the gut to the liver and nutri_liver_ivc from the liver to the heart; nrv_spine runs from the brain down the spinal cord; nrv_hand_*, nrv_foot_* run from the spinal cord out to the limb (set rev true for sensations travelling up to the brain); nrv_eye_*, nrv_tongue run from the sense organ to the brain; nrv_vagus runs from the brainstem to the heart and gut; lym_* are lymph vessels; hrm_* carry a hormone from its gland into the blood; imm_* carry immune cells from the spleen or thymus; mar_* carry new blood cells out of the bone marrow; uri_* run from the kidneys to the bladder.

Systems: ${catalog.systems.map((s) => `${s.id} (${s.covers})`).join("; ")}

Organs (key: label [layer]):
${Object.entries(catalog.organs).map(([k, o]) => `${k}: ${o.label} [${o.system}]`).join("\n")}

Routes: ${ROUTES.join(", ")}`;

const ALLOWED_ORIGINS = ["https://aniyaroy.github.io", "http://localhost:8000"];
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
      const response = await client.beta.messages.create({
        model: "claude-opus-5-5",
        max_tokens: 16000,
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
        output_config: { effort: "low", format: { type: "json_schema", schema: SCHEMA } },
        system: [{ type: "text", text: SYSTEM_PROMPT, cache_control: { type: "ephemeral" } }],
        messages: [{ role: "user", content: q }],
      });
      if (response.stop_reason === "refusal") {
        return json({ ok: false, reply: "Let's stick to questions about how the body works." }, 200, origin);
      }
      if (response.stop_reason === "max_tokens") return json({ error: "The answer was too long. Try a simpler question." }, 502, origin);
      const text = response.content.filter((b) => b.type === "text").map((b) => b.text).join("");
      return json(JSON.parse(text), 200, origin);
    } catch (err) {
      if (err instanceof Anthropic.RateLimitError) return json({ error: "The body is busy. Try again in a moment." }, 429, origin);
      if (err instanceof Anthropic.APIError) return json({ error: "The AI could not answer right now." }, 502, origin);
      if (err instanceof SyntaxError) return json({ error: "The AI gave an answer the map could not read." }, 502, origin);
      throw err;
    }
  },
};
