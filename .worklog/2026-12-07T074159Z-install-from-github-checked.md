**Their words:**
(ran in the session) `! CLAUDE_CONFIG_DIR=[removed] command claude auth login` (output: Login successful)

**What I did:**
- I checked that the throwaway config was signed in (`claude auth status`: loggedIn true).
- I re-ran `node eval/run.mjs J1a --runs 1 --installed` with that config: PASS (run 20261207T074121-installed). I checked the session's plugin list: it loaded the copy installed from the GitHub marketplace (never-say-it-twice@never-say-it-twice 1.0.0, from the config's plugin cache), not `solution/`.
- I updated the STATUS "Installs" row with this check. Commit cb688bb. Not pushed.

**Files changed:** docs/STATUS.md

**Where it stands:** Step 10 done. Waiting for the person to say whether to push the last three commits, and to sign out of the throwaway config so I can delete it.
