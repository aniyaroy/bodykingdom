# Game server: sign-in, friends and challenges

Points and levels work without this server, saved in each player's browser. With it, players can sign in with Google, keep their points on every device, add friends, see which animal each friend has reached, and challenge each other.

It is a small Cloudflare Worker with a D1 database, separate from the Ask the body server in [`worker/`](../worker/README.md). It does not use AI. For a small group of players it should fit in Cloudflare's free plan.

## What is saved about a player

- the account number Google gives us. Not the real name, email, photo or password: Google checks the password, and the game never sees it.
- a made-up name such as "Cosmic Otter 42", chosen from a list, so nobody can type a real name or a rude one
- points, streak, friends and challenges
- the cartoon profile picture, as a short code for the chosen hair, clothes and so on. It is never a photo or an upload

There is no chat and no search for players. Two people become friends only when one has the other's code and the other says yes. "Delete my account" removes everything.

**Before opening it to the public:** the game is made for middle schoolers. In the United States, COPPA has rules for online services aimed at children under 13, and an account number can count as personal information. Check what applies, or keep sign-in to family and friends whose parents have agreed.

## Set it up

1. **Google.** In the [Google Cloud console](https://console.cloud.google.com/auth/clients), make a project, then create a client of type **Web application**. Under **Authorized JavaScript origins**, add `https://bodykingdom.org` (and `http://localhost` plus `http://localhost:8000` for testing). Copy the **Client ID**. It is not a secret. The client secret is not needed, so do not copy it anywhere.
2. **Server.** In this folder:

   ```
   npm install
   npx wrangler d1 create body-kingdom-game
   ```

   Put the `database_id` it prints and the Client ID in `wrangler.toml`. Then:

   ```
   npx wrangler d1 execute body-kingdom-game --remote --file schema.sql
   npx wrangler deploy
   ```

3. **Website.** Put the address that `deploy` prints, and the Client ID, in `index.html`:

   ```html
   <meta name="bk-game" content="https://body-kingdom-game.<your-name>.workers.dev">
   <meta name="bk-google" content="<client id>">
   ```

**Who can join.** With `INVITE_ONLY = "yes"` in `wrangler.toml`, a new player needs an invite link or code from somebody who already plays. The first person to sign in does not, so sign in yourself right after the first deploy. Set it to `"no"` to let anyone join. Do not count on Google's list of test users for this: [Google does not apply it](https://support.google.com/cloud/answer/15549945) to apps that only ask who somebody is, like this one.

To look at the friends page without any server, set `bk-game` to `demo`. The friends are then made up.

## How it works

- `../game-rules.js` holds the points, levels and daily limits. The website and this server both run it, so deploy the server again after changing it.
- The browser says what was played and the server counts the points, once per game and up to the daily limits. The answers are in the website's code, so somebody who really wants to can cheat, but only up to those limits.
- `npm test` starts the server on your own computer with an empty database and a pretend Google, and checks sign-in, points, friends and challenges.
