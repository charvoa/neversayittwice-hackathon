**Their words:**
Constantin answers : [pasted: an organiser's answers to our five questions, about 5 lines]
(answers to my questions) Guidance + deny chains (Recommended); Yes, draft it

**What I did:**
- I read the Py and Dated x3 re-run: both 3/3 (20261207T103022).
- I read the organiser's answers against our five questions. [1] permission mode: the plugin should handle it. [2] they may use both install paths. [3] no runtime requirement; they will set up a machine with the prerequisites. [4] and [5]: ask another organiser in the hackathon channel.
- I counted the permission denials in the last default-mode run (20261207T065735). Nine were the plugin's own steps, denied because Claude chained `nsit` with read commands. My first count was wrong because my filter matched a folder name; I fixed the filter and counted again.
- I checked the hooks docs (via ctx7): `permission_mode` is a common hook input field, with "default" as one of its values.
- The person chose the guidance-plus-refusal option. I wrote a failing test first, then made the change. The standing text now says to run `nsit` on its own. In the default mode, PreToolUse refuses a chain that mixes `nsit` with other commands and says how to run it without a prompt. It never approves anything new. This refuses more, and the commit says so. I updated the README too.
- I drafted the message for the hackathon channel for the person to post. I did not post it.
- I started a full default-mode run x1 on this code. Its result is not in yet.

**Files changed:** solution/lib/text.js, solution/lib/shell.js, solution/lib/events/preToolUse.js, solution/test/chain-p20.test.js (new), README.md

**Where it stands:** not finished. Suite 694/694 and ./check all good on e7a0b92. The strict run is in progress; after it I'll check that the plugin's own steps hit no prompts.
