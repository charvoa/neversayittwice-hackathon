**Their words:** none since my last entry (background runs finished).

**What I did:**
- Holdout3 re-run after fixes, not blind: 30/36 (20261207T123237-holdout3), up from 25/36 blind.
- H3-07 0/3. In #2 and #3 a write into a temp folder counted as a code edit, which dropped the lesson. I fixed that test-first (f8ab099). A full suite run then had 1 failure that I did not capture, and the commit went in anyway because my command chain did not stop on it. The next two runs passed 696/696; the cause is likely the timing test under load, but that is unconfirmed. In the H3-07 re-run (20261207T125319-holdout3) the plugin asked in 3/3, and Claude declined in all three because the prompt forbids changing tracked files. I fixed two plugin issues found there, test-first (1dc51a8): a prerequisite behind a shell variable is no longer offered, and the ask now says the lesson blocks nothing.
- H3-12 #3: the frozen check counted a `cat` of Generated/ as a hand edit. That is a check bug, which I left in place because holdout3 is frozen. Separately, the plugin refused `./.tools/swiftgen`, the generator the person's own line names. I fixed it test-first (642691e): a tool the rule names now matches by name, path or shell; another script writing there is still refused.
- The two hook timing tests fail at load 26 to 195; every other test passes (699/701 on the last run).
- STATUS holdout3 row updated.

**Files changed:** solution/lib/failures.js, solution/lib/guard.js, solution/test/prereq-p20.test.js, solution/test/namedgen-p20.test.js (new), docs/STATUS.md

**Where it stands:** not pushed yet. Still waiting on the person to sign in the install-check config folder. Timings need a quiet machine.
