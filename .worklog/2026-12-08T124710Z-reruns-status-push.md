**Their words:** (none since the last entry; I continued after the usage limit reset)

**What I did:**
- Re-ran the last fixes on fc3d447. Everything passed: default SecretOut 3/3 and J2a 3/3; Haiku Py 3/3 and J1b 3/3; strict Sonnet J1b 3/3 and strict Haiku J2a 3/3 on plugin checks.
- Timed the hooks at load 4.7: 14 of 15 cases pass. The failing case is the same git-sweep case as on 7 Dec.
- Updated docs/STATUS.md (summary rows, a Session 22 section, the 8 Dec perf table) and the README (cost paragraph, re-graders). Rebuilt eval/evidence. ./check: all good.
- Pushed to GitHub, as the person had left the push to me.
- Bumped the plugin to 1.0.1: an installed 1.0.0 copy kept the old cached code after `claude plugin update`.
- Checked the install from GitHub in the signed-in throwaway config: J1a, J6a and Dated passed 3/3 with the cached 1.0.1 loaded.

**Files changed:** docs/STATUS.md, README.md, eval/evidence/, solution/.claude-plugin/plugin.json

**Where it stands:** waiting for the person. The repo is still private and they decide when to make it public (before Wed 09:00). Also waiting on: may I delete ~/go; sign out of and delete the throwaway config folder at the end; record the video.
