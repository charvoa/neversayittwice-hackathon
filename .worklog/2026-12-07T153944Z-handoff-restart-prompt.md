**Their words:** update the handoff and give me a restart prompt

**What I did:** I ran the test suite on HEAD before writing the handoff: 703/703. docs/STATUS.md still said 694/694 on `b8ca7db`, so I corrected the tests row and the header (`35f90f9`, `./check` all PASS). I then added a "Session 20, afternoon" section and a "NEXT (session 21)" list to .agent/HANDOFF.md, pointed its CURRENT STATE line at them, and rewrote .agent/RESTART_PROMPT_NEXT.md for session 21. Both are local and git-ignored. I gave the person the restart prompt in my reply.

**Files changed:** docs/STATUS.md; .agent/HANDOFF.md and .agent/RESTART_PROMPT_NEXT.md (local, not committed)

**Where it stands:** done. Next session: the video (the person records it), an optional README trim, the pre-freeze checks, and signing out the test config dir.
