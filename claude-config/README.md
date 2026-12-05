# The Claude Code configuration used to build this plugin

What was running while `never-say-it-twice` was built (4–8 Dec 2026), and how the sessions were steered.
Nothing here is needed to install or use the plugin.

## Model and mode

- **Model:** Claude Opus 5.5 for every session and every commit (120+ commits carry its co-author line). Default effort: medium.
- **Permission mode:** auto mode in the later build sessions; the person approved anything outward-facing (history rewrite, licence, what to publish, any push).
- **Scenario runs** (`eval/run.mjs`) start `claude -p` with a throwaway config folder and `acceptEdits` + Bash allowed; `--strict` runs use the default mode with nothing pre-approved.

## Instruction files

| Level | File | What it says |
|---|---|---|
| User | [`working-agreement.md`](working-agreement.md) | How I want to work: disagree with evidence, two options before a non-trivial choice, say how it was verified, one scope per session, sub-agents for bulk reading, fix repeated mistakes at the source, never work around a block. |
| User | a docs rule | Fetch current library docs (Context7 CLI) before answering about a library or CLI, instead of relying on training data. |
| Project | [`../CLAUDE.md`](../CLAUDE.md) | What the repo is; the work-log rule from the hackathon kit; read the handoff first; commit after each green step; never squash/rebase/amend/force-push; Node built-ins only, no network or model calls in the plugin; never run the plugin against this repo. |
| Project | [`../.claude/settings.json`](../.claude/settings.json) | Lets Claude write the work log (`.worklog/**`) and run `date -u` without a prompt. |

## Plugins and hooks

- **My own harness plugin** (`nc-harness`, a separate private repo), installed as hooks:
  - *Guard:* blocks `--no-verify`, force pushes, staging secret files, reading `.env`/keys, `rm -r` on home-level folders; asks before uploading data to an unknown host.
  - *Commit gate:* in opted-in repos, no `git commit` while a code file changed after the last passing check.
  - *Handoff:* past a context threshold the agent writes `.agent/HANDOFF.md` and suggests `/clear`; PreCompact writes one if none is fresh; SessionStart loads a recent one.
  - *Boundary settings:* `ask` for pushes, merges, releases and deploys; `deny` for secret files and force pushes.

Checked against the session transcripts of this repo (12 sessions, sub-agents included):

- **Superpowers**: the test-driven-development skill, loaded 4 times.
- **Context7** (its CLI, through the docs rule): 29 lookups of the Claude Code docs: hook events and outputs, rule loading, plugin packaging.
- **Claude in Chrome**: 85 browser actions, to read the challenge page and the hackathon Slack channel with the person signed in.
- Nothing else: the other enabled plugins and skills were never used here, apart from one stray load of an unrelated skill that did nothing.

## How the sessions were steered

1. **Plan first.** `docs/PLAN.md` is the spec, written from the brief (`docs/CHALLENGE.md`) and six spikes that tested Claude Code's real behaviour before any design choice (`docs/spikes.md`). Design changes forced by the spikes are recorded in the plan (§9b–§9e).
2. **One phase per session.** Each session ended with `.agent/HANDOFF.md` (git-ignored): done, next steps in order, decisions from the person, gotchas, how to verify. After `/clear`, the person pasted a short restart prompt that names the phase; pasting it was the go-ahead for that list.
3. **Test-first, commit after each green step.** Every fix started with a failing test (`node --test solution/test`), then the scenarios it could affect (`eval/run.mjs`), then `eval/unseen.mjs` on real open-source repos. Commits are local; pushing only when the person asks.
4. **Independent review.** Mid-build, three read-only helper agents reviewed the work (rules audit, fresh code review, test and scenario gaps); the findings Claude could reproduce became a P0/P1 list and phases 1–4.
5. **Ask before changing behaviour.** Any change that makes the plugin refuse more, or changes what an existing test expects, was shown to the person first.
6. **Work log.** Every reply added one entry to `.worklog/` (the person's words, what was done, files, where it stands), as the hackathon kit asks.
