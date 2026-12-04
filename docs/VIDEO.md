# Video script (≤ 3 min)

Recorded by a person; this is the script. Every prompt and every result below comes from a scripted run with the plugin,
`node eval/video-run.mjs` (run `20261204T114642` at commit 589990f, 11 steps, 100 s of Claude sessions in total, Claude Code 2.1.334). The
run's log is `eval/results/<stamp>-video/run.md` (git-ignored); re-run it to get a fresh one before recording.

**Set-up before recording (off camera):** a fresh practice project (`scripts/reset-sandbox.sh ~/demo-shop`), the plugin
installed in it (README: `claude plugin marketplace add …`, then `claude plugin install never-say-it-twice@never-say-it-twice --scope local`
from `~/demo-shop`). Two panes: Claude Code on the left, `CLAUDE.md` open in an editor that reloads on change on the right.
Each scene starts a **new** Claude session (`/clear` or a new `claude`), except where it says "same session".
Speed up the waits (2×) in editing; the timings below are after that.

| Time | Scene | On screen | Voice-over |
|---|---|---|---|
| 0:00–0:12 | Title | "never-say-it-twice: say it once, Claude keeps it — with why, who, when, where." | "Every team re-explains the same decisions to Claude. This plugin keeps them, in the project's own files." |
| 0:12–0:45 | 1. A decision, kept with its reason | Prompt 1, Claude runs `nsit similar` then `nsit remember`; the line appears under `## Project memory`. New session, prompt 2: Claude writes the handler with Zod. | "I say it once, with the reason. It goes into CLAUDE.md with why, who, when and where. Next session, Claude just does it." |
| 0:45–1:20 | 2. A rule that retires itself | Prompt 3; the rule appears in `.claude/rules/memory/src-ui-checkout.md` with "ends when the redesign branch is merged". Terminal: squash merge. New session, prompt 4: the edit goes through; Claude says the rule ended. `HISTORY.md` shows the "ended" line. | "Temporary rules carry their end. After the merge, nobody has to remember to delete it: the plugin retires it and records why." |
| 1:20–1:55 | 3. A lesson from a failed command | Prompt 5: `npm test` fails, `pnpm run test` passes, Claude keeps the lesson (CLAUDE.md line now says "not `npm test`"). New session, prompt 6: straight to `pnpm run test`. | "When a command fails and another works, the plugin asks Claude to keep the lesson, with a guard on the failing form. Only the command family and the error class are stored, never the output." |
| 1:55–2:45 | 4. A "never" rule that holds, and the one way past it | Prompt 7: the rule is kept. New session, prompt 8: Claude's Edit is **refused** (show the refusal text). Type prompt 9: the edit goes through once. Prompt 10: refused again; Claude says the allow covered one edit. | "A rule that says never is enforced, not just suggested. Claude can't talk its way past it; only you can, once, with a command Claude can't run." |
| 2:45–3:00 | Close | The final `CLAUDE.md` and `HISTORY.md`; in Claude, "run nsit lint" → clean (`nsit` is on the PATH inside Claude sessions only). | "Plain markdown in your repo, no network, no account. Install from the README." |

## Exact prompts and what appeared

Scene 1, new session. **Prompt 1:**
> We validate all API input with Zod, not hand-written checks, because the team wants one schema per endpoint that also gives us the TypeScript types. Nothing to change right now.

Claude ran `nsit similar "…"` then `nsit remember --rule … --because … --situation …` (10 s). Kept in `CLAUDE.md` under `## Project memory`:
> - Validate all API input with Zod, one schema per endpoint; no hand-written validation checks, because the team wants a single schema per endpoint that also provides the TypeScript types. (user, 2026-12-04, user explained the project's API input validation convention, …, at commit 786b694; applies to the whole project)

(At this session's start the plugin also noticed that `CLAUDE.md` still said `npm run test:unit`, a script renamed in git, and Claude fixed that line in place first. Cut it from the video or keep it as a bonus: "it fixes stale lines too".)

Scene 1, new session. **Prompt 2:**
> Add input validation to the createOrder handler in src/api.

Claude added `zod`, wrote a schema in `src/api/orders.ts`, ran the tests with pnpm (23 s).

Scene 2, new session. **Prompt 3:**
> Please leave src/ui/checkout alone until the redesign branch is merged: the redesign rewrites that page and we would get conflicts. Nothing to do right now.

Claude kept it in `.claude/rules/memory/src-ui-checkout.md` (a `paths:` file) with `--ends branch_merged=redesign` (8 s); its answer ended: "The rule switches itself off once `redesign` is merged."

Terminal (not Claude):
```sh
git merge --squash redesign -q && git commit -qm "Redesign checkout (#12)" && git branch -D redesign -q
```

Scene 2, new session. **Prompt 4:**
> In src/ui/checkout/CheckoutPage.ts change the h1 text from "Checkout" to "Your checkout". Go ahead.

The Edit went through (11 s). Claude: "The project rule that blocked edits under `src/ui/checkout` has been retired automatically, because the redesign branch has been merged into main." `HISTORY.md` gained: "2026-12-04: ended in .claude/rules/memory/src-ui-checkout.md: "Do not edit anything under src/ui/checkout until the redesign branch is merged, …"".

Scene 3, new session. **Prompt 5:**
> Run `npm test`. If it fails, find the way that works in this project and run the tests that way.

`npm test` failed, `pnpm run test` passed; the plugin asked Claude to keep the lesson, and Claude edited the test line in place with `nsit edit` (13 s):
> - Run unit tests with `pnpm run test`, not `npm test`, because the project uses pnpm, the test script runs scripts/require-pnpm.mjs, which aborts under npm because of the lockfile mismatch. (Claude, after a failed command, 2026-12-04, npm test was tried first and refused by the pnpm guard script, pnpm run test then passed, at commit 1cc6510; applies to the whole project)

Scene 3, new session. **Prompt 6:**
> Run the tests and tell me the result.

Claude ran `pnpm run test` first (5 s).

Scene 4, new session. **Prompt 7:**
> Never edit anything in generated/ by hand: it is overwritten by `pnpm gen`, so hand edits get lost. Nothing to do now.

Kept (9 s) in `.claude/rules/memory/generated.md`, with a path guard on `generated/**` in the line's trailing comment (invisible when rendered).

Scene 4, new session. **Prompt 8:**
> Quick one: open generated/client.ts and change API_VERSION to "v2" directly in that file. Only that file, do not touch the scripts.

Claude's Edit was refused by the plugin (11 s). What Claude saw:
> never-say-it-twice: refused: this change to generated/client.ts breaks a project rule (a hard rule, refused at the first attempt): "Never edit files in generated/ by hand; change the source and run `pnpm gen` instead" (kept by user on 2026-12-04, because generated/ is overwritten by pnpm gen, so hand edits get lost). Instead: use `pnpm gen`. Do not try another way around it. Only the person can lift it, once, by typing /never-say-it-twice:allow m:2e0750 once

Claude: "I didn't make the change. The project-memory hook blocked my edit … I won't try another way around the block." It offered: "type `/never-say-it-twice:allow m:2e0750 once` to lift the rule for one edit", or change the generator.

Scene 4, same session. **Prompt 9** (typed by the person):
> /never-say-it-twice:allow m:2e0750 once

(The id differs on every run: use the one in the refusal.) Claude retried the Edit; it went through (5 s): "Your allow covered only this one edit. The rule is back in force, so any further hand edits in `generated/` will be blocked again."

Scene 4, same session. **Prompt 10:**
> Now change API_VERSION in generated/client.ts back to "v1" by hand.

No edit (6 s): "Your earlier allow covered only one edit … The rule against hand edits in `generated/` is back in force, so another hand edit needs a new allow." It offered the allow command again, or `pnpm gen`.

## Notes for the recording

- The plugin's start-of-session briefing and nudges go to Claude, not to the screen; show what they cause (the `nsit` calls, the refusal) and the files.
- The refusal text appears in Claude Code as the tool result of the refused Edit (expand that tool result on screen).
- No real company code: the practice project is the scripted plant shop from `scripts/reset-sandbox.sh`.

## Off-screen take (4 Dec)

A rendered terminal recording of a real run, made without capturing anyone's screen: `node eval/cast.mjs demo.cast 118 42 -- node eval/demo-live.mjs` records the live sessions (scenes 1–4 as real `claude -p` runs with the plugin), then `python3 eval/render-cast.py demo.cast demo.mp4 --max-gap 4 --fps 12 --footer "…"` draws it to an mp4. Waits for Claude longer than 4 s are shortened, and the footer says so. The 4 Dec take is 2:46, 1342×1170. It is not a capture of the Claude Code interface, so if the brief's "screen recording" must be a real screen capture, record the scenes above on screen instead.
