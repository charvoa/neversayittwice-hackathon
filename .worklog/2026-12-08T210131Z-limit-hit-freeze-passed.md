# Usage limit hit; the freeze passed before the push

**Their words:** update ?
(and a notice that the claude.ai usage limit had reset)

**What I did:** I read the re-runs on `972bdf7` (`eval/results/dup-20261208T172608Z`). J4a passed 3/3 on each of default, Sonnet and Haiku (Haiku was 1/3 before the fix); OneOff 3/3 on Sonnet and Haiku, 2/3 on default with the third run void; Py and Long void on every model, and one J4b run void, because the account usage limit cut them off. It is now 22:01 CET, past the 20:00 CET freeze, so I did not bump the version, push or edit STATUS. GitHub stays at `b3e59a0`; `c1b77c3` and `972bdf7` are local only.

**Files changed:** none besides this entry.

**Where it stands:** waiting for the person: keep the two fixes off GitHub (freeze respected), or push them past the freeze.
