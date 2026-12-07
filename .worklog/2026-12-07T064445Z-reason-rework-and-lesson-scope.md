**Their words:**
(answer to my question after the grader got worse) "WE need to be 100% success ! Let's get it "
(answer to my question about the Py declines) "Read the rules, guidelines, recent slack conversations and make sure we build the right tool with the right rules. "

**What I did:**
- I re-ran 27x3 on `2306d37` (`20261206T183603`: 79/81, Py 1/3) and strict (`20261206T184905`: 16/27; every miss has Claude Code permission denials). Perf passed every bar. Flake campaign: 5 runs, 648/648 each, at load 3.9-4.6.
- Grader proxy on that run: 100/116, worse than 114/118. I found a bug I had brought in: the suggested command put the reason in double quotes, so the shell ran the backticked `test` and the kept line read "renamed to in package.json". I told the person, and recommended reverting.
- After "100%", I built an offline bench on the grader prompt: the old template, four candidates and the final wording all scored 12/12; the garbled line scored 0/6. I wrote tests that run the suggested command through `sh`, then changed the reason to plain words and single-quoted --because/--why. I fixed the same quoting bug in the command `nsit remember` prints after refusing a duplicate, and added the --role it lacked. Commit `ef1bb83`, which names the expectation changes. Suite 651/651, unseen 5/5.
- For the Py decision, I read docs/CHALLENGE.md and the Slack channel #hackathon-2026 in the person's Chrome. Relevant: the rule that the person accepts every change the plugin proposes; the organisers' answer to design it as a real plugin would. I added one sentence to every lesson request (keeping it writes only the plugin's instruction files; "don't keep/remember anything" or "don't touch CLAUDE.md" still rule it out; say how to undo). Commit `26cb6ec`. Suite 654/654 (one earlier run failed the timing test at load 21 during an antivirus scan), unseen 5/5.
- I ran a check on Py, J4a, OneOff and SecretOut, 3 runs each (`20261207T064211`): 11/12. Py was 2/3; in the third run Claude still declined, saying CLAUDE.md is a file. I chose not to push the wording further.
- I started the final 27x3, strict and grader proxy on `26cb6ec`. Updated the handoff.

**Files changed:** solution/lib/anchors.js, solution/lib/cli.js, solution/lib/text.js, solution/lib/failures.js, solution/test/stalewhy-p17.test.js, solution/test/anchors.test.js, solution/test/ownstale-p18.test.js, solution/test/lessonscope-p19.test.js, .agent/HANDOFF.md (local)

**Where it stands:** Not finished. The final runs are in progress. Then perf on HEAD at low load, STATUS and README numbers. 100% on Py is not reached and I said why.
