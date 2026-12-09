# Final check before going public; submission texts

**Their words:** Ok je te laisse faire un dernier checkup, tout verifie que tout est clean, et pret a soumettre au public et au jury.

Pendant ce temps j upload la video sur youtube

Can you give me a Project Name , a Short Summary (one or two sentences) a Full description

The answer to this : [pasted: the organisers' submission questions (plugin folder, does ./check pass, does the plugin call a model or the network), about 12 lines]

Write a full readme on desktop

**What I did:** I ran ./check (All good), the unit tests (two failed once at load 35, then 826/826 twice at lower load), checked git (clean, local equals GitHub), the version (1.0.5) and the plugin code for network or model calls (none; only local git). A helper agent read README, STATUS, CHALLENGE and VIDEO with fresh eyes and listed contradictions and stale parts. I fixed them: the README cost paragraph now cites the latest perf run, the requirements name the tested Claude Code version, the STATUS summary rows lead with the 1.0.4 and 1.0.5 results, "What's left" no longer says the video is still to record, and VIDEO.md is labelled as the original shot list. I committed the evidence copies for the 9 Dec runs, and marked a first name Claude had written into one evidence line as [name removed] (it stays in git history; history is not rewritten). I tested the README's one-command install from a clean marketplace state (1.0.5, enabled) and noted it in STATUS. I wrote the submission texts and the answers to the organisers' questions to a file on the person's Desktop.

**Files changed:** README.md, docs/STATUS.md, docs/VIDEO.md, eval/evidence/ (new 9 Dec folders; one line redacted), this entry; outside the repo: the Desktop submission file.

**Where it stands:** done on my side; the person makes the repo public and submits before 09:00 CET.
