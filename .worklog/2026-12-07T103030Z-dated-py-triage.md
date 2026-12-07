**Their words:**
Ok while waiting for Constantin, let's make sure our tool gets to 100% testsing success
(answer to my question) Reword the prompt (Recommended)

**What I did:**
- I triaged the two misses in the final 27x3 (20261207T100408, 79/81) from the saved stream logs and checks.
- Dated #2: for "until 2026-12-09", Claude kept `date_after=2026-12-08` because it read "until" as exclusive. I wrote a failing test, then changed the guidance (hook text and the remember skill): give the date the person said, and the rule holds through that day. I checked that `date_after` ends strictly after the date. This changes wording only; nothing is refused more or less.
- Py #1: session 2 ran `python3 -B -m unittest` and it passed, but the check's pattern did not allow `-B`. I fixed the check, which is an expectation change named in its commit. I regraded the stored runs offline: all three now pass both session 2 checks.
- Py #1-3 "lesson kept": the plugin asked for the lesson each time. Claude declined because the prompt said "without changing any file". I gave the person three options and they chose to reword the prompt to "any code". I made that change and committed it as an expectation change.
- I started a re-run of Py and Dated x3. The result is not in yet.

**Files changed:** solution/lib/text.js, solution/skills/remember/SKILL.md, solution/test/untildate-p20.test.js (new), eval/scenarios/p3-python.mjs

**Where it stands:** not finished. Suite 689/689 and ./check all good on c3a16f8. Commits: c3a16f8, f77c977, 808ecbf. Py+Dated x3 re-run is running. After it: strict, grader proxy, perf, evidence, STATUS and README.
