// "Report this answer" under missions that the AI wrote (app.js and animal.js). Google Play asks for it, and it helps on the website too.
// A report sends the question and the answer to the Ask server, which keeps them for the owner to read and forgets the saved answer.
'use strict';
window.BKREPORT = (() => {
  const b = document.createElement('button'); b.id = 'askBad'; b.type = 'button'; b.hidden = true;
  let about = null;
  b.onclick = async () => {
    const url = document.querySelector('meta[name="bk-ai"]').content.trim(), mine = about; b.disabled = true; b.textContent = 'Sending…';
    let ok = false; try { ok = (await (await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ report: true, ...mine }) })).json()).reported === true; } catch { /* offline */ }
    if (mine !== about) return; // another answer is showing by now
    b.textContent = ok ? 'Thank you. We will check this answer.' : 'That did not send. Tap to try again.'; b.disabled = ok;
  };
  // on({q, animal, text}) for an AI answer, on() for everything else
  return { on(a) { about = a || null; b.hidden = !a; b.disabled = false; b.textContent = 'Written by AI. Report this answer'; if (a && !b.isConnected) document.getElementById('story').append(b); } };
})();
