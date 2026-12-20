# Local mode: Ask the body on your Claude subscription

This runs Body Kingdom on your own computer. The **Ask the body** bar sends questions to the Claude Code CLI, which uses your own Claude subscription, so you don't need an API key.

It's for trying things out yourself. It only answers on your computer (`localhost`), and the public website can't use it. When you want everyone who visits the site to be able to ask questions, set up the server in [`worker/`](../worker/README.md) with an API key.

## Start it

You need Node.js 20 or newer and [Claude Code](https://claude.com/claude-code) installed and signed in. Run `claude` once and log in if you haven't yet.

```
git clone https://github.com/aniyaroy/bodykingdom
cd bodykingdom
node local/serve.mjs
```

Then open http://localhost:8787 and type anything into the Ask bar, for example "I get stung by a bee".

Each question takes about 10 to 40 seconds, and the terminal shows what was asked. Questions count toward your Claude plan's usage limits, the same as chatting with Claude.

## Details

- It runs `claude -p` with the same mission rules and answer format as the cloud server (`worker/src/prompt.js`). All of Claude's tools are turned off, so it can only answer. It can't read or change files.
- To use another port: `PORT=9000 node local/serve.mjs`.
- If `claude` isn't on your PATH, set `CLAUDE_BIN` to its full path.
