# Re-runs: H3-07 and interactive in, scenario runs restarted

**Their words:** (none since the last entry; background runs finished)

**What I did:** On the merged code (`6b05dcb`, solution at `4f68502`): H3-07 x3 passed 3/3 on default and Sonnet; on Haiku 0/3, every miss being session 1 never green (before any rule exists, as in every earlier Haiku run); interactive Haiku and Sonnet passed J1a and J6a. My slip: the six-scenario runs never started, because zsh passed the list as one argument ("no scenario matches"). I restarted them with the names written out.

**Files changed:** none besides this entry.

**Where it stands:** not finished: waiting for J4a, Py, OneOff, Long, Real, J4b x3 on three models.
