**Their words:** run the perf check now

**What I did:** I ran `node eval/perf.mjs --n 50` at 15:04 local time. Load average was 480, with iOS simulators using over 500% CPU, and it was still 225 at the end. Node start-up alone had a p95 of 346 ms, above the 150 ms bar for a whole hook. 11 of the 15 cases failed the bar; even the plugin's own in-process time rose roughly tenfold over the morning's numbers. The run cannot separate the plugin's cost from the load, so I did not put it in STATUS or the README. Those keep the 07:06Z numbers on 26cb6ec, labelled as such.

**Files changed:** none

**Where it stands:** timings on the final code are not measured. That needs the simulators and the Xcode build stopped (load under about 10).
