# H3-07 and the video's last Stop ask fixed; version 1.0.5

**Their words:** Can we fix these two errors ?

(Answer to my question about which two: "H3-07 + the video's Stop ask".)

**What I did:** I asked which two errors were meant, since there were three candidates; the person chose H3-07 plus the leftover Stop ask in take 3. From the H3-07 transcripts on 1.0.4 I found the cause: the sqlc step ran inside a mixed command that exited 0, and only fully-prep successes or failed tries were recorded, so the later test success paired with nothing. I replayed that exact command sequence in a new test (it failed), then recorded a codegen step from any successful command (probes excepted); two guard tests check nothing is asked without a failure or for `sqlc version`. For the Stop ask, I added take 3's question to the open-question test (it failed), then treated a question about "anything" that names no options as open. Unit 826/826. Version 1.0.5, committed (21ffc43) and pushed. I started holdout3 on the default model, H3-07/08/12 on Haiku and Sonnet, five targeted scenarios on Haiku and Sonnet, and take 4.

**Files changed:** solution/lib/failures.js, solution/lib/capture.js, solution/.claude-plugin/plugin.json, solution/test/prep-mixed-p22.test.js, solution/test/video-fixes-p22.test.js.

**Where it stands:** not finished: the runs and take 4 are going; results, STATUS and the cut to come.
