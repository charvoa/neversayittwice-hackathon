## Their words

Can you run the demo and record the video yourself please.

Allow tmux, I record it

Wait until tomorrow where im not using my macbook to launch recording or find another way

## What I did

- I wrote `eval/demo-live.mjs`, which plays the four VIDEO.md scenes as real `claude -p` sessions with the plugin on a fresh practice project and prints the prompts, tool calls, plugin refusals, answers and kept lines.
- I tried a real screen capture in a Terminal window (after they allowed tmux to record the screen). Take 1 stopped early. They interrupted take 2 because they were using the laptop, so I stopped it and deleted every test recording.
- The other way: I wrote `eval/cast.mjs`, which records the run off-screen as an asciicast file, and `eval/render-cast.py`, which renders that file to an mp4 with Pillow and ffmpeg. Nothing is taken from their screen. I recorded a full live run and rendered it: 2:46, 1342×1170, with waits for Claude over 4 s shortened (the footer says so). I checked frames from scenes 1, 3 and 4: the Zod decision kept with its reason, the npm→pnpm lesson with its guard, the refusal, the one allowed edit, and the rule back in force.
- I copied the video and its cast to `~/Developer/nsit-sandbox/demo-video/`, added an "Off-screen take" section to docs/VIDEO.md and a line to eval/README.md, ran `node --test solution/test` (161 pass, 0 fail) and committed (6aae4d7).

## Files changed

eval/demo-live.mjs, eval/cast.mjs, eval/render-cast.py, docs/VIDEO.md, eval/README.md; outside the repo: [removed]/nsit-sandbox/demo-video/demo.mp4 and demo.cast.

## Where it stands

Done, waiting for them: watch the video and decide whether a rendered terminal recording is acceptable or whether they want a real screen capture tomorrow. Then: upload, freeze Tue 8 Dec 20:00 CET, push, submit.
