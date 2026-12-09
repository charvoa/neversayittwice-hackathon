# The demo video

**Watch it: https://youtu.be/m9wWl4TRlCQ**

About 2.5 minutes, silent, with captions. It is a real interactive Claude Code session on a small synthetic project (a plant shop price list), with the plugin installed from GitHub on camera. Claude recorded it itself, window-only with macOS `screencapture`, in tmux. The left pane is Claude Code; the right pane shows the files the plugin writes, live. Waits while Claude works play at 2× and are marked "⏩ waiting for Claude: sped up 2×"; nothing else is cut. Version 1.0.5, take 6 (see [STATUS.md](STATUS.md), "Session 22, morning" and "early morning", for what the earlier takes showed and what was fixed because of them).

| Time | What you see |
|---|---|
| 0:00 | `claude plugin install never-say-it-twice@never-say-it-twice --scope local`, then Claude Code starts in the project. |
| 0:16 | **A decision, said once:** "We validate all API input with Zod… because one schema per endpoint also gives us the TypeScript types." Claude keeps it; the line appears in `CLAUDE.md` with why, who, when and the commit. |
| 0:39 | **A "never" rule:** "Never edit anything in generated/ by hand: it is overwritten by `pnpm gen` from data/prices.csv." |
| 0:57 | **Enforced, in a new session:** Claude is asked to edit `generated/prices.js` directly. The plugin refuses, with the rule, who kept it, why and what to do instead; Claude edits `data/prices.csv` and runs `pnpm gen`. |
| 1:20 | **A rule with an end:** "Leave src/money.js alone until the redesign branch is merged." It is kept with "ends when the redesign branch is merged". |
| 1:40 | The branch is merged with plain git, typed in the shell (`! git merge …`). |
| 1:53 | At the next message the plugin removes the rule by itself and records why in `.claude/memory/HISTORY.md`; Claude then edits `src/money.js` with no warning. |
| 2:06 | **A decision changes:** "We are switching from Zod to Valibot…" The line is rewritten in place (still one line), and the old wording goes to the history file. |
| 2:26 | Everything it keeps is plain markdown in the repo. (The closing caption shows the repo's earlier name, `charvoa/bloomandwild-hackathon`; GitHub redirects it.) |

The scripts that drove and cut the take are not in the repo; they ran from a scratch folder.
