# Ask the body: AI server

This small server lets players type anything into the **Ask the body** bar ("I get stung by a bee", "how do I hear music?"). Claude turns the question into a mission of 3 to 7 stops that plays on the map, using only the organs and routes the map knows. The same server answers questions about the 51 animals (`animal.html`), using only the parts of that animal.

The website can't hold an API key safely, because anyone could read it. So the key lives in this server, which runs free on Cloudflare Workers. Without it, the site still works and the Ask bar uses the built-in missions.

## Set it up (about 15 minutes)

You need:
- An Anthropic API key from https://platform.claude.com (Settings → API keys). Set a **monthly spend limit** there too, because the site is public.
- A free Cloudflare account from https://dash.cloudflare.com/sign-up.
- Node.js 20 or newer.

Then, in this `worker/` folder:

```
npm install
npx wrangler login
npx wrangler secret put ANTHROPIC_API_KEY     # paste the key when asked
npx wrangler deploy
```

`deploy` prints an address like `https://body-kingdom-ask.<your-name>.workers.dev`. Put it in `index.html`:

```html
<meta name="bk-ai" content="https://body-kingdom-ask.<your-name>.workers.dev">
```

Commit and push, and the site uses it within a minute or two.

## How it works

- `src/catalog.json` lists every organ key, system and route on the map. It's built from `data.json`, so rebuild it if the map changes.
- The server asks `claude-sonnet-5-6` (low effort, structured JSON output) for a mission that uses only those names. The page checks the answer again and drops anything it doesn't recognize.
- `src/animals.json` lists the parts of every animal, made by `node pipeline/animals/catalog.mjs`. The animal page sends `{q, animal}`, and `src/animal-prompt.js` has the rules for those answers. An older version of this server doesn't know animals, so deploy the server before the page.
- Ryan's Universe sends `{q, space: true}`, plus the last few questions as `before` when a new one leans on them. The rules are in `src/space-prompt.js`, and `src/space.json` lists the places in the game, made by `node pipeline/space/catalog.mjs`. Deploy the server before the page here too.
- The server only answers requests from `https://bodykingdom.org`, `https://www.bodykingdom.org`, `https://aniyaroy.github.io` and `http://localhost:8000`, limits each visitor to 6 new questions a minute, and caps questions at 300 characters.
- Questions that aren't about the body, or aren't suitable for kids, get a short, friendly redirect instead of a mission.
- **Saved answers:** when a question has been asked before, the server sends the same mission again without calling Claude. Capital letters, punctuation and openings like "what happens when" don't matter, so "What happens when I eat pizza?" and "I eat pizza" share one answer. Other wording, such as "I ate a pizza", counts as a new question.
- Answers are kept for 90 days in Cloudflare KV storage, under a one-way code made from the question. The question and the visitor are not stored, except when a player reports an answer (below). Redirects are never saved. Changing the model, the rules or the answer format starts fresh.

The storage's id is in `wrangler.toml`. To run the server on your own Cloudflare account, remove that `id` line, and the first `npx wrangler deploy` creates new storage. To check the server on your own computer without spending anything, run `npm test`, which uses a pretend Claude.

## Cost

Each question is one Claude Sonnet 5.6 request, roughly 1 to 3.5 cents. The long list of organs is cached, so most of a request's input is billed at the cached rate. A repeated question costs nothing. Check real costs on the Usage page of the Claude Console after a few days, and keep the spend limit on.

## Reported answers

"Report this answer" sends the question and the answer here. The saved answer is deleted, and the report stays in the same KV storage for 90 days under a key that starts with `r:` and the date. Nothing about the player is kept. To read them, in this folder:

```
npx wrangler kv key list --binding ANSWERS --remote --prefix r:
npx wrangler kv key get --binding ANSWERS --remote "<key>"
```
