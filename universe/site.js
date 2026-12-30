// What the website adds to Ryan's Universe. Everything else in this folder is the game itself, as Ryan's project made it,
// so a newer version can be copied over. Only index.html (its head, the way back to the body and the two site files), site.js and site.css differ.
"use strict";
{
const url = document.querySelector('meta[name="bk-ai"]').content.trim();
const post = (body, signal) => fetch(url, { method: "POST", signal, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ space: true, ...body }) });
// A question that leans on the one before it ("Why does it do that?") takes the last answers along. Others don't, so they can share saved answers.
const leans = q => /^(why|how come|and|but|so|then|what about)\b|\b(it|its|that|they|them|their|those|this|these)\b/i.test(q);

// The game was made for a Claude page and asks for its answers with claude.use("sample"). Here the same questions go to the Ask server.
async function json(turns, { signal } = {}) {
  const said = turns.slice(1).map(t => t.content), q = JSON.parse(said.pop().replace(/^Question: /, "")), before = [];
  for (let i = 0; i + 1 < said.length; i += 2) before.push({ q: said[i].replace(/^Question: /, ""), a: JSON.parse(said[i + 1]).answer });
  let r, a;
  try { r = await post({ q, ...(leans(q) && before.length && { before }) }, signal); a = await r.json(); } catch (e) { throw { code: signal?.aborted ? "cancelled" : "offline" }; }
  if (!r.ok || a.space !== true) throw { code: r.status === 429 ? "rate_limited" : "server" }; // an older server would answer about the body
  return a;
}
window.claude = { use: name => Promise.resolve(name === "sample" && url ? { json } : null) }; // no microphone: that part needs a Claude page

addEventListener("DOMContentLoaded", () => { // "Report this answer", as on the body map
  const show = showAnswer;
  showAnswer = (q, a) => {
    show(q, a); if (!a.ai) return;
    const b = document.createElement("button"); b.type = "button"; b.className = "ghost"; b.id = "askBad"; b.textContent = "Report this answer"; document.getElementById("panel").append(b);
    b.onclick = async () => {
      b.disabled = true; b.textContent = "Sending"; let ok = false;
      try { ok = (await (await post({ report: true, q, text: [a.answer, a.scene?.title, ...(a.scene?.beats || []).map(s => s.say)].filter(Boolean).join("\n") })).json()).reported === true; } catch { /* offline */ }
      b.textContent = ok ? "Thank you. We will check this answer." : "That did not send. Tap to try again."; b.disabled = ok;
    };
  };
});
if ("serviceWorker" in navigator) addEventListener("load", () => navigator.serviceWorker.register("../sw.js").catch(() => { /* previews and private windows */ }));
}
