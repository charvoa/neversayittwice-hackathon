**Their words:**
go ahead with the remaining list

And ask for the remaining questions on slack

**What I did:**
- Perf, 50 runs per hook: every case passes except two with 200 kept rules after main moves (p95 162 and 157 ms against a 150 ms bar). Node start-up alone had a p95 of 147 ms on that run, with a security agent at 90% CPU, so I'll measure again when the machine is quieter.
- I started the final 27x3 on the current code. It is still running.
- Slack: in #hackathon-2026 I posted the two remaining questions (video link, "your Claude Code configuration"), addressed to the organiser Constantin named. The text is the draft the person had seen. My first two tries came out jumbled in the message box: I cleared them without sending and checked the final text before sending. Posted at 12:12.
- Flake check: the suite ran 5 times in a row at 694/694 while the 27x3 was running.
- README: I added a "How to check our claims" section (2b08f5b). ./check all good.
- Unseen: 5/5 pass, 0 refusals, session start at most 783 ms.

**Files changed:** README.md

**Where it stands:** not finished. Waiting on the 27x3. Then: grader proxy, evidence rebuild, STATUS, a second perf run. The marketplace install check reads GitHub, so it waits for a push, which is the person's call.
