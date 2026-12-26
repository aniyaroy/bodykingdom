// Saved answers: when a question has been asked before, the server sends the same mission again
// without calling Claude. The question itself is never stored, only a one-way code made from it.
const KEEP_DAYS = 90;

// "What happens when I eat pizza?", "what happens if i eat pizza" and "I eat pizza" are the same question.
export function normalize(q) {
  return q
    .normalize("NFKC")
    .toLowerCase()
    .replace(/['’‘`]/g, "")
    .replace(/[!?;:"“”()…]|[.,](?!\d)/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^what (?:happens|will happen|would happen)(?: (?:in|to|inside) (?:my|your|the) body)? (?:when|if) (?=\S)/, "");
}

// version holds everything that shapes an answer (model, rules, answer format).
// Changing any of it changes every code, so old answers are never reused.
export async function answerKey(q, version) {
  const bytes = new TextEncoder().encode(JSON.stringify([normalize(q), ...version]));
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return "a:" + [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

// Saving is a bonus: if storage is missing, full or down, the player still gets an answer from Claude.
export async function readAnswer(store, key) {
  if (!store) return null;
  try { return await store.get(key, "json"); } catch (err) { console.warn("Could not read a saved answer", err); return null; }
}
export async function saveAnswer(store, key, answer) {
  if (!store) return;
  try { await store.put(key, JSON.stringify(answer), { expirationTtl: KEEP_DAYS * 86400 }); } catch (err) { console.warn("Could not save an answer", err); }
}
