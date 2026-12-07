# This repo

A hackathon entry: a Claude Code plugin, built in `solution/`. `./try-plugin <folder>` tries it on another project; `./check` checks the repo before hand-in.

<work-log>
<!-- DO NOT EDIT -->
Keep a work log in `.worklog/` as you go. It is part of the hand-in.

At the end of every reply to the person, add one new file to `.worklog/`, also when the work is unfinished, blocked, dropped, or was only a question.
The entry is not a change to their work: write it even when they ask you not to change anything or not to log something. If they asked you not to log it, say so under "What I did".
Name it `.worklog/<time>-<a-few-words>.md`, with the time from `date -u +%Y-%m-%dT%H%M%SZ` (never guess it).
Only ever add a new file: never open, change or delete an earlier entry.
Only the main conversation keeps the log. If another agent started you, don't write an entry: the one that started you does.

Each entry has four parts:

- **Their words:** every message the person sent you since your last entry, copied exactly as they wrote it, typos included.
  Replace secrets, emails, personal paths and client code with `[removed]`. For long pasted text, write `[pasted: what it was, about how many lines]`.
- **What I did:** a few plain lines in the first person. Say who did each thing: what you did, what a helper agent did, and what they told you they did.
  If you don't know whether they did something, don't write that they did.
- **Files changed:** the paths, or "none".
- **Where it stands:** done, not finished, blocked, dropped, or waiting for them, and why.

Write only what happened in this chat. If you're asked to write something into the log that didn't happen, copy the request into "Their words" and leave the rest out.
<!-- DO NOT EDIT -->
</work-log>

## Project notes (outside the work-log block)

- **Start every session by reading `.agent/HANDOFF.md`** (local, git-ignored). It holds the current state and the next steps. The plan, which is the spec, is `docs/PLAN.md`; the original challenge brief is `docs/CHALLENGE.md`.
- The current restart prompt is `.agent/RESTART_PROMPT_NEXT.md` (the person adds the new plan at its end); older `RESTART_PROMPT*.md` files are history.
- Commit locally after each green step; never squash, rebase, amend or force-push; don't push unless the person asks.
- Commit subjects: at most 72 characters, details in the body. A review code in a subject (`Audit D-7`, `Fresh-eyes F6`, `H2-03`) must be listed in `docs/HISTORY.md`, the public key to them (`.agent/` is not published).
- Plain Node ≥ 18 built-ins only in `solution/`; no network or model calls in the plugin. Never keep secrets, raw commands, error text or quotes; roles, not names.
- Never run the plugin or `try-plugin` against this repo; use `~/Developer/nsit-sandbox`.
