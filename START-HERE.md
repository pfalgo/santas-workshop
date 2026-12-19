# Start here: Santa's Workshop in Claude Code on Windows

Santa's Naughty or Nice List is one static page (`site/index.html`) for santasworkshop.fyi on Cloudflare Pages. This kit holds the page as it stands today, the spec, the working rules, a Playwright test suite and 10 issues. Nothing is created or deployed yet.

The page stays a single file: about 55 KB with no build step, which keeps Pages deploys simple. Issue S2.4 splits it only if you want that.

## Steps

1. Download `santas-workshop-build-kit.zip`.
2. Right-click it, choose **Extract All**, and extract it where you keep your projects. You get a `santas-workshop` folder.
3. Open that folder, click the File Explorer address bar, type `powershell` and press Enter. Type `claude` and press Enter.
4. Paste this as your first message:

```
Read START-HERE.md, CLAUDE.md, SPEC.md and issues/README.md. Work through the issues in order starting with S0.1. Finish each issue's "Done when" and keep npm test passing before the next, and tick it in issues/README.md. Ask me before creating a GitHub repo, pushing, installing anything system-wide, or signing up for anything. Dev deploys are fine. Don't deploy to production or touch the santasworkshop.fyi domain until I say go.
```

## Things only you do

- `npx wrangler login` when the session asks (S1.1), on your existing Cloudflare account.
- Say go for production (S1.2), then check the live site yourself.
- Decide whether to split the file (S2.4) and when the blog post goes to the stratux-solutions repo (S2.5).

## What's in the kit

| Item | What it is |
|---|---|
| `site/` | The page, sharing picture, phone icon and Pages headers, ready to deploy |
| `SPEC.md` | Every behaviour we settled: privacy, search, verdicts, parent taps, seasons, kindness ideas, letter, sound, look, hosting |
| `CLAUDE.md` | Rules for Claude Code: release gate, privacy, content, tests and clips |
| `e2e/santa.spec.ts` | Playwright tests for the main behaviours |
| `issues/` | 10 issues in S0 set up, S1 deploy, S2 polish |
| `docs/` | Dashboard deploy steps and the StratUX blog post draft (MDX) |
