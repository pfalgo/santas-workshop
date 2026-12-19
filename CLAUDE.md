# Santa's Workshop: notes for Claude Code

One static page, `site/index.html`, served by Cloudflare Pages at santasworkshop.fyi. Read `SPEC.md` for what it does and `issues/README.md` for what to do next. Keep it a single file unless issue S2.4 says otherwise.

## Release rule (Patrick's standing instruction)

- Patrick gates every production release and checks it himself first. Never deploy to the `main` branch of the Pages project, attach or change the santasworkshop.fyi domain, or change DNS without his go-ahead in this session.
- Dev deploys are fine without asking: `npm run deploy:dev` (Pages branch `dev`). Give Patrick the preview address in chat, and never write it in this repo: the repo is public.
- Use Cloudflare for hosting. No other hosts, no paid plans, nothing that bills by usage.

## Ask Patrick first

- Before creating a GitHub repository, pushing, or opening a pull request.
- Before installing anything system-wide (anything beyond `npm install` and `npx playwright install` in this project).
- Before signing up for a service or accepting terms.

## Privacy (never weaken)

- First names only. No other personal fields.
- Names, wish lists and letters never leave the device unless the visitor sends them: no backend, no third-party requests beyond what SPEC section 1 allows (Cloudflare Web Analytics, added by Cloudflare on the live domain). Never put a name in the address. The "talks to no other servers" test must pass.
- `localStorage` holds only `santa-wish-lists-v1` and `santa-sound-off`. Never store verdicts, decoration taps or search history.
- Use made-up first names in tests and clips.

## Content rules

- Every verdict stays kind. Coal never gets a face or human features.
- Kindness ideas and copy stay family-neutral: no siblings, Mom, Dad, parents or grandparents.
- No copyrighted music, characters or artwork. Sounds stay synthesized; Jingle Bells is the only tune, and it's public domain.
- No exclamation marks in new UI copy unless it's a celebration line that already has one.

## Testing and clips

- `npm test` runs the Playwright suite in `e2e/` against `npm run dev` (Pixel 7 size, reduced motion). It must pass before any deploy.
- When you finish a feature, record a feature clip with Patrick's clips kit (test-video-kit) if it's set up in this repo (issue S0.3), and post "Clip: file · Check: one line".
- Test both seasons with `#season` and `#offseason`, and all three decoration taps.

## Definition of done

The issue's acceptance criteria pass, `npm test` passes, the change works at 360 px wide, the issue is ticked in `issues/README.md`, and the commit message names the issue.
