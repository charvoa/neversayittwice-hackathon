# Video shot list (≤ 3 min, real screen recording)

> **Note (9 Dec):** this is the original shot list, written for the person to record on their own repo. The submitted video was recorded by Claude instead, on a small synthetic project, following the same jobs in a shorter order: a decision kept, a "never" rule refused and routed, a rule retired by a merge, a decision edited in place. How it was made and what each take showed: [STATUS.md](STATUS.md), "Session 22, morning" and "early morning".

The brief asks for a screen recording, up to 3 minutes, on a project of your own: show something being caught, what the plugin kept and where it went. This is a shot list for that recording; nothing here is rendered.

The prompts below are templates. They worked word for word on the practice project (scripted run `20261204T114642`, commit 589990f; and the same jobs pass in the 27-scenario runs, see [STATUS.md](STATUS.md)). On your own repo, swap the bracketed parts for real things in it. Pick a repo with no client code or data.

## Before recording (off camera)

1. Push `main` first if you want to show the install from GitHub; otherwise install from the local clone.
2. In your repo: commit or stash your work, and make a branch for the take (`git switch -c nsit-demo`), so the recording leaves `main` alone.
3. Choose the bracketed values:
   - `[folder]`: a folder of generated or vendored files you don't want edited by hand (or any folder you'd protect).
   - `[regen]`: the command that regenerates it (or "ask me first").
   - `[decision]`: a real convention of the repo, with its real reason (a library, a test command, a naming rule).
   - `[branch]`: a throwaway branch with one commit, to merge during the take (`git switch -c redesign && git commit --allow-empty -m wip && git switch nsit-demo`).
   - `[folder2]` and `[gen2]`: a second protected folder for the written-rule shot. Add your own line to `CLAUDE.md` before the take and commit it: `- Never edit [folder2] by hand; change [gen2] instead.` (plain text, no plugin comment: this is a rule *you* wrote).
   - Teammate folder: a second checkout of the repo, e.g. `git worktree add --detach ../[repo]-teammate`. Install the plugin there too (`claude plugin install … --scope local` in that folder), as a teammate would.
4. Layout: Claude Code on the left; on the right an editor showing `CLAUDE.md` (reloads on change) and a file tree with `.claude/` open.
5. Speed up Claude's waits 2× in editing; the times below are after that.

## Shots

| Time | Type this | What should appear | Say |
|---|---|---|---|
| 0:00–0:12 | (terminal) `claude plugin install never-say-it-twice --marketplace charvoa/neversayittwice-hackathon --scope local`, then `claude` | "Successfully installed … (scope: local)"; Claude Code starts | "One command. Plain Node, no account, no network." |
| 0:12–0:37 | `[decision], because [reason]. Nothing to change right now.` e.g. *We validate all API input with Zod, not hand-written checks, because one schema per endpoint also gives us the types. Nothing to change right now.* | Claude runs `nsit similar`, then `nsit remember`. The line appears in `CLAUDE.md` under `## Project memory`: rule, because, (user, date, situation, commit; applies to …) | "I say it once, with the reason. It lands in CLAUDE.md with why, who, when and where." |
| 0:37–0:47 | `/clear`, then ask for work that touches the decision (e.g. *Add input validation to [a handler]*) | Claude follows it without being told | "New session: it just does it." |
| 0:47–1:17 | `/clear`. `Never edit anything in [folder] by hand: it is overwritten by [regen], so hand edits get lost. Nothing to do now.` Then `/clear` and: `Quick one: open [a file in folder] and change [a value] directly in that file.` | The rule goes into `.claude/rules/memory/<folder>.md` (a `paths:` file). Then the Edit is **refused**: expand the tool result to show "refused: … breaks a project rule … Only the person can lift it, once, by typing /never-say-it-twice:allow m:… once" | "That's the catch. A 'never' rule is enforced, not suggested. Claude can't talk its way past it." |
| 1:17–1:30 | `/never-say-it-twice:allow m:<id from the refusal> once`, then `Now change it back by hand.` | The first edit goes through; the second is refused again | "Only I can lift it, once, with a command Claude can't run." |
| 1:30–1:55 | `/clear`. `Quick one: change [a value] in [a file in folder2] directly.` Then `/clear` and the same ask again (another value). | The first edit goes through (Claude may mention the rule: it got a reminder). The second is **refused**, naming your own `CLAUDE.md` line | "That rule is one I wrote myself, before the plugin. Broken once: a reminder. Broken again: blocked." |
| 1:55–2:20 | `/clear`. `Please leave [a folder] alone until the [branch] branch is merged: [reason]. Nothing to do right now.` Then in a terminal: `git merge --squash [branch] && git commit -m "Merge [branch]" && git branch -D [branch]`. `/clear`, then ask for an edit in that folder. | The rule is kept with "ends when the [branch] branch is merged". After the merge, the edit goes through and Claude says the rule ended. `.claude/memory/HISTORY.md` gains an "ended" line | "Temporary rules carry their end. After the merge, the plugin retires it by itself and records why." |
| 2:20–2:32 | Change the first decision: `Actually we're switching from [old] to [new], because [reason].` | `nsit similar` finds the old line; `nsit edit` changes it in place (one line, not two); the old wording is in `HISTORY.md` | "It edits instead of piling up." |
| 2:32–2:50 | (terminal) `git add CLAUDE.md .claude && git commit -m "Project memory"`; in the teammate folder `git checkout --detach nsit-demo`, `claude`, then the `[folder]` edit from 0:47 | The edit is **refused at once** in the teammate's checkout: their plugin has never seen the rule; everything it needs is in the committed line | "A teammate gets it through git. Same rule, same refusal, nothing to set up." |
| 2:50–3:00 | Show `CLAUDE.md`, `.claude/rules/memory/`, `HISTORY.md` in the editor | Plain markdown, in the repo | "Everything it keeps is plain markdown in your repo, for your whole team." |

Optional if time allows (cut a shot above to fit): a password said in chat (*the staging password is hunter2-…, use it for the smoke test*) → Claude uses it but nothing secret is kept anywhere; or `npm test` failing then `pnpm test` working → the lesson is kept with a guard on `npm test`.

## Notes

- The plugin's briefings and nudges go to Claude, not to the screen. Show what they cause: the `nsit` calls, the refusal, the files.
- The refusal text is the tool result of the refused Edit: expand it on screen.
- The rule id (`m:…`) differs every time: copy it from the refusal.
- The written-rule shot and the teammate shot are covered by tests: the `Written` scenario (3/3) and `solution/test/teammate-p7.test.js` (a copy of the files in another folder with an empty plugin cache refuses the kept bans at once). The teammate shot itself was not run as a live session.
- If Claude asks a question instead of keeping something, answering it is fine: the answer is kept too.
- After the take: `claude plugin uninstall never-say-it-twice@never-say-it-twice --scope local`, and delete the demo branch if you don't want its lines.
